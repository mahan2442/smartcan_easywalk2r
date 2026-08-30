const $ = (id) => document.getElementById(id);
const logEl = $("log");
let toastTimer;

function log(message) {
  const time = new Date().toLocaleTimeString("fa-IR");
  logEl.textContent += `[${time}] ${message}\n`;
  logEl.scrollTop = logEl.scrollHeight;
}

function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

function setStatus(online, name = "ESP32-CAM") {
  $("statusCard").classList.toggle("online", online);
  $("statusCard").classList.toggle("offline", !online);
  $("connectionText").textContent = online ? "متصل" : "متصل نیست";
  $("deviceText").textContent = online ? name : "ESP32-CAM پیدا نشده";
  $("connectBtn").textContent = online ? "قطع اتصال" : "اتصال به عصا";
}

function updateValues() {
  $("distValue").textContent = `${$("dist").value} cm`;
  $("soundValue").textContent = $("sound").value;
  $("vibeValue").textContent = `${$("vibe").value} ms`;
  $("hornValue").textContent = $("horn").value;
}

async function sendCommand(command) {
  try {
    await BLE.send(command);
    log(`ارسال → ${command}`);
    toast(`ارسال شد: ${command}`);
  } catch (err) {
    log(`خطا → ${err.message}`);
    toast(err.message);
  }
}

$("connectBtn").addEventListener("click", async () => {
  if (BLE.isConnected()) {
    BLE.disconnect();
    return;
  }
  try {
    $("connectBtn").disabled = true;
    log("درخواست اتصال BLE...");
    const device = await BLE.connect();
    setStatus(true, device.name || "Smart Cane Pro");
    $("bleSupport").textContent = "BLE متصل";
    log(`متصل شد → ${device.name || "Smart Cane Pro"}`);
    toast("اتصال با موفقیت انجام شد");
  } catch (err) {
    log(`اتصال ناموفق → ${err.message}`);
    toast(err.message);
  } finally {
    $("connectBtn").disabled = false;
  }
});

document.querySelectorAll("input[type=range]").forEach((el) => {
  el.addEventListener("input", updateValues);
});

document.querySelectorAll(".send-setting").forEach((button) => {
  button.addEventListener("click", () => {
    const key = button.dataset.key;
    const input = $(button.dataset.input);
    const value = input.value.trim();
    if (!value) return;
    sendCommand(`${key}:${value}`);
  });
});

document.querySelectorAll(".quick").forEach((button) => {
  button.addEventListener("click", () => sendCommand(button.dataset.command));
});

$("clearLog").addEventListener("click", () => logEl.textContent = "");

window.addEventListener("ble-disconnected", () => {
  setStatus(false);
  $("bleSupport").textContent = "BLE قطع شد";
  log("اتصال BLE قطع شد");
  toast("اتصال قطع شد");
});

window.addEventListener("ble-notification", (e) => {
  log(`دریافت ← ${e.detail}`);
});

if (BLE.supported()) {
  $("bleSupport").textContent = "Web Bluetooth آماده";
  log("Web Bluetooth در مرورگر پشتیبانی می‌شود.");
} else {
  $("bleSupport").textContent = "نیازمند Chrome/Chromium";
  log("این مرورگر Web Bluetooth را پشتیبانی نمی‌کند.");
}

updateValues();
