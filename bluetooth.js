const BLE_SERVICE_UUID = "0000ffe0-0000-1000-8000-00805f9b34fb";
const BLE_CHARACTERISTIC_UUID = "0000ffe1-0000-1000-8000-00805f9b34fb";

let bleDevice = null;
let bleCharacteristic = null;

const BLE = {
  supported() {
    return !!navigator.bluetooth;
  },

  async connect() {
    if (!this.supported()) throw new Error("Web Bluetooth در این مرورگر پشتیبانی نمی‌شود.");
    bleDevice = await navigator.bluetooth.requestDevice({
      filters: [{ services: [BLE_SERVICE_UUID] }]
    });

    bleDevice.addEventListener("gattserverdisconnected", this.onDisconnected);
    const server = await bleDevice.gatt.connect();
    const service = await server.getPrimaryService(BLE_SERVICE_UUID);
    bleCharacteristic = await service.getCharacteristic(BLE_CHARACTERISTIC_UUID);

    if (bleCharacteristic.properties.notify) {
      try {
        await bleCharacteristic.startNotifications();
        bleCharacteristic.addEventListener("characteristicvaluechanged", this.onNotification);
      } catch (_) {}
    }

    return bleDevice;
  },

  async send(command) {
    if (!bleCharacteristic) throw new Error("ابتدا به ESP32-CAM متصل شوید.");
    const normalized = String(command).trim();
    const data = new TextEncoder().encode(normalized);
    if (bleCharacteristic.properties.writeWithoutResponse && !bleCharacteristic.properties.write) {
      await bleCharacteristic.writeValueWithoutResponse(data);
    } else {
      await bleCharacteristic.writeValue(data);
    }
  },

  disconnect() {
    if (bleDevice?.gatt?.connected) bleDevice.gatt.disconnect();
  },

  onDisconnected() {
    window.dispatchEvent(new CustomEvent("ble-disconnected"));
  },

  onNotification(event) {
    const text = new TextDecoder().decode(event.target.value);
    window.dispatchEvent(new CustomEvent("ble-notification", {detail: text}));
  },

  isConnected() {
    return !!(bleDevice?.gatt?.connected && bleCharacteristic);
  }
};
