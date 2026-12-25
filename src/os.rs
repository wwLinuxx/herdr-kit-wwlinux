//! What differs between Unix and native Windows, in one place. The window always gets paths with forward slashes.
use serde_json::Value;
use std::path::{Path, PathBuf};

/// A path as the window and the lists keep it: on Windows forward slashes, a capital drive and no `\\?\`.
pub fn norm(path: &str) -> String {
    if !cfg!(windows) { return path.into() }
    slashed(path)
}
fn slashed(path: &str) -> String {
    let p = path.replace('\\', "/");
    let p = match p.strip_prefix("//?/UNC/") { Some(rest) => format!("//{rest}"), None => p.strip_prefix("//?/").map(str::to_owned).unwrap_or(p) };
    let b = p.as_bytes();
    if b.len() >= 2 && b[0].is_ascii_lowercase() && b[1] == b':' { return format!("{}{}", b[0].to_ascii_uppercase() as char, &p[1..]) }
    p
}

/// A whole path: from "/", or on Windows from a drive too.
pub fn is_abs(path: &str) -> bool { path.starts_with('/') || cfg!(windows) && Path::new(path).is_absolute() }

/// `std::fs::canonicalize` without the `\\?\` of Windows, which git and most programs don't take.
pub fn canonical(path: impl AsRef<Path>) -> std::io::Result<PathBuf> {
    let p = std::fs::canonicalize(path)?;
    Ok(if cfg!(windows) { norm(&p.to_string_lossy()).into() } else { p })
}

/// The keys of the messages that hold paths.
const KEYS: [&str; 13] = ["path", "paths", "dir", "dirs", "cwd", "root", "top", "project", "folder", "files", "added", "hidden", "what"];
/// Every path of a message, whoever made it, the way the window compares them. Text is left alone.
pub fn tidy(v: &mut Value) {
    match v {
        Value::Object(o) => for (k, v) in o.iter_mut() {
            if KEYS.contains(&k.as_str()) {
                match v {
                    Value::String(s) => { *s = norm(s); continue }
                    Value::Array(l) => for x in l.iter_mut() { if let Value::String(s) = x { *s = norm(s) } },
                    _ => {}
                }
            }
            tidy(v);
        },
        Value::Array(l) => l.iter_mut().for_each(tidy),
        _ => {}
    }
}

/// Is `p` a program that can be started?
#[cfg(unix)]
pub fn runnable(p: &Path) -> Option<PathBuf> {
    use std::os::unix::fs::PermissionsExt;
    p.metadata().is_ok_and(|m| m.is_file() && m.permissions().mode() & 0o111 != 0).then(|| p.into())
}
/// Windows names its programs by their ends: `claude` is `claude.exe`, what npm installs is `codex.cmd`.
#[cfg(windows)]
pub fn runnable(p: &Path) -> Option<PathBuf> {
    if p.extension().is_some_and(|e| ["exe", "cmd", "bat"].iter().any(|x| e.eq_ignore_ascii_case(x))) { return p.is_file().then(|| p.into()) }
    ["exe", "cmd", "bat"].iter().map(|e| { let mut s = p.as_os_str().to_owned(); s.push("."); s.push(e); PathBuf::from(s) }).find(|p| p.is_file())
}

/// What to start for a program's name: the first on PATH, else in the person's `~/.local/bin`, else the name itself.
pub fn program(name: &str) -> PathBuf {
    if !cfg!(windows) { return name.into() }
    let path = std::env::var_os("PATH").unwrap_or_default();
    std::env::split_paths(&path).chain([crate::home().join(".local/bin")]).find_map(|d| runnable(&d.join(name))).unwrap_or_else(|| name.into())
}

/// Is there a process by this number?
#[cfg(unix)]
pub fn alive(pid: u32) -> bool { unsafe { libc::kill(pid as i32, 0) == 0 } }
#[cfg(windows)]
pub fn alive(pid: u32) -> bool {
    use windows_sys::Win32::{Foundation::{CloseHandle, WAIT_TIMEOUT}, System::Threading::{OpenProcess, PROCESS_SYNCHRONIZE, WaitForSingleObject}};
    unsafe {
        let h = OpenProcess(PROCESS_SYNCHRONIZE, 0, pid);
        if h.is_null() { return false }
        let running = WaitForSingleObject(h, 0) == WAIT_TIMEOUT;
        CloseHandle(h);
        running
    }
}

/// Holds an agent with all it starts. The system ends them too when the daemon goes, however it goes: the handle closes with it.
#[cfg(windows)]
pub struct Job(windows_sys::Win32::Foundation::HANDLE);
#[cfg(windows)]
unsafe impl Send for Job {}
#[cfg(windows)]
impl Job {
    pub fn of(pid: u32) -> std::io::Result<Self> {
        use windows_sys::Win32::{Foundation::CloseHandle, System::{JobObjects::*, Threading::{OpenProcess, PROCESS_SET_QUOTA, PROCESS_TERMINATE}}};
        unsafe {
            let job = Self(CreateJobObjectW(std::ptr::null(), std::ptr::null()));
            if job.0.is_null() { return Err(std::io::Error::last_os_error()) }
            let mut limits: JOBOBJECT_EXTENDED_LIMIT_INFORMATION = std::mem::zeroed();
            limits.BasicLimitInformation.LimitFlags = JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE;
            if SetInformationJobObject(job.0, JobObjectExtendedLimitInformation, (&raw const limits).cast(), size_of_val(&limits) as u32) == 0 { return Err(std::io::Error::last_os_error()) }
            let p = OpenProcess(PROCESS_SET_QUOTA | PROCESS_TERMINATE, 0, pid);
            if p.is_null() { return Err(std::io::Error::last_os_error()) }
            let ok = AssignProcessToJobObject(job.0, p);
            let e = std::io::Error::last_os_error();
            CloseHandle(p);
            if ok == 0 { return Err(e) }
            Ok(job)
        }
    }
}
#[cfg(windows)]
impl Drop for Job {
    fn drop(&mut self) {
        use windows_sys::Win32::{Foundation::CloseHandle, System::JobObjects::TerminateJobObject};
        if !self.0.is_null() { unsafe { TerminateJobObject(self.0, 1); CloseHandle(self.0); } }
    }
}

/// Starts the daemon on its own: a console nobody sees, which all it starts inherits, so nothing flashes; and none of the caller's pipes, or whoever waits for the caller's output would wait for the daemon too.
#[cfg(windows)]
pub fn spawn_apart(cmd: &mut std::process::Command) -> std::io::Result<()> {
    use std::os::windows::process::CommandExt;
    use windows_sys::Win32::{Foundation::{HANDLE_FLAG_INHERIT, SetHandleInformation}, System::{Console::{GetStdHandle, STD_ERROR_HANDLE, STD_INPUT_HANDLE, STD_OUTPUT_HANDLE}, Threading::{CREATE_BREAKAWAY_FROM_JOB, CREATE_NEW_PROCESS_GROUP, CREATE_NO_WINDOW}}};
    for n in [STD_INPUT_HANDLE, STD_OUTPUT_HANDLE, STD_ERROR_HANDLE] {
        unsafe { SetHandleInformation(GetStdHandle(n), HANDLE_FLAG_INHERIT, 0) };
    }
    let flags = CREATE_NO_WINDOW | CREATE_NEW_PROCESS_GROUP;
    // Out of the caller's job, so that closing it doesn't end the agents; a job that forbids that keeps it.
    cmd.creation_flags(flags | CREATE_BREAKAWAY_FROM_JOB).spawn().or_else(|_| cmd.creation_flags(flags).spawn())?;
    Ok(())
}
#[cfg(unix)]
pub fn spawn_apart(cmd: &mut std::process::Command) -> std::io::Result<()> {
    use std::os::unix::process::CommandExt;
    // Its own session: closing Herdr must not end agents that are still working.
    unsafe {
        cmd.pre_exec(|| {
            libc::setsid();
            Ok(())
        });
    }
    cmd.spawn()?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn a_path_of_windows_is_written_one_way() {
        for (from, to) in [(r"c:\Users\Анна\a b", "C:/Users/Анна/a b"), (r"\\?\C:\x\y", "C:/x/y"), (r"\\?\UNC\host\share\a", "//host/share/a"), ("C:/x", "C:/x"), ("src/a.rs", "src/a.rs"), ("", "")] {
            assert_eq!(slashed(from), to, "{from}");
        }
    }
    #[cfg(windows)]
    #[test]
    fn only_paths_of_a_message_change() {
        use serde_json::json;
        let mut v = json!({"cwd": r"C:\a", "text": r"C:\a", "items": [{"path": r"d:\b"}], "added": [r"C:\c"]});
        tidy(&mut v);
        assert_eq!(v, json!({"cwd": "C:/a", "text": r"C:\a", "items": [{"path": "D:/b"}], "added": ["C:/c"]}));
        assert!(is_abs("C:/a") && is_abs(r"C:\a") && !is_abs("a/b") && !is_abs("C:a"));
        let d = tempfile::tempdir().unwrap();
        let c = canonical(d.path()).unwrap();
        assert!(!c.to_string_lossy().contains('\\') && c.is_dir());
        std::fs::write(d.path().join("x.cmd"), "").unwrap();
        assert_eq!(runnable(&d.path().join("x")), Some(d.path().join("x.cmd")));
        assert_eq!(runnable(&d.path().join("y")), None);
    }
    #[cfg(windows)]
    #[test]
    fn a_job_ends_a_process_with_its_children() {
        use std::{io::{BufRead, BufReader}, process::{Command, Stdio}, time::Duration};
        // Waits for a line first, so that its child is born inside the job.
        let mut c = Command::new("powershell.exe").args(["-NoProfile", "-Command", "$null = [Console]::In.ReadLine(); $p = Start-Process ping -ArgumentList '-n','60','127.0.0.1' -PassThru -NoNewWindow -RedirectStandardOutput NUL.txt; [Console]::Out.WriteLine($p.Id); Start-Sleep 60"])
            .current_dir(std::env::temp_dir()).stdin(Stdio::piped()).stdout(Stdio::piped()).spawn().unwrap();
        let job = Job::of(c.id()).unwrap();
        use std::io::Write;
        c.stdin.as_mut().unwrap().write_all(b"go\n").unwrap();
        let mut line = String::new();
        BufReader::new(c.stdout.take().unwrap()).read_line(&mut line).unwrap();
        let kid: u32 = line.trim().parse().unwrap();
        assert!(alive(c.id()) && alive(kid));
        drop(job);
        c.wait().unwrap();
        for _ in 0..100 { if !alive(kid) { break } std::thread::sleep(Duration::from_millis(50)); }
        assert!(!alive(kid) && !alive(c.id()));
    }
}
