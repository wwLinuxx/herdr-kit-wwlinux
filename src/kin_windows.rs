//! What runs because of an agent, on Windows: each is in a job of its own, which its children can't leave. Nothing has to be looked at or
//! written down: the system ends a job when the daemon that holds it goes, so a crashed one leaves nobody behind.
use crate::os::Job;
use std::{collections::HashMap, sync::{LazyLock, Mutex}};

static JOBS: LazyLock<Mutex<HashMap<u32, Job>>> = LazyLock::new(Default::default);

pub fn begun(pid: i32) {
    match Job::of(pid as u32) {
        Ok(j) => { JOBS.lock().unwrap().insert(pid as u32, j); }
        Err(e) => eprintln!("job of {pid}: {e}"),
    }
}
/// Ends the agent, or what it left.
pub fn over(pid: i32) { JOBS.lock().unwrap().remove(&(pid as u32)); }
pub async fn watch() {}
pub fn orphans() {}
