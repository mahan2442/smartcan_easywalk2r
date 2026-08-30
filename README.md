# Smart Cane Pro Web App

پنل وب موبایلی برای اتصال مستقیم به ESP32-CAM با Web Bluetooth.

## پروتکل
- Service UUID: `0000ffe0-0000-1000-8000-00805f9b34fb`
- Characteristic UUID: `0000ffe1-0000-1000-8000-00805f9b34fb`

دستورات:
- `DIST:150`
- `SOUND:700`
- `VIBE:1000`
- `HORN:8`
- `PHONE:+989123456789`

## GitHub Pages
1. این پوشه را در یک repository روی GitHub قرار بده.
2. از Settings → Pages، Source را روی `Deploy from a branch` بگذار.
3. Branch را `main` و folder را `/ (root)` انتخاب کن.
4. سایت را با HTTPS باز کن.
5. روی Chrome/Chromium اندروید از «اتصال به عصا» استفاده کن.

نکته: Web Bluetooth به پشتیبانی مرورگر نیاز دارد و در همه مرورگرها فعال نیست.
