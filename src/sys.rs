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
    pub battery_pct: Option<u8>,
    pub charging: bool,
    pub low_power: bool,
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
pub fn process_memory_stats(pid: u32) -> Option<MemoryStats> {
    let out = Command::new("ps")
        .args(["-o", "rss=", "-p", &pid.to_string()])
        .output()
        .ok()?;
    let kb: u64 = String::from_utf8_lossy(&out.stdout).trim().parse().ok()?;
    Some(MemoryStats {
        working_set_kb: kb,
        private_kb: None,
    })
}

/// Ask Windows to reclaim idle working-set pages immediately after transient payload injection.
#[cfg(windows)]
pub fn trim_working_set() {
    use windows_sys::Win32::System::Threading::{GetCurrentProcess, SetProcessWorkingSetSize};
    unsafe {
        let _ = SetProcessWorkingSetSize(GetCurrentProcess(), usize::MAX, usize::MAX);
    }
}

#[cfg(not(windows))]
pub fn trim_working_set() {}

#[cfg(target_os = "macos")]
pub fn is_low_power_mode() -> bool {
    use std::sync::Mutex;
    use std::time::{Duration, Instant};

    static CACHE: OnceLock<Mutex<Option<(Instant, bool)>>> = OnceLock::new();
    let lock = CACHE.get_or_init(|| Mutex::new(None));
    if let Ok(guard) = lock.lock() {
        if let Some((at, val)) = *guard {
            if at.elapsed() < Duration::from_secs(10) {
                return val;
            }
        }
    }
    let val = Command::new("/usr/bin/pmset")
        .arg("-g")
        .output()
        .ok()
        .map(|out| {
            let text = String::from_utf8_lossy(&out.stdout);
            text.lines().any(|line| {
                let mut parts = line.split_whitespace();
                parts.next() == Some("lowpowermode") && parts.next() == Some("1")
            })
        })
        .unwrap_or(false);
    if let Ok(mut guard) = lock.lock() {
        *guard = Some((Instant::now(), val));
    }
    val
}

#[cfg(not(target_os = "macos"))]
pub fn is_low_power_mode() -> bool {
    false
}

#[cfg(target_os = "macos")]
fn cached_battery_info() -> (Option<u8>, bool) {
    use std::sync::Mutex;
    use std::time::{Duration, Instant};

    static BATT_CACHE: OnceLock<Mutex<Option<(Instant, Option<u8>, bool)>>> = OnceLock::new();
    let lock = BATT_CACHE.get_or_init(|| Mutex::new(None));
    if let Ok(guard) = lock.lock() {
        if let Some((at, pct, chg)) = *guard {
            if at.elapsed() < Duration::from_secs(20) {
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
                    } else if low.contains("charging") || low.contains("charged") || low.contains("finishing charge") {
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
pub fn system_telemetry() -> SystemTelemetry {
    use std::sync::Mutex;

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
    let mut vm_raw = [0u32; HOST_VM_INFO64_COUNT as usize];
    let mut vm_cnt = HOST_VM_INFO64_COUNT;
    let mem_used_mb = if unsafe { host_statistics64(host, HOST_VM_INFO64, vm_raw.as_mut_ptr(), &mut vm_cnt) } == 0 {
        let wired = vm_raw[3] as u64;
        let purgeable = vm_raw[22] as u64;
        let compressor = vm_raw[32] as u64;
        let internal = vm_raw[35] as u64;
        let used_pages = internal.saturating_sub(purgeable) + wired + compressor;
        (used_pages * (page_size as u64)) / (1024 * 1024)
    } else {
        0
    };

    let (battery_pct, charging) = cached_battery_info();
    let low_power = is_low_power_mode();

    SystemTelemetry {
        cpu_pct,
        mem_used_mb,
        mem_total_mb,
        battery_pct,
        charging,
        low_power,
    }
}

#[cfg(not(target_os = "macos"))]
pub fn system_telemetry() -> SystemTelemetry {
    SystemTelemetry {
        cpu_pct: None,
        mem_used_mb: 0,
        mem_total_mb: 0,
        battery_pct: None,
        charging: false,
        low_power: is_low_power_mode(),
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
    }
}
