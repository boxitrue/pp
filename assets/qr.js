// qr.js

// Requires: QRCode.js (https://github.com/davidshimjs/qrcodejs)
// You can include it via CDN in index.html:
// <script src="https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js"></script>

export function generateQR(containerId, payload) {
  const container = document.getElementById(containerId);
  container.innerHTML = ""; // Clear previous QR
  new QRCode(container, {
    text: payload,
    width: 180,
    height: 180,
    colorDark: "#000000",
    colorLight: "#ffffff",
    correctLevel: QRCode.CorrectLevel.H,
  });
}

// Optional: QR scanning via camera (requires additional library like html5-qrcode)
// You can use https://github.com/mebjas/html5-qrcode for scanning
