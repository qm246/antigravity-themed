// agy-vt-smooth: Apple Silicon Hardware Optical-Flow Frame Rate Converter
// Uses macOS VideoToolbox VTFrameProcessor (VTFrameRateConversionConfiguration)
// + AVAssetReader / VTPixelTransferSession / AVAssetWriter (HEVC Media Engine)
// + Optional NV12 source-frame seamless loop crossfade & duration-aware balanced bitrate.
//
// Build:
//   clang -O3 -fobjc-arc \
//     -framework Foundation -framework AVFoundation -framework VideoToolbox \
//     -framework CoreVideo -framework CoreMedia -framework CoreFoundation \
//     scripts/vt_smooth.m -o target/release/agy-vt-smooth
//
// Usage:
//   agy-vt-smooth --probe
//   agy-vt-smooth <input.mp4> <output.mp4> <target_fps:60|120> [max_dim:1920] [--loop|--no-loop]

#import <Foundation/Foundation.h>
#import <AVFoundation/AVFoundation.h>
#import <VideoToolbox/VideoToolbox.h>
#import <CoreVideo/CoreVideo.h>
#import <CoreMedia/CoreMedia.h>
#import <objc/runtime.h>
#import <objc/message.h>
#import <math.h>
#import <stdint.h>
#import <stdio.h>
#import <stdlib.h>
#import <string.h>

static NSDictionary *normalizePoolAttrs(NSDictionary *rawAttrs, int width, int height, OSType *outPixFmt) {
    NSMutableDictionary *m = [NSMutableDictionary dictionary];
    if (rawAttrs) {
        [m addEntriesFromDictionary:rawAttrs];
    }
    id pfObj = m[(id)kCVPixelBufferPixelFormatTypeKey];
    OSType chosenFmt = kCVPixelFormatType_420YpCbCr8BiPlanarVideoRange;
    if ([pfObj isKindOfClass:[NSArray class]]) {
        NSArray *arr = (NSArray *)pfObj;
        if (arr.count > 0 && [arr[0] isKindOfClass:[NSNumber class]]) {
            chosenFmt = [(NSNumber *)arr[0] unsignedIntValue];
        }
    } else if ([pfObj isKindOfClass:[NSNumber class]]) {
        chosenFmt = [(NSNumber *)pfObj unsignedIntValue];
    }
    m[(id)kCVPixelBufferPixelFormatTypeKey] = @(chosenFmt);
    m[(id)kCVPixelBufferWidthKey] = @(width);
    m[(id)kCVPixelBufferHeightKey] = @(height);
    if (!m[(id)kCVPixelBufferIOSurfacePropertiesKey]) {
        m[(id)kCVPixelBufferIOSurfacePropertiesKey] = @{};
    }
    if (outPixFmt) *outPixFmt = chosenFmt;
    return m;
}

static CVPixelBufferPoolRef createPool(NSDictionary *attrs, int minCount) {
    NSDictionary *poolAttrs = @{
        (id)kCVPixelBufferPoolMinimumBufferCountKey: @(minCount)
    };
    CVPixelBufferPoolRef pool = NULL;
    CVReturn cr = CVPixelBufferPoolCreate(
        kCFAllocatorDefault,
        (__bridge CFDictionaryRef)poolAttrs,
        (__bridge CFDictionaryRef)attrs,
        &pool
    );
    if (cr != kCVReturnSuccess) {
        fprintf(stderr, "CVPixelBufferPoolCreate failed: %d\n", cr);
        return NULL;
    }
    return pool;
}

static BOOL checkVTSupported(void) {
    Class Cfg = NSClassFromString(@"VTFrameRateConversionConfiguration");
    Class Proc = NSClassFromString(@"VTFrameProcessor");
    Class Params = NSClassFromString(@"VTFrameRateConversionParameters");
    Class Frame = NSClassFromString(@"VTFrameProcessorFrame");
    if (!Cfg || !Proc || !Params || !Frame) return NO;
    SEL sel = sel_registerName("isSupported");
    if (![Cfg respondsToSelector:sel]) return NO;
    return ((BOOL (*)(id, SEL))objc_msgSend)(Cfg, sel);
}

// In-place smoothstep NV12 crossfade: dstBuf = dstBuf * (1 - alpha) + headBuf * alpha
static void blendNV12InPlace(CVPixelBufferRef dstBuf, CVPixelBufferRef headBuf, double alpha) {
    if (!dstBuf || !headBuf) return;
    double a = fmax(0.0, fmin(1.0, alpha));
    int w = (int)llround(a * 256.0);
    int inv = 256 - w;
    if (w <= 0) return;

    CVPixelBufferLockBaseAddress(dstBuf, 0);
    CVPixelBufferLockBaseAddress(headBuf, kCVPixelBufferLock_ReadOnly);

    size_t planesDst = CVPixelBufferGetPlaneCount(dstBuf);
    size_t planesHead = CVPixelBufferGetPlaneCount(headBuf);
    size_t planes = (planesDst < planesHead) ? planesDst : planesHead;

    for (size_t p = 0; p < planes; p++) {
        uint8_t *dBase = (uint8_t *)CVPixelBufferGetBaseAddressOfPlane(dstBuf, p);
        const uint8_t *hBase = (const uint8_t *)CVPixelBufferGetBaseAddressOfPlane(headBuf, p);
        if (!dBase || !hBase) continue;

        size_t dStride = CVPixelBufferGetBytesPerRowOfPlane(dstBuf, p);
        size_t hStride = CVPixelBufferGetBytesPerRowOfPlane(headBuf, p);
        size_t dH = CVPixelBufferGetHeightOfPlane(dstBuf, p);
        size_t hH = CVPixelBufferGetHeightOfPlane(headBuf, p);
        size_t rows = (dH < hH) ? dH : hH;
        size_t cols = (p == 0)
            ? CVPixelBufferGetWidthOfPlane(dstBuf, p)
            : (CVPixelBufferGetWidthOfPlane(dstBuf, p) * 2);
        if (cols > dStride) cols = dStride;
        if (cols > hStride) cols = hStride;

        for (size_t y = 0; y < rows; y++) {
            uint8_t *dRow = dBase + y * dStride;
            const uint8_t *hRow = hBase + y * hStride;
            for (size_t x = 0; x < cols; x++) {
                dRow[x] = (uint8_t)((dRow[x] * inv + hRow[x] * w + 128) >> 8);
            }
        }
    }

    CVPixelBufferUnlockBaseAddress(headBuf, kCVPixelBufferLock_ReadOnly);
    CVPixelBufferUnlockBaseAddress(dstBuf, 0);
}

static BOOL appendConvertedFrame(
    AVAssetWriter *writer,
    AVAssetWriterInput *writerInput,
    AVAssetWriterInputPixelBufferAdaptor *adaptor,
    VTPixelTransferSessionRef xfer,
    CVPixelBufferRef srcBuf,
    CMTime pts,
    CMTime *lastPts,
    BOOL *hasLastPts,
    int *framesOut
) {
    while (!writerInput.isReadyForMoreMediaData) {
        if (writer.status == AVAssetWriterStatusFailed || writer.status == AVAssetWriterStatusCancelled) {
            fprintf(stderr, "AVAssetWriter failed during write: %s\n",
                    writer.error.localizedDescription.UTF8String ?: "unknown");
            return NO;
        }
        [NSThread sleepForTimeInterval:0.002];
    }

    CVPixelBufferPoolRef outPool = adaptor.pixelBufferPool;
    if (!outPool) {
        fprintf(stderr, "AVAssetWriter adaptor pixelBufferPool is nil\n");
        return NO;
    }
    CVPixelBufferRef outBuf = NULL;
    CVReturn cr = CVPixelBufferPoolCreatePixelBuffer(kCFAllocatorDefault, outPool, &outBuf);
    if (cr != kCVReturnSuccess || !outBuf) {
        fprintf(stderr, "Failed to allocate output NV12 buffer: %d\n", cr);
        return NO;
    }
    OSStatus st = VTPixelTransferSessionTransferImage(xfer, srcBuf, outBuf);
    if (st != noErr) {
        CVPixelBufferRelease(outBuf);
        fprintf(stderr, "VTPixelTransferSessionTransferImage (out) failed: %d\n", (int)st);
        return NO;
    }

    CMTime normPts = CMTimeConvertScale(pts, 60000, kCMTimeRoundingMethod_RoundHalfAwayFromZero);
    if (*hasLastPts && CMTimeCompare(normPts, *lastPts) <= 0) {
        normPts = CMTimeAdd(*lastPts, CMTimeMake(1, 60000));
    }
    *lastPts = normPts;
    *hasLastPts = YES;

    BOOL ok = [adaptor appendPixelBuffer:outBuf withPresentationTime:normPts];
    CVPixelBufferRelease(outBuf);
    if (!ok) {
        fprintf(stderr, "appendPixelBuffer failed: %s\n",
                writer.error.localizedDescription.UTF8String ?: "unknown");
        return NO;
    }
    (*framesOut)++;
    return YES;
}

typedef struct {
    CVPixelBufferRef buf;
    CMTime pts;
} QueuedFrame;

int main(int argc, const char *argv[]) {
    @autoreleasepool {
        if (argc >= 2 && strcmp(argv[1], "--probe") == 0) {
            BOOL sup = checkVTSupported();
            printf("{\"supported\":%s}\n", sup ? "true" : "false");
            return sup ? 0 : 1;
        }
        if (argc < 4) {
            fprintf(stderr, "Usage: agy-vt-smooth <input.mp4> <output.mp4> <target_fps> [max_dim] [--loop|--no-loop]\n");
            return 2;
        }

        NSString *inPath = [NSString stringWithUTF8String:argv[1]];
        NSString *outPath = [NSString stringWithUTF8String:argv[2]];
        int targetFps = atoi(argv[3]);
        if (targetFps < 24) targetFps = 60;
        if (targetFps > 120) targetFps = 120;

        int maxDim = 1920;
        BOOL loopAllowed = YES;
        for (int i = 4; i < argc; i++) {
            if (strcmp(argv[i], "--no-loop") == 0) {
                loopAllowed = NO;
            } else if (strcmp(argv[i], "--loop") == 0) {
                loopAllowed = YES;
            } else if (argv[i][0] != '-') {
                int v = atoi(argv[i]);
                if (v >= 640 && v <= 3840) maxDim = v;
            }
        }

        NSURL *inURL = [NSURL fileURLWithPath:inPath];
        NSURL *outURL = [NSURL fileURLWithPath:outPath];
        [[NSFileManager defaultManager] removeItemAtURL:outURL error:nil];

        AVURLAsset *asset = [AVURLAsset URLAssetWithURL:inURL options:@{
            AVURLAssetPreferPreciseDurationAndTimingKey: @YES
        }];
        __block AVAssetTrack *vtrack = nil;
        dispatch_semaphore_t trkSem = dispatch_semaphore_create(0);
        [asset loadTracksWithMediaType:AVMediaTypeVideo completionHandler:^(NSArray<AVAssetTrack *> *tracks, NSError *loadErr) {
            (void)loadErr;
            vtrack = tracks.firstObject;
            dispatch_semaphore_signal(trkSem);
        }];
        dispatch_semaphore_wait(trkSem, DISPATCH_TIME_FOREVER);
        if (!vtrack) {
            fprintf(stderr, "No video track found in %s\n", argv[1]);
            return 3;
        }

        CGSize nat = vtrack.naturalSize;
        double natW = fabs(nat.width);
        double natH = fabs(nat.height);
        if (natW < 16 || natH < 16) {
            fprintf(stderr, "Invalid video dimensions %.0fx%.0f\n", natW, natH);
            return 3;
        }

        double srcFps = vtrack.nominalFrameRate;
        if (srcFps < 5.0 || srcFps > 240.0 || !isfinite(srcFps)) {
            srcFps = 30.0;
        }
        double durSec = CMTimeGetSeconds(vtrack.timeRange.duration);
        if (!isfinite(durSec) || durSec <= 0.0) {
            durSec = CMTimeGetSeconds(asset.duration);
        }
        if (!isfinite(durSec) || durSec < 0.0) durSec = 0.0;

        double maxSide = fmax(natW, natH);
        double scale = (maxSide > (double)maxDim) ? ((double)maxDim / maxSide) : 1.0;
        int outW = ((int)llround(natW * scale)) & ~1;
        int outH = ((int)llround(natH * scale)) & ~1;
        if (outW < 64) outW = 64;
        if (outH < 64) outH = 64;

        int mult = (int)llround((double)targetFps / srcFps);
        if (srcFps >= (double)targetFps - 2.0) mult = 1;
        if (mult < 1) mult = 1;
        if (mult > 5) mult = 5;

        BOOL vtSupported = checkVTSupported();
        if (mult > 1 && !vtSupported) {
            fprintf(stderr, "VTFrameRateConversionConfiguration is not supported on this host\n");
            return 4;
        }

        double outFps = srcFps * (double)mult;

        // Enable built-in 0.45s NV12 seamless loop crossfade for clips >= 4.0s
        int loopK = 0;
        if (loopAllowed && durSec >= 4.0) {
            loopK = (int)llround(0.45 * srcFps);
            if (loopK < 8) loopK = 8;
            if (loopK > 20) loopK = 20;
            // Ensure clip has enough frames for clean non-overlapping head + body + tail
            if (durSec * srcFps < (double)(loopK * 3 + 6)) {
                loopK = 0;
            }
        }

        NSError *err = nil;
        AVAssetReader *reader = [[AVAssetReader alloc] initWithAsset:asset error:&err];
        if (!reader || err) {
            fprintf(stderr, "AVAssetReader init failed: %s\n", err.localizedDescription.UTF8String ?: "unknown");
            return 5;
        }
        NSDictionary *readSettings = @{
            (id)kCVPixelBufferPixelFormatTypeKey: @(kCVPixelFormatType_420YpCbCr8BiPlanarVideoRange)
        };
        AVAssetReaderTrackOutput *readerOut = [AVAssetReaderTrackOutput assetReaderTrackOutputWithTrack:vtrack outputSettings:readSettings];
        readerOut.alwaysCopiesSampleData = NO;
        if (![reader canAddOutput:readerOut]) {
            fprintf(stderr, "AVAssetReader cannot add track output\n");
            return 5;
        }
        [reader addOutput:readerOut];

        AVAssetWriter *writer = [[AVAssetWriter alloc] initWithURL:outURL fileType:AVFileTypeMPEG4 error:&err];
        if (!writer || err) {
            fprintf(stderr, "AVAssetWriter init failed: %s\n", err.localizedDescription.UTF8String ?: "unknown");
            return 6;
        }
        writer.shouldOptimizeForNetworkUse = YES;

        // Perceptual HEVC bitrate scaling (pow(pxRatio, 0.72): 1.0x @1080p, 1.52x @2K, 2.71x @4K)
        double pxRatio = ((double)outW * (double)outH) / (1920.0 * 1080.0);
        double resScale = pow(fmax(0.25, pxRatio), 0.72);
        double baseBps = (outFps >= 100.0) ? 10200000.0 : ((outFps >= 50.0) ? 7400000.0 : 4800000.0);
        double durScale = (durSec > 18.0) ? fmax(0.76, 1.0 - (durSec - 18.0) * 0.015) : 1.0;
        double targetBps = resScale * baseBps * durScale;
        if (durSec > 16.0) {
            double maxMb = (outW >= 3000 || outH >= 2000) ? 24.0 : 18.4;
            double sizeCapBps = (maxMb * 1024.0 * 1024.0 * 8.0) / durSec;
            double floorBps = (outW >= 3000) ? 7500000.0 : ((outFps >= 100.0) ? 4800000.0 : 3400000.0);
            if (sizeCapBps < targetBps) {
                targetBps = fmax(floorBps, sizeCapBps);
            }
        }
        int bitrate = (int)llround(fmax(2200000.0, fmin(22000000.0, targetBps)));
        int fpsInt = (int)llround(outFps);
        if (fpsInt < 24) fpsInt = 24;

        NSDictionary *writerSettings = @{
            AVVideoCodecKey: AVVideoCodecTypeHEVC,
            AVVideoWidthKey: @(outW),
            AVVideoHeightKey: @(outH),
            AVVideoCompressionPropertiesKey: @{
                AVVideoAverageBitRateKey: @(bitrate),
                AVVideoExpectedSourceFrameRateKey: @(fpsInt),
                AVVideoMaxKeyFrameIntervalKey: @(fpsInt),
                AVVideoAllowFrameReorderingKey: @YES
            }
        };
        AVAssetWriterInput *writerInput = [AVAssetWriterInput assetWriterInputWithMediaType:AVMediaTypeVideo outputSettings:writerSettings];
        writerInput.expectsMediaDataInRealTime = NO;
        writerInput.transform = vtrack.preferredTransform;

        NSDictionary *adaptorAttrs = @{
            (id)kCVPixelBufferPixelFormatTypeKey: @(kCVPixelFormatType_420YpCbCr8BiPlanarVideoRange),
            (id)kCVPixelBufferWidthKey: @(outW),
            (id)kCVPixelBufferHeightKey: @(outH),
            (id)kCVPixelBufferIOSurfacePropertiesKey: @{}
        };
        AVAssetWriterInputPixelBufferAdaptor *adaptor =
            [AVAssetWriterInputPixelBufferAdaptor assetWriterInputPixelBufferAdaptorWithAssetWriterInput:writerInput
                                                                            sourcePixelBufferAttributes:adaptorAttrs];

        if (![writer canAddInput:writerInput]) {
            fprintf(stderr, "AVAssetWriter cannot add HEVC video input\n");
            return 6;
        }
        [writer addInput:writerInput];

        VTPixelTransferSessionRef xfer = NULL;
        OSStatus xst = VTPixelTransferSessionCreate(kCFAllocatorDefault, &xfer);
        if (xst != noErr || !xfer) {
            fprintf(stderr, "VTPixelTransferSessionCreate failed: %d\n", (int)xst);
            return 7;
        }
        VTSessionSetProperty(xfer, kVTPixelTransferPropertyKey_ScalingMode, kVTScalingMode_Normal);

        // NV12 pool for seamless loop crossfade head/tail buffering (only created when loopK > 0)
        CVPixelBufferPoolRef loopPool = NULL;
        if (loopK > 0) {
            loopPool = createPool(adaptorAttrs, loopK * 2 + 4);
            if (!loopPool) {
                loopK = 0; // Fallback cleanly to non-looped pass
            }
        }

        // Optional VTFrameProcessor setup when mult > 1
        id vtProc = nil;
        Class FrameCls = nil;
        Class ParamsCls = nil;
        CVPixelBufferPoolRef srcPool = NULL;
        CVPixelBufferPoolRef dstPool = NULL;
        NSMutableArray<NSNumber *> *phases = nil;

        if (mult > 1) {
            Class CfgCls = NSClassFromString(@"VTFrameRateConversionConfiguration");
            Class ProcCls = NSClassFromString(@"VTFrameProcessor");
            FrameCls = NSClassFromString(@"VTFrameProcessorFrame");
            ParamsCls = NSClassFromString(@"VTFrameRateConversionParameters");

            id cfg = ((id (*)(id, SEL))objc_msgSend)(CfgCls, sel_registerName("alloc"));
            cfg = ((id (*)(id, SEL, NSInteger, NSInteger, BOOL, NSInteger, NSInteger))objc_msgSend)(
                cfg,
                sel_registerName("initWithFrameWidth:frameHeight:usePrecomputedFlow:qualityPrioritization:revision:"),
                (NSInteger)outW,
                (NSInteger)outH,
                NO,
                1, // Normal (fast Apple Silicon optical flow)
                1  // Revision 1
            );
            if (!cfg) {
                fprintf(stderr, "Failed to initialize VTFrameRateConversionConfiguration\n");
                if (loopPool) CVPixelBufferPoolRelease(loopPool);
                VTPixelTransferSessionInvalidate(xfer);
                CFRelease(xfer);
                return 8;
            }

            NSDictionary *rawSrcAttr = ((id (*)(id, SEL))objc_msgSend)(cfg, sel_registerName("sourcePixelBufferAttributes"));
            NSDictionary *rawDstAttr = ((id (*)(id, SEL))objc_msgSend)(cfg, sel_registerName("destinationPixelBufferAttributes"));
            OSType srcFmt = 0, dstFmt = 0;
            NSDictionary *normSrcAttr = normalizePoolAttrs(rawSrcAttr, outW, outH, &srcFmt);
            NSDictionary *normDstAttr = normalizePoolAttrs(rawDstAttr, outW, outH, &dstFmt);
            srcPool = createPool(normSrcAttr, 4);
            dstPool = createPool(normDstAttr, mult + 2);
            if (!srcPool || !dstPool) {
                if (srcPool) CVPixelBufferPoolRelease(srcPool);
                if (dstPool) CVPixelBufferPoolRelease(dstPool);
                if (loopPool) CVPixelBufferPoolRelease(loopPool);
                VTPixelTransferSessionInvalidate(xfer);
                CFRelease(xfer);
                return 8;
            }

            vtProc = ((id (*)(id, SEL))objc_msgSend)(
                ((id (*)(id, SEL))objc_msgSend)(ProcCls, sel_registerName("alloc")),
                sel_registerName("init")
            );
            err = nil;
            BOOL started = ((BOOL (*)(id, SEL, id, NSError **))objc_msgSend)(
                vtProc,
                sel_registerName("startSessionWithConfiguration:error:"),
                cfg,
                &err
            );
            if (!started) {
                fprintf(stderr, "VTFrameProcessor startSession failed: %s\n",
                        err.localizedDescription.UTF8String ?: "unknown");
                CVPixelBufferPoolRelease(srcPool);
                CVPixelBufferPoolRelease(dstPool);
                if (loopPool) CVPixelBufferPoolRelease(loopPool);
                VTPixelTransferSessionInvalidate(xfer);
                CFRelease(xfer);
                return 8;
            }

            phases = [NSMutableArray arrayWithCapacity:(NSUInteger)(mult - 1)];
            for (int k = 1; k < mult; k++) {
                float ph = (float)k / (float)mult;
                [phases addObject:@(ph)];
            }
        }

        if (![reader startReading]) {
            fprintf(stderr, "AVAssetReader startReading failed: %s\n",
                    reader.error.localizedDescription.UTF8String ?: "unknown");
            return 9;
        }
        if (![writer startWriting]) {
            fprintf(stderr, "AVAssetWriter startWriting failed: %s\n",
                    writer.error.localizedDescription.UTF8String ?: "unknown");
            return 9;
        }

        __block BOOL sessionStarted = NO;
        __block CMTime ptsOrigin = kCMTimeInvalid;
        __block CMTime lastPts = kCMTimeZero;
        __block BOOL hasLastPts = NO;
        __block int framesOut = 0;
        __block BOOL failed = NO;
        __block CVPixelBufferRef prevBuf = NULL;
        __block CMTime prevPts = kCMTimeInvalid;
        __block int pairIdx = 0;

        SEL frameInitSel = sel_registerName("initWithBuffer:presentationTimeStamp:");
        SEL paramsInitSel = sel_registerName("initWithSourceFrame:nextFrame:opticalFlow:interpolationPhase:submissionMode:destinationFrames:");
        SEL processSel = sel_registerName("processWithParameters:error:");

        BOOL (^emitSourceFrame)(CVPixelBufferRef, CMTime) = ^BOOL(CVPixelBufferRef srcImg, CMTime rawPts) {
            if (failed) return NO;
            CMTime ptsNorm = CMTimeConvertScale(rawPts, 60000, kCMTimeRoundingMethod_RoundHalfAwayFromZero);
            if (!CMTIME_IS_VALID(ptsOrigin)) {
                ptsOrigin = ptsNorm;
            }
            CMTime pts = CMTimeSubtract(ptsNorm, ptsOrigin);
            if (CMTimeCompare(pts, kCMTimeZero) < 0) pts = kCMTimeZero;

            if (!sessionStarted) {
                [writer startSessionAtSourceTime:kCMTimeZero];
                sessionStarted = YES;
            }

            if (mult == 1) {
                if (!appendConvertedFrame(writer, writerInput, adaptor, xfer, srcImg, pts, &lastPts, &hasLastPts, &framesOut)) {
                    failed = YES;
                    return NO;
                }
                return YES;
            }

            CVPixelBufferRef curBuf = NULL;
            CVReturn cr = CVPixelBufferPoolCreatePixelBuffer(kCFAllocatorDefault, srcPool, &curBuf);
            if (cr != kCVReturnSuccess || !curBuf) {
                fprintf(stderr, "Failed to allocate VT src buffer: %d\n", cr);
                failed = YES;
                return NO;
            }
            OSStatus tr = VTPixelTransferSessionTransferImage(xfer, srcImg, curBuf);
            if (tr != noErr) {
                fprintf(stderr, "VTPixelTransferSessionTransferImage (in) failed: %d\n", (int)tr);
                CVPixelBufferRelease(curBuf);
                failed = YES;
                return NO;
            }

            if (!prevBuf) {
                prevBuf = curBuf;
                prevPts = pts;
                return YES;
            }

            if (!appendConvertedFrame(writer, writerInput, adaptor, xfer, prevBuf, prevPts, &lastPts, &hasLastPts, &framesOut)) {
                CVPixelBufferRelease(curBuf);
                failed = YES;
                return NO;
            }

            CMTime dt = CMTimeSubtract(pts, prevPts);
            if (CMTimeGetSeconds(dt) <= 0.0005) {
                dt = CMTimeMakeWithSeconds(1.0 / srcFps, 60000);
            }

            int interpCount = mult - 1;
            CVPixelBufferRef dstBufs[5] = {NULL};
            CMTime dstPts[5];
            NSMutableArray *dstFrames = [NSMutableArray arrayWithCapacity:(NSUInteger)interpCount];

            BOOL allocOk = YES;
            for (int k = 0; k < interpCount; k++) {
                CVReturn dcr = CVPixelBufferPoolCreatePixelBuffer(kCFAllocatorDefault, dstPool, &dstBufs[k]);
                if (dcr != kCVReturnSuccess || !dstBufs[k]) {
                    allocOk = NO;
                    break;
                }
                double ph = [phases[(NSUInteger)k] doubleValue];
                dstPts[k] = CMTimeAdd(prevPts, CMTimeMultiplyByFloat64(dt, ph));
                id df = ((id (*)(id, SEL))objc_msgSend)(FrameCls, sel_registerName("alloc"));
                df = ((id (*)(id, SEL, CVPixelBufferRef, CMTime))objc_msgSend)(df, frameInitSel, dstBufs[k], dstPts[k]);
                if (!df) {
                    allocOk = NO;
                    break;
                }
                [dstFrames addObject:df];
            }

            if (!allocOk) {
                for (int k = 0; k < interpCount; k++) {
                    if (dstBufs[k]) CVPixelBufferRelease(dstBufs[k]);
                }
                CVPixelBufferRelease(curBuf);
                fprintf(stderr, "Failed to allocate destination VT frames\n");
                failed = YES;
                return NO;
            }

            id srcVtFrame = ((id (*)(id, SEL))objc_msgSend)(FrameCls, sel_registerName("alloc"));
            srcVtFrame = ((id (*)(id, SEL, CVPixelBufferRef, CMTime))objc_msgSend)(srcVtFrame, frameInitSel, prevBuf, prevPts);

            id nxtVtFrame = ((id (*)(id, SEL))objc_msgSend)(FrameCls, sel_registerName("alloc"));
            nxtVtFrame = ((id (*)(id, SEL, CVPixelBufferRef, CMTime))objc_msgSend)(nxtVtFrame, frameInitSel, curBuf, pts);

            NSInteger subMode = (pairIdx == 0) ? 1 : 2;
            id params = ((id (*)(id, SEL))objc_msgSend)(ParamsCls, sel_registerName("alloc"));
            params = ((id (*)(id, SEL, id, id, id, id, NSInteger, id))objc_msgSend)(
                params,
                paramsInitSel,
                srcVtFrame,
                nxtVtFrame,
                nil,
                phases,
                subMode,
                dstFrames
            );

            NSError *procErr = nil;
            BOOL procOk = ((BOOL (*)(id, SEL, id, NSError **))objc_msgSend)(vtProc, processSel, params, &procErr);
            if (!procOk) {
                fprintf(stderr, "VTFrameProcessor processWithParameters failed at pair %d: %s\n",
                        pairIdx, procErr.localizedDescription.UTF8String ?: "unknown");
                for (int k = 0; k < interpCount; k++) {
                    if (dstBufs[k]) CVPixelBufferRelease(dstBufs[k]);
                }
                CVPixelBufferRelease(curBuf);
                failed = YES;
                return NO;
            }

            for (int k = 0; k < interpCount; k++) {
                if (!failed) {
                    if (!appendConvertedFrame(writer, writerInput, adaptor, xfer, dstBufs[k], dstPts[k], &lastPts, &hasLastPts, &framesOut)) {
                        failed = YES;
                    }
                }
                CVPixelBufferRelease(dstBufs[k]);
            }

            CVPixelBufferRelease(prevBuf);
            prevBuf = curBuf;
            prevPts = pts;
            pairIdx++;
            return !failed;
        };

        int framesIn = 0;
        BOOL loopSeamApplied = NO;

        // Ring buffers for NV12 seamless loop crossfade (active when loopK > 0)
        QueuedFrame headRing[24];
        QueuedFrame tailRing[24];
        int headCount = 0;
        int tailHead = 0;
        int tailCount = 0;
        memset(headRing, 0, sizeof(headRing));
        memset(tailRing, 0, sizeof(tailRing));

        while (!failed) {
            @autoreleasepool {
                CMSampleBufferRef sb = [readerOut copyNextSampleBuffer];
                if (!sb) break;

                CVPixelBufferRef rawImg = CMSampleBufferGetImageBuffer(sb);
                CMTime rawPts = CMSampleBufferGetPresentationTimeStamp(sb);
                if (!rawImg || !CMTIME_IS_VALID(rawPts)) {
                    CFRelease(sb);
                    continue;
                }
                framesIn++;

                if (loopK == 0) {
                    emitSourceFrame(rawImg, rawPts);
                    CFRelease(sb);
                    continue;
                }

                // Scale decoded frame into our NV12 loopPool buffer (1080p)
                CVPixelBufferRef nvBuf = NULL;
                CVReturn lcr = CVPixelBufferPoolCreatePixelBuffer(kCFAllocatorDefault, loopPool, &nvBuf);
                if (lcr != kCVReturnSuccess || !nvBuf) {
                    fprintf(stderr, "Failed to allocate loop NV12 buffer: %d\n", lcr);
                    CFRelease(sb);
                    failed = YES;
                    break;
                }
                OSStatus ltr = VTPixelTransferSessionTransferImage(xfer, rawImg, nvBuf);
                CFRelease(sb);
                if (ltr != noErr) {
                    CVPixelBufferRelease(nvBuf);
                    fprintf(stderr, "VTPixelTransferSessionTransferImage (loop) failed: %d\n", (int)ltr);
                    failed = YES;
                    break;
                }

                if (headCount < loopK) {
                    headRing[headCount].buf = nvBuf;
                    headRing[headCount].pts = rawPts;
                    headCount++;
                    continue;
                }

                if (tailCount < loopK) {
                    int idx = (tailHead + tailCount) % loopK;
                    tailRing[idx].buf = nvBuf;
                    tailRing[idx].pts = rawPts;
                    tailCount++;
                } else {
                    // Emit oldest frame from tailRing, then store nvBuf in its slot
                    QueuedFrame oldest = tailRing[tailHead];
                    tailRing[tailHead].buf = nvBuf;
                    tailRing[tailHead].pts = rawPts;
                    tailHead = (tailHead + 1) % loopK;

                    emitSourceFrame(oldest.buf, oldest.pts);
                    CVPixelBufferRelease(oldest.buf);
                }
            }
        }

        // Flush seamless loop crossfade tail (or fallback flush if clip was unexpectedly short)
        if (!failed && loopK > 0) {
            if (headCount == loopK && tailCount == loopK) {
                loopSeamApplied = YES;
                for (int j = 0; j < loopK && !failed; j++) {
                    @autoreleasepool {
                        int idx = (tailHead + j) % loopK;
                        double t = (double)(j + 1) / (double)(loopK + 1);
                        double smooth = t * t * (3.0 - 2.0 * t);
                        blendNV12InPlace(tailRing[idx].buf, headRing[j].buf, smooth);
                        emitSourceFrame(tailRing[idx].buf, tailRing[idx].pts);
                    }
                }
            } else {
                for (int j = 0; j < headCount && !failed; j++) {
                    @autoreleasepool {
                        emitSourceFrame(headRing[j].buf, headRing[j].pts);
                    }
                }
                for (int j = 0; j < tailCount && !failed; j++) {
                    @autoreleasepool {
                        int idx = (tailHead + j) % loopK;
                        emitSourceFrame(tailRing[idx].buf, tailRing[idx].pts);
                    }
                }
            }
        }

        for (int j = 0; j < headCount; j++) {
            if (headRing[j].buf) {
                CVPixelBufferRelease(headRing[j].buf);
                headRing[j].buf = NULL;
            }
        }
        for (int j = 0; j < tailCount; j++) {
            int idx = (tailHead + j) % (loopK > 0 ? loopK : 1);
            if (tailRing[idx].buf) {
                CVPixelBufferRelease(tailRing[idx].buf);
                tailRing[idx].buf = NULL;
            }
        }

        // Flush final optical-flow anchor frame
        if (!failed && prevBuf) {
            if (!appendConvertedFrame(writer, writerInput, adaptor, xfer, prevBuf, prevPts, &lastPts, &hasLastPts, &framesOut)) {
                failed = YES;
            }
        }
        if (prevBuf) {
            CVPixelBufferRelease(prevBuf);
            prevBuf = NULL;
        }

        if (vtProc) {
            ((void (*)(id, SEL))objc_msgSend)(vtProc, sel_registerName("endSession"));
        }
        if (srcPool) CVPixelBufferPoolRelease(srcPool);
        if (dstPool) CVPixelBufferPoolRelease(dstPool);
        if (loopPool) CVPixelBufferPoolRelease(loopPool);
        if (xfer) {
            VTPixelTransferSessionInvalidate(xfer);
            CFRelease(xfer);
        }

        if (failed || reader.status == AVAssetReaderStatusFailed) {
            [writer cancelWriting];
            [[NSFileManager defaultManager] removeItemAtURL:outURL error:nil];
            if (reader.error) {
                fprintf(stderr, "AVAssetReader error: %s\n", reader.error.localizedDescription.UTF8String ?: "unknown");
            }
            return 10;
        }

        [writerInput markAsFinished];
        dispatch_semaphore_t sem = dispatch_semaphore_create(0);
        [writer finishWritingWithCompletionHandler:^{
            dispatch_semaphore_signal(sem);
        }];
        dispatch_semaphore_wait(sem, DISPATCH_TIME_FOREVER);

        if (writer.status != AVAssetWriterStatusCompleted) {
            fprintf(stderr, "AVAssetWriter did not complete: %s\n",
                    writer.error.localizedDescription.UTF8String ?: "unknown");
            [[NSFileManager defaultManager] removeItemAtURL:outURL error:nil];
            return 11;
        }

        printf("{\"ok\":true,\"width\":%d,\"height\":%d,\"srcFps\":%.2f,\"outFps\":%.2f,\"mult\":%d,\"framesIn\":%d,\"framesOut\":%d,\"loopSeam\":%s,\"bitrateKbps\":%d}\n",
               outW, outH, srcFps, outFps, mult, framesIn, framesOut,
               loopSeamApplied ? "true" : "false", bitrate / 1000);
        return 0;
    }
}
