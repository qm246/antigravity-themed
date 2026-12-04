use crate::Result;
use std::path::Path;
use std::process::{Command, Stdio};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::OnceLock;

#[derive(Debug, Clone, Copy)]
pub struct MemoryStats {
    pub working_set_kb: u64,
    pub private_kb: Option<u64>,
}

#[derive(Debug, Clone, Copy)]
pub struct SystemTelemetry {
    pub cpu_pct: Option<u8>,
    pub mem_used_mb: u64,
    pub mem_total_mb: u64,
    pub mem_cached_mb: u64,
    pub mem_compressed_mb: u64,
    pub mem_free_mb: u64,
    pub battery_pct: Option<u8>,
    pub charging: bool,
    pub low_power: bool,
    pub thermal_level: u8,
    pub net_rx_kbps: Option<u32>,
    pub net_tx_kbps: Option<u32>,
    pub agy_ram_mb: u64,
    pub agy_proc_count: u16,
    pub daemon_ram_kb: u64,
}

#[derive(Debug, Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LocalPortInfo {
    pub port: u16,
    pub pid: u32,
    pub process: String,
    pub addr: String,
    pub service: String,
    pub proto: String,
}

#[derive(Debug, Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProcessRamInfo {
    pub pid: u32,
    pub name: String,
    pub ram_mb: u64,
    pub is_antigravity: bool,
}

static SHUTDOWN_FLAG: OnceLock<&'static AtomicBool> = OnceLock::new();
static WAKE_FLAG: OnceLock<&'static AtomicBool> = OnceLock::new();

pub fn register_wake_flag(flag: &'static AtomicBool) {
    let _ = WAKE_FLAG.set(flag);

    #[cfg(unix)]
    unsafe {
        extern "C" {
            fn signal(sig: i32, handler: extern "C" fn(i32)) -> usize;
        }
        extern "C" fn wake_handler(_sig: i32) {
            if let Some(f) = WAKE_FLAG.get() {
                f.store(true, Ordering::SeqCst);
            }
        }
        #[cfg(any(
            target_os = "macos",
            target_os = "freebsd",
            target_os = "openbsd",
            target_os = "netbsd"
        ))]
        const SIGUSR1: i32 = 30;
        #[cfg(not(any(
            target_os = "macos",
            target_os = "freebsd",
            target_os = "openbsd",
            target_os = "netbsd"
        )))]
        const SIGUSR1: i32 = 10;
        signal(SIGUSR1, wake_handler);
    }
}

/// Sleeps for up to `dur`, returning early on Unix if a signal (e.g. SIGUSR1) arrives.
#[cfg(unix)]
pub fn sleep_interruptible(dur: std::time::Duration) {
    #[repr(C)]
    struct Timespec {
        tv_sec: isize,
        tv_nsec: isize,
    }
    extern "C" {
        fn nanosleep(req: *const Timespec, rem: *mut Timespec) -> i32;
    }
    let ts = Timespec {
        tv_sec: dur.as_secs() as isize,
        tv_nsec: dur.subsec_nanos() as isize,
    };
    unsafe {
        let _ = nanosleep(&ts, std::ptr::null_mut());
    }
}

#[cfg(not(unix))]
pub fn sleep_interruptible(dur: std::time::Duration) {
    std::thread::sleep(dur);
}

pub fn register_shutdown_flag(flag: &'static AtomicBool) {
    let _ = SHUTDOWN_FLAG.set(flag);

    #[cfg(windows)]
    unsafe {
        use windows_sys::Win32::System::Console::SetConsoleCtrlHandler;
        extern "system" fn handler(_ctrl_type: u32) -> i32 {
            if let Some(f) = SHUTDOWN_FLAG.get() {
                f.store(true, Ordering::SeqCst);
            }
            1
        }
        SetConsoleCtrlHandler(Some(handler), 1);
    }

    #[cfg(unix)]
    unsafe {
        extern "C" {
            fn signal(sig: i32, handler: extern "C" fn(i32)) -> usize;
        }
        extern "C" fn handler(_sig: i32) {
            if let Some(f) = SHUTDOWN_FLAG.get() {
                f.store(true, Ordering::SeqCst);
            }
        }
        signal(2, handler);
        signal(15, handler);
    }
}

#[cfg(windows)]
pub fn is_pid_alive(pid: u32) -> bool {
    if pid == 0 {
        return false;
    }
    use windows_sys::Win32::Foundation::CloseHandle;
    use windows_sys::Win32::System::Threading::{
        GetExitCodeProcess, OpenProcess, PROCESS_QUERY_LIMITED_INFORMATION,
    };
    const STILL_ACTIVE: u32 = 259;

    unsafe {
        let handle = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid);
        if handle.is_null() {
            return false;
        }
        let mut exit_code: u32 = 0;
        let ok = GetExitCodeProcess(handle, &mut exit_code);
        CloseHandle(handle);
        ok != 0 && exit_code == STILL_ACTIVE
    }
}

#[cfg(unix)]
pub fn try_lock_exclusive(file: &std::fs::File) -> bool {
    use std::os::unix::io::AsRawFd;
    extern "C" {
        fn flock(fd: i32, operation: i32) -> i32;
    }
    const LOCK_EX_NB: i32 = 2 | 4;
    unsafe { flock(file.as_raw_fd(), LOCK_EX_NB) == 0 }
}

#[cfg(not(unix))]
pub fn try_lock_exclusive(_file: &std::fs::File) -> bool {
    true
}

#[cfg(unix)]
pub fn is_pid_alive(pid: u32) -> bool {
    if pid == 0 {
        return false;
    }
    extern "C" {
        fn kill(pid: i32, sig: i32) -> i32;
    }
    unsafe { kill(pid as i32, 0) == 0 }
}

#[cfg(windows)]
pub fn terminate_pid(pid: u32) -> bool {
    if pid == 0 {
        return false;
    }
    use windows_sys::Win32::Foundation::CloseHandle;
    use windows_sys::Win32::System::Threading::{OpenProcess, TerminateProcess, PROCESS_TERMINATE};

    unsafe {
        let handle = OpenProcess(PROCESS_TERMINATE, 0, pid);
        if handle.is_null() {
            return false;
        }
        let ok = TerminateProcess(handle, 0);
        CloseHandle(handle);
        ok != 0
    }
}

#[cfg(unix)]
pub fn terminate_pid(pid: u32) -> bool {
    if pid == 0 {
        return false;
    }
    extern "C" {
        fn kill(pid: i32, sig: i32) -> i32;
    }
    unsafe { kill(pid as i32, 15) == 0 }
}

#[cfg(windows)]
pub fn process_memory_stats(pid: u32) -> Option<MemoryStats> {
    use std::mem::{size_of, zeroed};
    use windows_sys::Win32::Foundation::CloseHandle;
    use windows_sys::Win32::System::ProcessStatus::{
        K32GetProcessMemoryInfo, PROCESS_MEMORY_COUNTERS, PROCESS_MEMORY_COUNTERS_EX,
    };
    use windows_sys::Win32::System::Threading::{
        OpenProcess, PROCESS_QUERY_LIMITED_INFORMATION, PROCESS_VM_READ,
    };

    unsafe {
        let mut handle = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION | PROCESS_VM_READ, 0, pid);
        if handle.is_null() {
            handle = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid);
        }
        if handle.is_null() {
            return None;
        }
        let mut pmc: PROCESS_MEMORY_COUNTERS_EX = zeroed();
        pmc.cb = size_of::<PROCESS_MEMORY_COUNTERS_EX>() as u32;
        let ok = K32GetProcessMemoryInfo(
            handle,
            (&mut pmc as *mut PROCESS_MEMORY_COUNTERS_EX).cast::<PROCESS_MEMORY_COUNTERS>(),
            pmc.cb,
        );
        CloseHandle(handle);
        if ok == 0 {
            return None;
        }
        Some(MemoryStats {
            working_set_kb: (pmc.WorkingSetSize as u64) / 1024,
            private_kb: Some((pmc.PrivateUsage as u64) / 1024),
        })
    }
}

#[cfg(target_os = "linux")]
pub fn process_memory_stats(pid: u32) -> Option<MemoryStats> {
    let status = std::fs::read_to_string(format!("/proc/{pid}/status")).ok()?;
    for line in status.lines() {
        if let Some(rest) = line.strip_prefix("VmRSS:") {
            let kb: u64 = rest.split_whitespace().next()?.parse().ok()?;
            return Some(MemoryStats {
                working_set_kb: kb,
                private_kb: None,
            });
        }
    }
    None
}

#[cfg(target_os = "macos")]
#[repr(C)]
struct ProcTaskInfo {
    pti_virtual_size: u64,
    pti_resident_size: u64,
    _rest: [u8; 80],
}

#[cfg(target_os = "macos")]
#[repr(C)]
struct RusageInfoV4 {
    _head: [u8; 72],
    ri_phys_footprint: u64,
    _tail: [u8; 216],
}

#[cfg(target_os = "macos")]
#[repr(C)]
struct VmStatistics64 {
    free_count: u32,
    active_count: u32,
    inactive_count: u32,
    wire_count: u32,
    _counts64_a: [u64; 9],
    purgeable_count: u32,
    speculative_count: u32,
    _counts64_b: [u64; 4],
    compressor_page_count: u32,
    throttled_count: u32,
    external_page_count: u32,
    internal_page_count: u32,
    total_uncompressed_pages_in_compressor: u64,
}

#[cfg(target_os = "macos")]
#[repr(C)]
struct IfData {
    _head: [u8; 40],
    ifi_ibytes: u32,
    ifi_obytes: u32,
    _tail: [u8; 48],
}

#[cfg(target_os = "macos")]
#[repr(C)]
#[derive(Clone, Copy)]
struct ProcFdInfo {
    proc_fd: i32,
    proc_fdtype: u32,
}

#[cfg(target_os = "macos")]
#[repr(C)]
struct SocketFdInfo {
    _head0: [u8; 184],
    soi_family: i32,
    _mid0: [u8; 68],
    soi_kind: i32,
    _mid1: [u8; 8],
    insi_lport: i32,
    _mid2: [u8; 16],
    insi_vflag: u8,
    _mid3: [u8; 23],
    insi_laddr6: [u8; 16],
    _mid4: [u8; 16],
    tcpsi_state: i32,
    _tail: [u8; 444],
}

#[cfg(target_os = "macos")]
const _: () = {
    assert!(std::mem::size_of::<ProcTaskInfo>() == 96);
    assert!(std::mem::size_of::<RusageInfoV4>() == 296);
    assert!(std::mem::size_of::<VmStatistics64>() == 152);
    assert!(std::mem::size_of::<IfData>() == 96);
    assert!(std::mem::size_of::<ProcFdInfo>() == 8);
    assert!(std::mem::size_of::<SocketFdInfo>() == 792);
};

#[cfg(target_os = "macos")]
pub fn process_memory_stats(pid: u32) -> Option<MemoryStats> {
    const PROC_PIDTASKINFO: i32 = 4;
    extern "C" {
        fn proc_pidinfo(
            pid: i32,
            flavor: i32,
            arg: u64,
            buffer: *mut std::ffi::c_void,
            buffersize: i32,
        ) -> i32;
    }
    let mut ti = std::mem::MaybeUninit::<ProcTaskInfo>::zeroed();
    let ret = unsafe {
        proc_pidinfo(
            pid as i32,
            PROC_PIDTASKINFO,
            0,
            ti.as_mut_ptr().cast(),
            std::mem::size_of::<ProcTaskInfo>() as i32,
        )
    };
    if ret as usize >= 16 {
        let ti = unsafe { ti.assume_init() };
        return Some(MemoryStats {
            working_set_kb: ti.pti_resident_size / 1024,
            private_kb: None,
        });
    }
    None
}

/// Ask Windows to reclaim idle working-set pages immediately after transient payload injection.
#[cfg(windows)]
pub fn trim_working_set() {
    use windows_sys::Win32::System::Threading::{GetCurrentProcess, SetProcessWorkingSetSize};
    unsafe {
        let _ = SetProcessWorkingSetSize(GetCurrentProcess(), usize::MAX, usize::MAX);
    }
}

/// Ask macOS libmalloc to release free small/tiny heap pages immediately back to the kernel.
#[cfg(target_os = "macos")]
pub fn trim_working_set() {
    extern "C" {
        fn malloc_zone_pressure_relief(zone: *mut std::ffi::c_void, goal: usize) -> usize;
    }
    unsafe {
        let _ = malloc_zone_pressure_relief(std::ptr::null_mut(), 0);
    }
}

#[cfg(not(any(windows, target_os = "macos")))]
pub fn trim_working_set() {}

#[cfg(target_os = "macos")]
fn darwin_notify_state(key: &'static [u8]) -> u64 {
    use std::collections::HashMap;
    use std::sync::Mutex;

    extern "C" {
        fn notify_register_check(name: *const u8, out_token: *mut i32) -> u32;
        fn notify_get_state(token: i32, state64: *mut u64) -> u32;
    }

    static TOKENS: OnceLock<Mutex<HashMap<&'static [u8], i32>>> = OnceLock::new();
    let lock = TOKENS.get_or_init(|| Mutex::new(HashMap::new()));
    let tok = {
        let mut map = match lock.lock() {
            Ok(g) => g,
            Err(_) => return 0,
        };
        if let Some(&t) = map.get(key) {
            t
        } else {
            let mut t: i32 = -1;
            let ok = unsafe { notify_register_check(key.as_ptr(), &mut t) == 0 && t >= 0 };
            if !ok {
                return 0;
            }
            map.insert(key, t);
            t
        }
    };
    let mut state: u64 = 0;
    if unsafe { notify_get_state(tok, &mut state) == 0 } {
        state
    } else {
        0
    }
}

#[cfg(target_os = "macos")]
pub fn is_low_power_mode() -> bool {
    darwin_notify_state(b"com.apple.system.lowpowermode\0") != 0
}

#[cfg(target_os = "macos")]
pub fn thermal_pressure_level() -> u8 {
    darwin_notify_state(b"com.apple.system.thermalpressurelevel\0").min(3) as u8
}

#[cfg(not(target_os = "macos"))]
pub fn is_low_power_mode() -> bool {
    false
}

#[cfg(not(target_os = "macos"))]
pub fn thermal_pressure_level() -> u8 {
    0
}

/// On-demand 30s-cached battery info (avoids linking CoreFoundation/IOKit which adds ~4 MB permanent RSS).
#[cfg(target_os = "macos")]
fn cached_battery_info() -> (Option<u8>, bool) {
    use std::sync::Mutex;
    use std::time::{Duration, Instant};

    static BATT_CACHE: OnceLock<Mutex<Option<(Instant, Option<u8>, bool)>>> = OnceLock::new();
    let lock = BATT_CACHE.get_or_init(|| Mutex::new(None));
    if let Ok(guard) = lock.lock() {
        if let Some((at, pct, chg)) = *guard {
            if at.elapsed() < Duration::from_secs(30) {
                return (pct, chg);
            }
        }
    }
    let parsed = Command::new("/usr/bin/pmset")
        .args(["-g", "batt"])
        .output()
        .ok()
        .map(|out| {
            let text = String::from_utf8_lossy(&out.stdout);
            let mut pct: Option<u8> = None;
            let mut charging = text.contains("'AC Power'");
            for line in text.lines() {
                if let Some(pos) = line.find('%') {
                    let prefix = &line[..pos];
                    let digits: String = prefix
                        .chars()
                        .rev()
                        .take_while(|c| c.is_ascii_digit())
                        .collect::<String>()
                        .chars()
                        .rev()
                        .collect();
                    if let Ok(v) = digits.parse::<u8>() {
                        pct = Some(v.min(100));
                    }
                    let low = line.to_ascii_lowercase();
                    if low.contains("discharging") {
                        charging = false;
                    } else if low.contains("charging")
                        || low.contains("charged")
                        || low.contains("finishing charge")
                    {
                        charging = true;
                    }
                    break;
                }
            }
            (pct, charging)
        })
        .unwrap_or((None, false));
    if let Ok(mut guard) = lock.lock() {
        *guard = Some((Instant::now(), parsed.0, parsed.1));
    }
    parsed
}

#[cfg(target_os = "macos")]
fn sample_net_throughput() -> (Option<u32>, Option<u32>) {
    use std::collections::HashMap;
    use std::ffi::{c_void, CStr};
    use std::sync::Mutex;
    use std::time::Instant;

    #[repr(C)]
    struct IfAddrs {
        ifa_next: *mut IfAddrs,
        ifa_name: *const std::ffi::c_char,
        ifa_flags: u32,
        _pad: u32,
        ifa_addr: *const u8,
        ifa_netmask: *const u8,
        ifa_dstaddr: *const u8,
        ifa_data: *const u8,
    }

    const AF_LINK: u8 = 18;
    const IFF_UP: u32 = 1;
    const IFF_LOOPBACK: u32 = 8;

    extern "C" {
        fn getifaddrs(ifap: *mut *mut IfAddrs) -> i32;
        fn freeifaddrs(ifa: *mut IfAddrs);
    }

    static PREV_NET: OnceLock<Mutex<Option<(Instant, HashMap<String, (u32, u32)>)>>> = OnceLock::new();

    let mut cur: HashMap<String, (u32, u32)> = HashMap::new();
    unsafe {
        let mut head: *mut IfAddrs = std::ptr::null_mut();
        if getifaddrs(&mut head) != 0 || head.is_null() {
            return (None, None);
        }
        let mut p = head;
        while !p.is_null() {
            let item = &*p;
            let up_non_lo = (item.ifa_flags & IFF_UP) != 0 && (item.ifa_flags & IFF_LOOPBACK) == 0;
            if up_non_lo && !item.ifa_name.is_null() && !item.ifa_addr.is_null() && !item.ifa_data.is_null() {
                let sa_family = *item.ifa_addr.add(1);
                if sa_family == AF_LINK {
                    if let Ok(name) = CStr::from_ptr(item.ifa_name).to_str() {
                        if name.starts_with("en") {
                            let d = std::ptr::read_unaligned(item.ifa_data.cast::<IfData>());
                            cur.insert(name.to_string(), (d.ifi_ibytes, d.ifi_obytes));
                        }
                    }
                }
            }
            p = item.ifa_next;
        }
        let _ = std::ptr::null::<c_void>();
        freeifaddrs(head);
    }

    let now = Instant::now();
    let lock = PREV_NET.get_or_init(|| Mutex::new(None));
    let mut guard = match lock.lock() {
        Ok(g) => g,
        Err(_) => return (None, None),
    };
    let out = if let Some((prev_at, ref prev_map)) = *guard {
        let secs = now.duration_since(prev_at).as_secs_f64();
        if secs >= 0.25 {
            let mut drx: u64 = 0;
            let mut dtx: u64 = 0;
            for (name, &(rx, tx)) in &cur {
                if let Some(&(prx, ptx)) = prev_map.get(name) {
                    drx += rx.wrapping_sub(prx) as u64;
                    dtx += tx.wrapping_sub(ptx) as u64;
                }
            }
            let rx_kbps = ((drx as f64) / 1024.0 / secs).round().min(u32::MAX as f64) as u32;
            let tx_kbps = ((dtx as f64) / 1024.0 / secs).round().min(u32::MAX as f64) as u32;
            (Some(rx_kbps), Some(tx_kbps))
        } else {
            (None, None)
        }
    } else {
        (None, None)
    };
    *guard = Some((now, cur));
    out
}

#[cfg(target_os = "macos")]
fn antigravity_footprint_inner(fresh: bool) -> (u64, u16, u64) {
    use std::ffi::c_void;
    use std::sync::Mutex;
    use std::time::{Duration, Instant};

    const RUSAGE_INFO_V4: i32 = 4;
    const PATH_BUF_LEN: usize = 4096;

    extern "C" {
        fn proc_listallpids(buffer: *mut i32, buffersize: i32) -> i32;
        fn proc_pidpath(pid: i32, buffer: *mut u8, buffersize: u32) -> i32;
        fn proc_pid_rusage(pid: i32, flavor: i32, buffer: *mut c_void) -> i32;
    }

    static AGY_CACHE: OnceLock<Mutex<Option<(Instant, u64, u16, u64)>>> = OnceLock::new();
    let lock = AGY_CACHE.get_or_init(|| Mutex::new(None));
    if !fresh {
        if let Ok(guard) = lock.lock() {
            if let Some((at, mb, cnt, dkb)) = *guard {
                if at.elapsed() < Duration::from_secs(5) {
                    return (mb, cnt, dkb);
                }
            }
        }
    }

    let mut pids = vec![0i32; 4096];
    let bytes = unsafe {
        proc_listallpids(
            pids.as_mut_ptr(),
            (pids.len() * std::mem::size_of::<i32>()) as i32,
        )
    };
    let n = if bytes > 0 {
        ((bytes as usize) / std::mem::size_of::<i32>()).min(pids.len())
    } else {
        0
    };

    let mut path_buf = [0u8; PATH_BUF_LEN];
    let mut ri = std::mem::MaybeUninit::<RusageInfoV4>::zeroed();
    let mut agy_bytes: u64 = 0;
    let mut agy_cnt: u16 = 0;
    for &pid in &pids[..n] {
        if pid <= 0 {
            continue;
        }
        let plen = unsafe { proc_pidpath(pid, path_buf.as_mut_ptr(), PATH_BUF_LEN as u32) };
        if plen > 0 {
            let pslice = &path_buf[..(plen as usize).min(PATH_BUF_LEN)];
            if pslice.windows(b"Antigravity.app".len()).any(|w| w == b"Antigravity.app") {
                if unsafe { proc_pid_rusage(pid, RUSAGE_INFO_V4, ri.as_mut_ptr().cast()) } == 0 {
                    let info = unsafe { ri.assume_init_ref() };
                    agy_bytes += info.ri_phys_footprint;
                    agy_cnt = agy_cnt.saturating_add(1);
                }
            }
        }
    }

    let daemon_kb = process_memory_stats(std::process::id())
        .map(|m| m.working_set_kb)
        .unwrap_or(0);
    let agy_mb = agy_bytes / (1024 * 1024);

    if let Ok(mut guard) = lock.lock() {
        *guard = Some((Instant::now(), agy_mb, agy_cnt, daemon_kb));
    }
    (agy_mb, agy_cnt, daemon_kb)
}

#[cfg(target_os = "macos")]
pub fn system_telemetry() -> SystemTelemetry {
    system_telemetry_inner(false)
}

#[cfg(target_os = "macos")]
pub fn system_telemetry_fresh() -> SystemTelemetry {
    system_telemetry_inner(true)
}

#[cfg(target_os = "macos")]
fn system_telemetry_inner(fresh: bool) -> SystemTelemetry {
    use std::sync::Mutex;
    use std::time::{Duration, Instant};

    const HOST_CPU_LOAD_INFO: i32 = 3;
    const HOST_CPU_LOAD_INFO_COUNT: u32 = 4;
    const HOST_VM_INFO64: i32 = 4;
    const HOST_VM_INFO64_COUNT: u32 = 38;

    extern "C" {
        fn mach_host_self() -> u32;
        fn host_page_size(host: u32, page_size: *mut usize) -> i32;
        fn host_statistics(host: u32, flavor: i32, info: *mut u32, count: *mut u32) -> i32;
        fn host_statistics64(host: u32, flavor: i32, info: *mut u32, count: *mut u32) -> i32;
        fn sysctlbyname(
            name: *const u8,
            oldp: *mut std::ffi::c_void,
            oldlenp: *mut usize,
            newp: *const std::ffi::c_void,
            newlen: usize,
        ) -> i32;
        fn getloadavg(loadavg: *mut f64, nelem: i32) -> i32;
    }

    static TELEM_CACHE: OnceLock<Mutex<Option<(Instant, SystemTelemetry)>>> = OnceLock::new();
    let telem_lock = TELEM_CACHE.get_or_init(|| Mutex::new(None));
    if !fresh {
        if let Ok(guard) = telem_lock.lock() {
            if let Some((ts, snap)) = *guard {
                if ts.elapsed() < Duration::from_millis(1200) {
                    return snap;
                }
            }
        }
    }

    static HOST_PORT: OnceLock<u32> = OnceLock::new();
    static MEM_TOTAL_MB: OnceLock<u64> = OnceLock::new();
    static NCPU: OnceLock<u32> = OnceLock::new();
    static PREV_CPU: OnceLock<Mutex<Option<[u32; 4]>>> = OnceLock::new();

    let host = *HOST_PORT.get_or_init(|| unsafe { mach_host_self() });

    let mem_total_mb = *MEM_TOTAL_MB.get_or_init(|| {
        let mut bytes: u64 = 0;
        let mut sz = std::mem::size_of::<u64>();
        let ok = unsafe {
            sysctlbyname(
                b"hw.memsize\0".as_ptr(),
                (&mut bytes as *mut u64).cast(),
                &mut sz,
                std::ptr::null(),
                0,
            )
        };
        if ok == 0 {
            bytes / (1024 * 1024)
        } else {
            0
        }
    });

    let ncpu = *NCPU.get_or_init(|| {
        let mut c: u32 = 1;
        let mut sz = std::mem::size_of::<u32>();
        let ok = unsafe {
            sysctlbyname(
                b"hw.ncpu\0".as_ptr(),
                (&mut c as *mut u32).cast(),
                &mut sz,
                std::ptr::null(),
                0,
            )
        };
        if ok == 0 && c > 0 { c } else { 1 }
    });

    // Real-time CPU % from Mach host_statistics delta (falls back to 1-min loadavg on very first sample)
    let mut cpu_ticks = [0u32; 4];
    let mut cpu_cnt = HOST_CPU_LOAD_INFO_COUNT;
    let cpu_pct = if unsafe { host_statistics(host, HOST_CPU_LOAD_INFO, cpu_ticks.as_mut_ptr(), &mut cpu_cnt) } == 0 {
        let lock = PREV_CPU.get_or_init(|| Mutex::new(None));
        let prev = lock.lock().ok().and_then(|mut g| g.replace(cpu_ticks));
        if let Some(p) = prev {
            let du = cpu_ticks[0].wrapping_sub(p[0]) as u64;
            let ds = cpu_ticks[1].wrapping_sub(p[1]) as u64;
            let di = cpu_ticks[2].wrapping_sub(p[2]) as u64;
            let dn = cpu_ticks[3].wrapping_sub(p[3]) as u64;
            let total = du + ds + di + dn;
            if total > 0 {
                Some((((du + ds + dn) * 100) / total).min(100) as u8)
            } else {
                Some(0)
            }
        } else {
            let mut avg = [0.0f64; 1];
            if unsafe { getloadavg(avg.as_mut_ptr(), 1) } == 1 {
                Some(((avg[0] / (ncpu as f64)) * 100.0).round().clamp(0.0, 100.0) as u8)
            } else {
                None
            }
        }
    } else {
        None
    };

    // Exact Activity Monitor "Memory Used" = (internal - purgeable) + wired + compressor
    let mut page_size: usize = 16384;
    unsafe {
        let _ = host_page_size(host, &mut page_size);
    }
    let mut vm = std::mem::MaybeUninit::<VmStatistics64>::zeroed();
    let mut vm_cnt = HOST_VM_INFO64_COUNT;
    let (mem_used_mb, mem_cached_mb, mem_compressed_mb, mem_free_mb) = if unsafe {
        host_statistics64(host, HOST_VM_INFO64, vm.as_mut_ptr().cast(), &mut vm_cnt)
    } == 0
    {
        let vm = unsafe { vm.assume_init() };
        let ps = page_size as u64;
        let used_pages = (vm.internal_page_count as u64)
            .saturating_sub(vm.purgeable_count as u64)
            + (vm.wire_count as u64)
            + (vm.compressor_page_count as u64);
        let cached_pages = (vm.external_page_count as u64) + (vm.purgeable_count as u64);
        let compressed_pages = vm.compressor_page_count as u64;
        let free_pages = vm.free_count as u64;
        (
            (used_pages * ps) / (1024 * 1024),
            (cached_pages * ps) / (1024 * 1024),
            (compressed_pages * ps) / (1024 * 1024),
            (free_pages * ps) / (1024 * 1024),
        )
    } else {
        (0, 0, 0, 0)
    };

    let (battery_pct, charging) = cached_battery_info();
    let low_power = is_low_power_mode();
    let thermal_level = thermal_pressure_level();
    let (net_rx_kbps, net_tx_kbps) = sample_net_throughput();
    let (agy_ram_mb, agy_proc_count, daemon_ram_kb) = antigravity_footprint_inner(fresh);

    let res = SystemTelemetry {
        cpu_pct,
        mem_used_mb,
        mem_total_mb,
        mem_cached_mb,
        mem_compressed_mb,
        mem_free_mb,
        battery_pct,
        charging,
        low_power,
        thermal_level,
        net_rx_kbps,
        net_tx_kbps,
        agy_ram_mb,
        agy_proc_count,
        daemon_ram_kb,
    };
    if let Ok(mut guard) = telem_lock.lock() {
        *guard = Some((Instant::now(), res));
    }
    res
}

#[cfg(not(target_os = "macos"))]
pub fn system_telemetry() -> SystemTelemetry {
    let daemon_ram_kb = process_memory_stats(std::process::id())
        .map(|m| m.working_set_kb)
        .unwrap_or(0);
    SystemTelemetry {
        cpu_pct: None,
        mem_used_mb: 0,
        mem_total_mb: 0,
        mem_cached_mb: 0,
        mem_compressed_mb: 0,
        mem_free_mb: 0,
        battery_pct: None,
        charging: false,
        low_power: is_low_power_mode(),
        thermal_level: 0,
        net_rx_kbps: None,
        net_tx_kbps: None,
        agy_ram_mb: 0,
        agy_proc_count: 0,
        daemon_ram_kb,
    }
}

#[cfg(not(target_os = "macos"))]
pub fn system_telemetry_fresh() -> SystemTelemetry {
    system_telemetry()
}

fn infer_service_label(port: u16, proc_name: &str, media_port: u16) -> String {
    if media_port > 0 && port == media_port {
        return "AGY Media".into();
    }
    let low = proc_name.to_ascii_lowercase();
    if low.contains("antigravity") {
        return "Antigravity".into();
    }
    if port == 8080 && (low.contains("java") || low.contains("burp")) {
        return "Burp Proxy".into();
    }
    match port {
        22 => "SSH".into(),
        80 | 8080 | 8081 | 8000 | 8888 => "HTTP Dev".into(),
        443 | 8443 => "HTTPS".into(),
        3000 | 3001 | 4173 | 4200 | 5173 | 5174 => "Web Dev".into(),
        5000 | 5001 => "API/Flask".into(),
        5432 => "PostgreSQL".into(),
        3306 => "MySQL".into(),
        6379 => "Redis".into(),
        9222 | 9229 => "Debugger".into(),
        11434 => "Ollama".into(),
        27017 => "MongoDB".into(),
        _ => {
            if low.contains("python") {
                "Python".into()
            } else if low.contains("node") || low.contains("bun") || low.contains("deno") {
                "Node/JS".into()
            } else if low.contains("docker") || low.contains("orbstack") {
                "Container".into()
            } else if low.contains("java") {
                "Java".into()
            } else if low.contains("cargo") || low.contains("agy-theme") {
                "Rust".into()
            } else {
                "TCP".into()
            }
        }
    }
}

/// Pure-libproc local TCP LISTEN radar (zero frameworks, zero lsof subprocesses, 3s TTL cache).
#[cfg(target_os = "macos")]
pub fn list_local_listening_ports(media_port: u16) -> Vec<LocalPortInfo> {
    use std::collections::HashSet;
    use std::ffi::{c_void, CStr};
    use std::net::{Ipv4Addr, Ipv6Addr};
    use std::sync::Mutex;
    use std::time::{Duration, Instant};

    const PROC_PIDLISTFDS: i32 = 1;
    const PROC_PIDFDSOCKETINFO: i32 = 3;
    const PROX_FDTYPE_SOCKET: u32 = 2;
    const SOCKINFO_TCP: i32 = 2;
    const TSI_S_LISTEN: i32 = 1;
    const AF_INET: i32 = 2;
    const INI_IPV4: u8 = 1;

    extern "C" {
        fn proc_listallpids(buffer: *mut i32, buffersize: i32) -> i32;
        fn proc_name(pid: i32, buffer: *mut u8, buffersize: u32) -> i32;
        fn proc_pidpath(pid: i32, buffer: *mut u8, buffersize: u32) -> i32;
        fn proc_pidinfo(pid: i32, flavor: i32, arg: u64, buffer: *mut c_void, buffersize: i32) -> i32;
        fn proc_pidfdinfo(pid: i32, fd: i32, flavor: i32, buffer: *mut c_void, buffersize: i32) -> i32;
    }

    static PORT_CACHE: OnceLock<Mutex<Option<(Instant, u16, Vec<LocalPortInfo>)>>> = OnceLock::new();
    let lock = PORT_CACHE.get_or_init(|| Mutex::new(None));
    if let Ok(guard) = lock.lock() {
        if let Some((at, mp, ref cached)) = *guard {
            if mp == media_port && at.elapsed() < Duration::from_secs(3) {
                return cached.clone();
            }
        }
    }

    let mut pids = vec![0i32; 4096];
    let pbytes = unsafe {
        proc_listallpids(pids.as_mut_ptr(), (pids.len() * std::mem::size_of::<i32>()) as i32)
    };
    let npids = if pbytes > 0 {
        ((pbytes as usize) / std::mem::size_of::<i32>()).min(pids.len())
    } else {
        0
    };

    let mut fds = vec![ProcFdInfo { proc_fd: 0, proc_fdtype: 0 }; 512];
    let mut name_buf = [0u8; 256];
    let mut path_buf = [0u8; 1024];
    let mut sinfo = std::mem::MaybeUninit::<SocketFdInfo>::zeroed();
    let mut seen: HashSet<(u16, u32)> = HashSet::new();
    let mut out: Vec<LocalPortInfo> = Vec::new();

    for &pid in &pids[..npids] {
        if pid <= 0 {
            continue;
        }
        let fd_bytes = unsafe {
            proc_pidinfo(
                pid,
                PROC_PIDLISTFDS,
                0,
                fds.as_mut_ptr().cast(),
                (fds.len() * std::mem::size_of::<ProcFdInfo>()) as i32,
            )
        };
        if fd_bytes <= 0 {
            continue;
        }
        let nfds = ((fd_bytes as usize) / std::mem::size_of::<ProcFdInfo>()).min(fds.len());
        let mut proc_label: Option<String> = None;

        for fd in &fds[..nfds] {
            if fd.proc_fdtype != PROX_FDTYPE_SOCKET {
                continue;
            }
            let ret = unsafe {
                proc_pidfdinfo(
                    pid,
                    fd.proc_fd,
                    PROC_PIDFDSOCKETINFO,
                    sinfo.as_mut_ptr().cast(),
                    std::mem::size_of::<SocketFdInfo>() as i32,
                )
            };
            if ret != std::mem::size_of::<SocketFdInfo>() as i32 {
                continue;
            }
            let si = unsafe { sinfo.assume_init_ref() };
            if si.soi_kind != SOCKINFO_TCP || si.tcpsi_state != TSI_S_LISTEN {
                continue;
            }
            let port = u16::from_be((si.insi_lport & 0xffff) as u16);
            if port == 0 || !seen.insert((port, pid as u32)) {
                continue;
            }

            let is_v4 = (si.insi_vflag & INI_IPV4) != 0 || si.soi_family == AF_INET;
            let (addr, proto) = if is_v4 {
                let a = Ipv4Addr::new(
                    si.insi_laddr6[12],
                    si.insi_laddr6[13],
                    si.insi_laddr6[14],
                    si.insi_laddr6[15],
                );
                (a.to_string(), "tcp4".to_string())
            } else {
                let a = Ipv6Addr::from(si.insi_laddr6);
                (a.to_string(), "tcp6".to_string())
            };

            let pname = proc_label.get_or_insert_with(|| {
                let nlen = unsafe { proc_name(pid, name_buf.as_mut_ptr(), name_buf.len() as u32) };
                if nlen > 0 {
                    let end = (nlen as usize).min(name_buf.len() - 1);
                    name_buf[end] = 0;
                    if let Ok(s) = unsafe { CStr::from_ptr(name_buf.as_ptr().cast()) }.to_str() {
                        if !s.is_empty() {
                            return s.to_string();
                        }
                    }
                }
                let plen = unsafe { proc_pidpath(pid, path_buf.as_mut_ptr(), path_buf.len() as u32) };
                if plen > 0 {
                    let s = String::from_utf8_lossy(&path_buf[..(plen as usize).min(path_buf.len())]);
                    if let Some(base) = s.rsplit('/').next() {
                        if !base.is_empty() {
                            return base.to_string();
                        }
                    }
                }
                format!("pid-{pid}")
            });

            let service = infer_service_label(port, pname, media_port);
            out.push(LocalPortInfo {
                port,
                pid: pid as u32,
                process: pname.clone(),
                addr,
                service,
                proto,
            });
        }
    }

    out.sort_by_key(|p| (p.port, p.pid));
    out.truncate(32);

    if let Ok(mut guard) = lock.lock() {
        *guard = Some((Instant::now(), media_port, out.clone()));
    }
    out
}

#[cfg(not(target_os = "macos"))]
pub fn list_local_listening_ports(_media_port: u16) -> Vec<LocalPortInfo> {
    Vec::new()
}

/// Pure-libproc top processes ranked by physical memory footprint (zero frameworks, zero `ps` subprocess, 2s cache).
#[cfg(target_os = "macos")]
pub fn top_processes(limit: usize) -> Vec<ProcessRamInfo> {
    top_processes_inner(limit, false)
}

#[cfg(target_os = "macos")]
pub fn top_processes_fresh(limit: usize) -> Vec<ProcessRamInfo> {
    top_processes_inner(limit, true)
}

#[cfg(target_os = "macos")]
fn top_processes_inner(limit: usize, fresh: bool) -> Vec<ProcessRamInfo> {
    use std::ffi::{c_void, CStr};
    use std::sync::Mutex;
    use std::time::{Duration, Instant};

    const RUSAGE_INFO_V4: i32 = 4;
    const PATH_BUF_LEN: usize = 2048;

    extern "C" {
        fn proc_listallpids(buffer: *mut i32, buffersize: i32) -> i32;
        fn proc_name(pid: i32, buffer: *mut u8, buffersize: u32) -> i32;
        fn proc_pidpath(pid: i32, buffer: *mut u8, buffersize: u32) -> i32;
        fn proc_pid_rusage(pid: i32, flavor: i32, buffer: *mut c_void) -> i32;
    }

    let cap = limit.clamp(1, 20);
    static PROC_CACHE: OnceLock<Mutex<Option<(Instant, Vec<ProcessRamInfo>)>>> = OnceLock::new();
    let lock = PROC_CACHE.get_or_init(|| Mutex::new(None));
    if !fresh {
        if let Ok(guard) = lock.lock() {
            if let Some((at, ref cached)) = *guard {
                if at.elapsed() < Duration::from_secs(2) {
                    return cached.iter().take(cap).cloned().collect();
                }
            }
        }
    }

    let mut pids = vec![0i32; 4096];
    let bytes = unsafe {
        proc_listallpids(
            pids.as_mut_ptr(),
            (pids.len() * std::mem::size_of::<i32>()) as i32,
        )
    };
    let n = if bytes > 0 {
        ((bytes as usize) / std::mem::size_of::<i32>()).min(pids.len())
    } else {
        0
    };

    let mut path_buf = [0u8; PATH_BUF_LEN];
    let mut name_buf = [0u8; 256];
    let mut ri = std::mem::MaybeUninit::<RusageInfoV4>::zeroed();
    let mut rows: Vec<(u64, u32, String, bool)> = Vec::with_capacity(128);

    for &pid in &pids[..n] {
        if pid <= 0 {
            continue;
        }
        if unsafe { proc_pid_rusage(pid, RUSAGE_INFO_V4, ri.as_mut_ptr().cast()) } != 0 {
            continue;
        }
        let phys_bytes = unsafe { ri.assume_init_ref().ri_phys_footprint };
        let ram_mb = phys_bytes / (1024 * 1024);
        if ram_mb == 0 {
            continue;
        }

        let plen = unsafe { proc_pidpath(pid, path_buf.as_mut_ptr(), PATH_BUF_LEN as u32) };
        let (name, is_agy) = if plen > 0 {
            let s = String::from_utf8_lossy(&path_buf[..(plen as usize).min(PATH_BUF_LEN)]);
            let is_agy = s.contains("Antigravity.app") || s.contains("agy-theme-daemon");
            let base = s.rsplit('/').next().unwrap_or("").trim();
            let clean = if !base.is_empty() {
                base.chars().take(34).collect::<String>()
            } else {
                format!("pid-{pid}")
            };
            (clean, is_agy)
        } else {
            let nlen = unsafe { proc_name(pid, name_buf.as_mut_ptr(), name_buf.len() as u32) };
            let nm = if nlen > 0 {
                let end = (nlen as usize).min(name_buf.len() - 1);
                name_buf[end] = 0;
                unsafe { CStr::from_ptr(name_buf.as_ptr().cast()) }
                    .to_str()
                    .ok()
                    .filter(|s| !s.is_empty())
                    .map(|s| s.chars().take(34).collect::<String>())
                    .unwrap_or_else(|| format!("pid-{pid}"))
            } else {
                format!("pid-{pid}")
            };
            let is_agy = nm.contains("Antigravity") || nm.contains("agy-theme");
            (nm, is_agy)
        };
        rows.push((ram_mb, pid as u32, name, is_agy));
    }

    rows.sort_by(|a, b| b.0.cmp(&a.0).then_with(|| a.1.cmp(&b.1)));
    let top20: Vec<ProcessRamInfo> = rows
        .into_iter()
        .take(20)
        .map(|(ram_mb, pid, name, is_antigravity)| ProcessRamInfo {
            pid,
            name,
            ram_mb,
            is_antigravity,
        })
        .collect();

    if let Ok(mut guard) = lock.lock() {
        *guard = Some((Instant::now(), top20.clone()));
    }
    top20.into_iter().take(cap).collect()
}

#[cfg(not(target_os = "macos"))]
pub fn top_processes(_limit: usize) -> Vec<ProcessRamInfo> {
    Vec::new()
}

#[cfg(not(target_os = "macos"))]
pub fn top_processes_fresh(limit: usize) -> Vec<ProcessRamInfo> {
    top_processes(limit)
}

/// Zero-polling macOS `kqueue` directory watcher (`EVFILT_VNODE`) using pure `libSystem.B.dylib`.
#[cfg(target_os = "macos")]
#[repr(C)]
#[derive(Clone, Copy)]
struct MacKevent {
    ident: usize,
    filter: i16,
    flags: u16,
    fflags: u32,
    data: isize,
    udata: *mut std::ffi::c_void,
}

#[cfg(target_os = "macos")]
#[repr(C)]
struct MacTimespec {
    tv_sec: isize,
    tv_nsec: isize,
}

#[cfg(target_os = "macos")]
extern "C" {
    fn open(path: *const i8, oflag: i32, ...) -> i32;
    fn close(fd: i32) -> i32;
    fn kqueue() -> i32;
    fn kevent(
        kq: i32,
        changelist: *const MacKevent,
        nchanges: i32,
        eventlist: *mut MacKevent,
        nevents: i32,
        timeout: *const MacTimespec,
    ) -> i32;
}

#[cfg(target_os = "macos")]
pub struct DirWatcher {
    kq: i32,
    dir_fd: i32,
}

#[cfg(target_os = "macos")]
impl DirWatcher {
    pub fn new(dir: &Path) -> Option<Self> {
        use std::ffi::CString;
        use std::os::unix::ffi::OsStrExt;

        const O_EVTONLY: i32 = 0x8000;
        const O_CLOEXEC: i32 = 0x0100_0000;
        const EVFILT_VNODE: i16 = -4;
        const EV_ADD: u16 = 0x0001;
        const EV_ENABLE: u16 = 0x0004;
        const EV_CLEAR: u16 = 0x0020;
        const NOTE_DELETE: u32 = 0x0001;
        const NOTE_WRITE: u32 = 0x0002;
        const NOTE_EXTEND: u32 = 0x0004;
        const NOTE_ATTRIB: u32 = 0x0008;
        const NOTE_RENAME: u32 = 0x0020;

        let c_path = CString::new(dir.as_os_str().as_bytes()).ok()?;
        let dir_fd = unsafe { open(c_path.as_ptr(), O_EVTONLY | O_CLOEXEC) };
        if dir_fd < 0 {
            return None;
        }
        let kq = unsafe { kqueue() };
        if kq < 0 {
            unsafe { close(dir_fd) };
            return None;
        }
        let change = MacKevent {
            ident: dir_fd as usize,
            filter: EVFILT_VNODE,
            flags: EV_ADD | EV_ENABLE | EV_CLEAR,
            fflags: NOTE_DELETE | NOTE_WRITE | NOTE_EXTEND | NOTE_ATTRIB | NOTE_RENAME,
            data: 0,
            udata: std::ptr::null_mut(),
        };
        let reg = unsafe { kevent(kq, &change, 1, std::ptr::null_mut(), 0, std::ptr::null()) };
        if reg < 0 {
            unsafe {
                close(kq);
                close(dir_fd);
            }
            return None;
        }
        Some(Self { kq, dir_fd })
    }

    pub fn wait_changed(&self, timeout: std::time::Duration) -> bool {
        let ts = MacTimespec {
            tv_sec: timeout.as_secs() as isize,
            tv_nsec: timeout.subsec_nanos() as isize,
        };
        let mut ev = MacKevent {
            ident: 0,
            filter: 0,
            flags: 0,
            fflags: 0,
            data: 0,
            udata: std::ptr::null_mut(),
        };
        let n = unsafe { kevent(self.kq, std::ptr::null(), 0, &mut ev, 1, &ts) };
        n > 0
    }

    pub fn poll_changed(&self) -> bool {
        self.wait_changed(std::time::Duration::ZERO)
    }
}

/// Watches multiple directories on a single macOS `kqueue` fd (zero idle `stat()` calls).
#[cfg(target_os = "macos")]
pub struct MultiDirWatcher {
    kq: i32,
    dir_fds: Vec<i32>,
}

#[cfg(target_os = "macos")]
impl MultiDirWatcher {
    pub fn new(dirs: &[&Path]) -> Option<Self> {
        use std::ffi::CString;
        use std::os::unix::ffi::OsStrExt;

        const O_EVTONLY: i32 = 0x8000;
        const O_CLOEXEC: i32 = 0x0100_0000;
        const EVFILT_VNODE: i16 = -4;
        const EV_ADD: u16 = 0x0001;
        const EV_ENABLE: u16 = 0x0004;
        const EV_CLEAR: u16 = 0x0020;
        const NOTE_DELETE: u32 = 0x0001;
        const NOTE_WRITE: u32 = 0x0002;
        const NOTE_EXTEND: u32 = 0x0004;
        const NOTE_ATTRIB: u32 = 0x0008;
        const NOTE_RENAME: u32 = 0x0020;

        let kq = unsafe { kqueue() };
        if kq < 0 {
            return None;
        }
        let mut dir_fds = Vec::with_capacity(dirs.len());
        for dir in dirs {
            let Ok(c_path) = CString::new(dir.as_os_str().as_bytes()) else { continue };
            let fd = unsafe { open(c_path.as_ptr(), O_EVTONLY | O_CLOEXEC) };
            if fd < 0 {
                continue;
            }
            let change = MacKevent {
                ident: fd as usize,
                filter: EVFILT_VNODE,
                flags: EV_ADD | EV_ENABLE | EV_CLEAR,
                fflags: NOTE_DELETE | NOTE_WRITE | NOTE_EXTEND | NOTE_ATTRIB | NOTE_RENAME,
                data: 0,
                udata: std::ptr::null_mut(),
            };
            let reg = unsafe { kevent(kq, &change, 1, std::ptr::null_mut(), 0, std::ptr::null()) };
            if reg >= 0 {
                dir_fds.push(fd);
            } else {
                unsafe { close(fd) };
            }
        }
        if dir_fds.is_empty() {
            unsafe { close(kq) };
            return None;
        }
        Some(Self { kq, dir_fds })
    }

    pub fn poll_changed(&self) -> bool {
        let ts = MacTimespec { tv_sec: 0, tv_nsec: 0 };
        let mut evs = [MacKevent {
            ident: 0,
            filter: 0,
            flags: 0,
            fflags: 0,
            data: 0,
            udata: std::ptr::null_mut(),
        }; 8];
        let n = unsafe { kevent(self.kq, std::ptr::null(), 0, evs.as_mut_ptr(), 8, &ts) };
        n > 0
    }
}

#[cfg(target_os = "macos")]
impl Drop for MultiDirWatcher {
    fn drop(&mut self) {
        unsafe {
            close(self.kq);
            for &fd in &self.dir_fds {
                close(fd);
            }
        }
    }
}

#[cfg(target_os = "macos")]
impl Drop for DirWatcher {
    fn drop(&mut self) {
        unsafe {
            close(self.kq);
            close(self.dir_fd);
        }
    }
}

#[cfg(not(target_os = "macos"))]
pub struct DirWatcher;

#[cfg(not(target_os = "macos"))]
impl DirWatcher {
    pub fn new(_dir: &Path) -> Option<Self> {
        None
    }

    pub fn wait_changed(&self, timeout: std::time::Duration) -> bool {
        std::thread::sleep(timeout);
        false
    }

    pub fn poll_changed(&self) -> bool {
        false
    }
}

#[cfg(not(target_os = "macos"))]
pub struct MultiDirWatcher;

#[cfg(not(target_os = "macos"))]
impl MultiDirWatcher {
    pub fn new(_dirs: &[&Path]) -> Option<Self> {
        None
    }

    pub fn poll_changed(&self) -> bool {
        false
    }
}

pub fn spawn_detached(exe: &Path, args: &[&str], workdir: &Path) -> Result<u32> {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;
        const DETACHED_PROCESS: u32 = 0x0000_0008;
        const CREATE_NEW_PROCESS_GROUP: u32 = 0x0000_0200;
        const CREATE_BREAKAWAY_FROM_JOB: u32 = 0x0100_0000;

        let make_cmd = |flags: u32| {
            let mut cmd = Command::new(exe);
            cmd.args(args)
                .current_dir(workdir)
                .stdin(Stdio::null())
                .stdout(Stdio::null())
                .stderr(Stdio::null())
                .creation_flags(flags);
            cmd
        };

        let base_flags = CREATE_NO_WINDOW | DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP;
        let child = match make_cmd(base_flags | CREATE_BREAKAWAY_FROM_JOB).spawn() {
            Ok(c) => c,
            Err(_) => make_cmd(base_flags).spawn()?,
        };
        Ok(child.id())
    }

    #[cfg(not(windows))]
    {
        let mut cmd = Command::new(exe);
        cmd.args(args)
            .current_dir(workdir)
            .stdin(Stdio::null())
            .stdout(Stdio::null())
            .stderr(Stdio::null());
        let child = cmd.spawn()?;
        Ok(child.id())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn self_pid_and_memory_stats() {
        let pid = std::process::id();
        assert!(is_pid_alive(pid));
        assert!(!is_pid_alive(0));
        let mem = process_memory_stats(pid).expect("memory stats for current process");
        assert!(mem.working_set_kb > 0);
        #[cfg(target_os = "macos")]
        {
            let t = system_telemetry();
            assert!(t.mem_total_mb > 0);
            assert!(t.mem_used_mb > 0);
            assert!(t.mem_used_mb <= t.mem_total_mb);
        }
        trim_working_set();

        #[cfg(unix)]
        {
            let lock_path = std::env::temp_dir().join(format!("agy_theme_lock_test_{pid}.lock"));
            let f1 = std::fs::OpenOptions::new()
                .create(true)
                .read(true)
                .write(true)
                .open(&lock_path)
                .expect("open f1");
            assert!(try_lock_exclusive(&f1));
            let f2 = std::fs::OpenOptions::new()
                .read(true)
                .write(true)
                .open(&lock_path)
                .expect("open f2");
            assert!(!try_lock_exclusive(&f2));
            drop(f1);
            assert!(try_lock_exclusive(&f2));
            drop(f2);
            let _ = std::fs::remove_file(&lock_path);
        }

        #[cfg(target_os = "macos")]
        {
            let listener = std::net::TcpListener::bind("127.0.0.1:0").expect("bind ephemeral tcp");
            let bound_port = listener.local_addr().unwrap().port();
            let ports = list_local_listening_ports(bound_port);
            let found = ports.iter().find(|p| p.port == bound_port && p.pid == pid);
            assert!(
                found.is_some(),
                "libproc port radar should detect our listening socket on port {bound_port}, got {:?}",
                ports
            );
            assert_eq!(found.unwrap().service, "AGY Media");
            drop(listener);

            let procs = top_processes(5);
            assert!(!procs.is_empty(), "top_processes should list active macOS processes");
            assert!(procs.len() <= 5);
            for w in procs.windows(2) {
                assert!(w[0].ram_mb >= w[1].ram_mb, "top_processes should be sorted descending");
            }

            let watch_dir = std::env::temp_dir().join(format!("agy_kq_test_{pid}"));
            let _ = std::fs::create_dir_all(&watch_dir);
            let watcher = DirWatcher::new(&watch_dir).expect("kqueue DirWatcher should initialize");
            assert!(
                !watcher.wait_changed(std::time::Duration::from_millis(25)),
                "quiet dir should not trigger kqueue event"
            );
            let probe_file = watch_dir.join("probe.txt");
            std::fs::write(&probe_file, b"hello").unwrap();
            assert!(
                watcher.wait_changed(std::time::Duration::from_millis(200)),
                "file creation should trigger kqueue EVFILT_VNODE immediately"
            );
            let _ = std::fs::remove_file(&probe_file);
            let _ = std::fs::remove_dir_all(&watch_dir);

            let multi_a = std::env::temp_dir().join(format!("agy_kq_ma_{pid}"));
            let multi_b = std::env::temp_dir().join(format!("agy_kq_mb_{pid}"));
            let _ = std::fs::create_dir_all(&multi_a);
            let _ = std::fs::create_dir_all(&multi_b);
            let mwatch = MultiDirWatcher::new(&[multi_a.as_path(), multi_b.as_path()])
                .expect("kqueue MultiDirWatcher should initialize");
            assert!(!mwatch.poll_changed(), "quiet multi-dir watcher should return false");
            let probe_b = multi_b.join("ping.css");
            std::fs::write(&probe_b, b"body{}").unwrap();
            assert!(
                mwatch.poll_changed(),
                "file creation in second watched dir should trigger MultiDirWatcher"
            );
            assert!(!mwatch.poll_changed(), "events should drain cleanly after poll_changed");
            let _ = std::fs::remove_dir_all(&multi_a);
            let _ = std::fs::remove_dir_all(&multi_b);
        }
    }

    #[cfg(target_os = "macos")]
    #[test]
    fn test_system_telemetry_ttl_cache() {
        assert_eq!(std::mem::size_of::<VmStatistics64>(), 152);
        let a = system_telemetry();
        let b = system_telemetry();
        assert!(a.mem_total_mb > 0);
        assert_eq!(a.mem_used_mb, b.mem_used_mb);
        assert_eq!(a.mem_cached_mb, b.mem_cached_mb);
        assert_eq!(a.mem_free_mb, b.mem_free_mb);
        assert_eq!(a.daemon_ram_kb, b.daemon_ram_kb);
        assert_eq!(a.agy_ram_mb, b.agy_ram_mb);
        assert_eq!(a.agy_proc_count, b.agy_proc_count);

        let f = system_telemetry_fresh();
        assert!(f.mem_total_mb > 0);
        assert!(f.mem_used_mb <= f.mem_total_mb);
        assert!(f.mem_used_mb + f.mem_cached_mb + f.mem_free_mb > 0);
        let procs = top_processes_fresh(6);
        assert!(!procs.is_empty());
    }
}
