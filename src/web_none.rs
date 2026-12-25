//! Live pages need a browser over two pipes, made for Unix only: on Windows they say so.
use crate::hub::Hub;
use anyhow::{Result, bail};
use serde_json::{Value, json};
use std::{path::{Path, PathBuf}, sync::Arc};

#[derive(Clone, Copy, PartialEq, Debug)]
pub struct Look { pub w: u32, pub h: u32, pub dark: bool, pub scale: f64 }
pub struct Web;
const NONE: &str = "Live pages and videos aren't available on Windows yet";
impl Web {
    pub fn new(_: Arc<Hub>, _: PathBuf) -> Arc<Self> { Arc::new(Self) }
    pub async fn open(&self, _: &str, _: &str, _: Look, _: &Path, _: bool) -> Result<Value> { bail!(NONE) }
    pub async fn act(&self, _: &str, _: &str, _: &Value) -> Result<Value> { bail!(NONE) }
    pub async fn size(&self, _: &str, _: Look) {}
    pub async fn input(&self, _: &str, _: &[Value]) {}
    pub async fn close(&self, _: &str) {}
    pub async fn tidy(&self) {}
    pub async fn rest(self: Arc<Self>) {}
    pub async fn shutdown(&self) {}
    pub fn snapshot(&self, _: &str) -> Value { json!(null) }
}
pub fn player(_: &Path, _: &Path) -> Result<PathBuf> { bail!(NONE) }
