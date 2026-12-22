use super::*;
use serde_json::{json, Value};
use std::time::Instant;
pub fn read(p: impl AsRef<Path>) -> String {
    fs::read_to_string(p).unwrap_or_default().trim().to_string()
}
pub fn dirs(p: impl AsRef<Path>) -> Vec<PathBuf> {
    fs::read_dir(p)
        .into_iter()
        .flatten()
        .flatten()
        .map(|e| e.path())
        .collect()
}
fn num(p: impl AsRef<Path>) -> Option<f64> {
    read(p)
        .parse::<f64>()
        .ok()
        .filter(|n| n.is_finite() && *n >= 0.)
}
pub fn battery() -> Option<PathBuf> {
    {
        let mut devices = dirs("/sys/class/power_supply");
        devices.sort();
        devices
    }
    .into_iter()
    .find(|p| read(p.join("type")) == "Battery" && read(p.join("scope")) != "Device")
}
pub fn threshold_device() -> Option<String> {
    let p = battery()?;
    let id = p.file_name()?.to_str()?;
    (matches!(id, "BAT0" | "BAT1") && p.join("charge_control_end_threshold").is_file())
        .then(|| id.to_owned())
}
fn mem(text: &str, key: &str) -> Option<f64> {
    text.lines()
        .find_map(|l| l.strip_prefix(key))?
        .split_whitespace()
        .next()?
        .parse::<f64>()
        .ok()
        .map(|n| n / 1048576.)
}
fn cpu(line: &str) -> Option<(u64, u64)> {
    let v = line
        .split_whitespace()
        .skip(1)
        .take(8)
        .map(str::parse)
        .collect::<std::result::Result<Vec<u64>, _>>()
        .ok()?;
    Some((v.iter().sum(), v.get(3)? + v.get(4)?))
}
fn net() -> Option<(u64, u64)> {
    let mut total = None;
    for line in read("/proc/net/dev").lines() {
        if let Some((iface, rest)) = line.split_once(':') {
            if iface.trim() == "lo" {
                continue;
            }
            let a: Vec<_> = rest.split_whitespace().collect();
            let (rx, tx) = total.get_or_insert((0u64, 0u64));
            *rx += a.first()?.parse::<u64>().ok()?;
            *tx += a.get(8)?.parse::<u64>().ok()?;
        }
    }
    total
}
fn temp(names: &[&str]) -> Option<f64> {
    dirs("/sys/class/hwmon")
        .iter()
        .filter(|d| names.contains(&read(d.join("name")).as_str()))
        .flat_map(dirs)
        .filter(|p| {
            p.file_name().is_some_and(|x| {
                x.to_string_lossy().starts_with("temp") && x.to_string_lossy().ends_with("_input")
            })
        })
        .filter_map(num)
        .map(|t| t / 1000.)
        .filter(|v| *v < 160.)
        .reduce(f64::max)
}
#[derive(Default)]
pub struct Monitor {
    last: Option<Instant>,
    ticks: Option<(u64, u64)>,
    bytes: Option<(u64, u64)>,
    slow: Option<(Instant, Option<f64>, Option<f64>, String)>,
    logged: u64,
}
impl Monitor {
    pub fn invalidate_profile(&mut self) {
        self.slow = None;
    }
    pub fn sample(&mut self) -> Result<Value> {
        let now = Instant::now();
        let elapsed = self
            .last
            .replace(now)
            .map(|t| now.duration_since(t).as_secs_f64());
        let ticks = cpu(read("/proc/stat")
            .lines()
            .next()
            .ok_or("Linux /proc is unavailable")?);
        let util = ticks.zip(self.ticks).and_then(|((t, i), (t0, i0))| {
            let dt = t.checked_sub(t0)?;
            let idle = i.checked_sub(i0)?;
            (dt > 0 && idle <= dt).then(|| 100. * (dt - idle) as f64 / dt as f64)
        });
        self.ticks = ticks;
        let bytes = net();
        let rate = bytes
            .zip(self.bytes)
            .zip(elapsed)
            .filter(|(_, d)| *d > 0.01)
            .and_then(|(((r, t), (r0, t0)), d)| {
                Some((r.checked_sub(r0)? as f64 / d, t.checked_sub(t0)? as f64 / d))
            });
        self.bytes = bytes;
        let m = read("/proc/meminfo");
        let total = mem(&m, "MemTotal:");
        let swap = mem(&m, "SwapTotal:");
        if self
            .slow
            .as_ref()
            .is_none_or(|s| s.0.elapsed().as_secs() >= 60)
        {
            let df = run("df", &["-B1", "--output=size,used", "/"]).unwrap_or_default();
            let mut v = df
                .split_whitespace()
                .filter_map(|s| s.parse::<f64>().ok())
                .map(|n| n / 1073741824.);
            let profile = run("powerprofilesctl", &["get"]).unwrap_or_default();
            self.slow = Some((now, v.next(), v.next(), profile));
        }
        let (_, size, disk, profile) = self.slow.as_ref().unwrap();
        let battery = battery();
        let b = |key: &str| num(battery.as_ref()?.join(key));
        let status = battery
            .as_ref()
            .map(|d| read(d.join("status")))
            .unwrap_or_default();
        let power = b("power_now")
            .or_else(|| Some(b("current_now")? * b("voltage_now")? / 1e6))
            .map(|v| v / 1e6);
        let ratio = |x: &str, y: &str| Some(100. * b(x)? / b(y).filter(|n| *n > 0.)?);
        let hours = if status == "Discharging" {
            b("energy_now")
                .or_else(|| Some(b("charge_now")? * b("voltage_now")? / 1e6))
                .zip(power)
                .filter(|(_, p)| *p > 0.)
                .map(|(e, p)| e / 1e6 / p)
        } else {
            None
        };
        if epoch().saturating_sub(self.logged) >= 300 {
            if let Some(c) = b("capacity") {
                self.logged = epoch();
                let _ = history("Battery", &format!("{c}% • {status}"));
            }
        }
        let distro = read("/etc/os-release")
            .lines()
            .find_map(|l| l.strip_prefix("PRETTY_NAME="))
            .unwrap_or_default()
            .trim_matches('"')
            .to_owned();
        let gpu = dirs("/sys/class/drm")
            .iter()
            .filter(|d| !d.to_string_lossy().contains('-'))
            .find_map(|d| num(d.join("device/gpu_busy_percent")));
        Ok(
            json!({"cpu":util,"gpu":gpu,"cpuTemp":temp(&["coretemp","k10temp","zenpower","cpu_thermal"]),"gpuTemp":temp(&["amdgpu","i915","xe","nouveau"]),"ram":total.zip(mem(&m,"MemAvailable:")).map(|(a,b)|a-b),"mem":total,"swap":swap.zip(mem(&m,"SwapFree:")).map(|(a,b)|a-b),"swapTotal":swap,"disk":disk,"size":size,"profile":profile,"down":rate.map(|a|a.0),"up":rate.map(|a|a.1),"charge":b("capacity"),"capacity":ratio("energy_full","energy_full_design").or_else(||ratio("charge_full","charge_full_design")),"watts":power,"cycles":b("cycle_count"),"hours":hours,"limit":b("charge_control_end_threshold"),"status":status,"uptime":read("/proc/uptime").split_whitespace().next().and_then(|n|n.parse::<f64>().ok()),"host":read("/proc/sys/kernel/hostname"),"kernel":read("/proc/sys/kernel/osrelease"),"desktop":std::env::var("XDG_CURRENT_DESKTOP").unwrap_or_default(),"distro":distro,"model":read("/sys/devices/virtual/dmi/id/product_name")}),
        )
    }
}
#[test]
fn parses_counters() {
    assert_eq!(cpu("cpu 5 0 5 80 10 0 0 0 44"), Some((100, 90)));
    assert_eq!(cpu("cpu 1"), None);
    assert_eq!(mem("MemTotal: 1048576 kB", "MemTotal:"), Some(1.));
}
