// agy-vt-smooth: Apple Silicon Hardware Optical-Flow Frame Rate Converter
// Uses macOS VideoToolbox VTFrameProcessor (VTFrameRateConversionConfiguration)
// + AVAssetReader / VTPixelTransferSession / AVAssetWriter (HEVC Media Engine).
//
// Build:
//   clang -O3 -fobjc-arc \
//     -framework Foundation -framework AVFoundation -framework VideoToolbox \
//     -framework CoreVideo -framework CoreMedia -framework CoreFoundation \
//     scripts/vt_smooth.m -o target/release/agy-vt-smooth
//
// Usage:
//   agy-vt-smooth --probe
//   agy-vt-smooth <input.mp4> <output.mp4> <target_fps:60|120> [max_dim:1920]

#import <Foundation/Foundation.h>
#import <AVFoundation/AVFoundation.h>
#import <VideoToolbox/VideoToolbox.h>
#import <CoreVideo/CoreVideo.h>
#import <CoreMedia/CoreMedia.h>
#import <objc/runtime.h>
#import <objc/message.h>
#import <math.h>
#import <stdio.h>
#import <stdlib.h>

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

int main(int argc, const char *argv[]) {
    @autoreleasepool {
        if (argc >= 2 && strcmp(argv[1], "--probe") == 0) {
            BOOL sup = checkVTSupported();
            printf("{\"supported\":%s}\n", sup ? "true" : "false");
            return sup ? 0 : 1;
        }
        if (argc < 4) {
            fprintf(stderr, "Usage: agy-vt-smooth <input.mp4> <output.mp4> <target_fps> [max_dim]\n");
            return 2;
        }

        NSString *inPath = [NSString stringWithUTF8String:argv[1]];
        NSString *outPath = [NSString stringWithUTF8String:argv[2]];
        int targetFps = atoi(argv[3]);
        if (targetFps < 24) targetFps = 60;
        if (targetFps > 120) targetFps = 120;
        int maxDim = (argc >= 5) ? atoi(argv[4]) : 1920;
        if (maxDim < 640) maxDim = 640;
        if (maxDim > 3840) maxDim = 3840;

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

        double pxRatio = ((double)outW * (double)outH) / (1920.0 * 1080.0);
        double baseBps = (outFps >= 100.0) ? 13500000.0 : ((outFps >= 50.0) ? 9000000.0 : 6000000.0);
        int bitrate = (int)llround(fmax(2500000.0, fmin(28000000.0, pxRatio * baseBps)));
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

        BOOL sessionStarted = NO;
        CMTime lastPts = kCMTimeZero;
        BOOL hasLastPts = NO;
        int framesIn = 0;
        int framesOut = 0;
        BOOL failed = NO;

        CVPixelBufferRef prevBuf = NULL;
        CMTime prevPts = kCMTimeInvalid;
        int pairIdx = 0;

        SEL frameInitSel = sel_registerName("initWithBuffer:presentationTimeStamp:");
        SEL paramsInitSel = sel_registerName("initWithSourceFrame:nextFrame:opticalFlow:interpolationPhase:submissionMode:destinationFrames:");
        SEL processSel = sel_registerName("processWithParameters:error:");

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
                CMTime pts = CMTimeConvertScale(rawPts, 60000, kCMTimeRoundingMethod_RoundHalfAwayFromZero);
                if (!sessionStarted) {
                    [writer startSessionAtSourceTime:pts];
                    sessionStarted = YES;
                }
                framesIn++;

                if (mult == 1) {
                    if (!appendConvertedFrame(writer, writerInput, adaptor, xfer, rawImg, pts, &lastPts, &hasLastPts, &framesOut)) {
                        failed = YES;
                    }
                    CFRelease(sb);
                    continue;
                }

                // Transfer decoded NV12 -> VTFrameProcessor source pixel buffer (scaled + format converted on GPU)
                CVPixelBufferRef curBuf = NULL;
                CVReturn cr = CVPixelBufferPoolCreatePixelBuffer(kCFAllocatorDefault, srcPool, &curBuf);
                if (cr != kCVReturnSuccess || !curBuf) {
                    fprintf(stderr, "Failed to allocate VT src buffer: %d\n", cr);
                    CFRelease(sb);
                    failed = YES;
                    break;
                }
                OSStatus tr = VTPixelTransferSessionTransferImage(xfer, rawImg, curBuf);
                CFRelease(sb);
                if (tr != noErr) {
                    fprintf(stderr, "VTPixelTransferSessionTransferImage (in) failed: %d\n", (int)tr);
                    CVPixelBufferRelease(curBuf);
                    failed = YES;
                    break;
                }

                if (!prevBuf) {
                    prevBuf = curBuf;
                    prevPts = pts;
                    continue;
                }

                // 1) Write previous source frame
                if (!appendConvertedFrame(writer, writerInput, adaptor, xfer, prevBuf, prevPts, &lastPts, &hasLastPts, &framesOut)) {
                    CVPixelBufferRelease(curBuf);
                    failed = YES;
                    break;
                }

                // 2) Optical-flow interpolate (mult - 1) intermediate frames between prevBuf and curBuf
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
                    break;
                }

                id srcVtFrame = ((id (*)(id, SEL))objc_msgSend)(FrameCls, sel_registerName("alloc"));
                srcVtFrame = ((id (*)(id, SEL, CVPixelBufferRef, CMTime))objc_msgSend)(srcVtFrame, frameInitSel, prevBuf, prevPts);

                id nxtVtFrame = ((id (*)(id, SEL))objc_msgSend)(FrameCls, sel_registerName("alloc"));
                nxtVtFrame = ((id (*)(id, SEL, CVPixelBufferRef, CMTime))objc_msgSend)(nxtVtFrame, frameInitSel, curBuf, pts);

                // SubmissionMode: 1 = Random (first pair), 2 = Sequential (subsequent pairs)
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
                    break;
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
            }
        }

        // Flush final frame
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

        printf("{\"ok\":true,\"width\":%d,\"height\":%d,\"srcFps\":%.2f,\"outFps\":%.2f,\"mult\":%d,\"framesIn\":%d,\"framesOut\":%d}\n",
               outW, outH, srcFps, outFps, mult, framesIn, framesOut);
        return 0;
    }
}
