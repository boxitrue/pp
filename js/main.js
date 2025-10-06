import {
  generateKeyPair,
  exportPublicKey,
  importPublicKey,
  encryptMessage,
  decryptMessage,
  getFingerprint,
} from "./crypto.js";

import {
  saveKeyPair,
  getKeyPair,
  savePeer,
  getPeer,
  saveMessage,
  getAllMessages,
} from "./storage.js";

import {
  renderPublicKey,
  renderFingerprint,
  renderPeerFingerprint,
  getPeerKeyInput,
  getMessageInput,
  getIncomingMessageInput,
  renderMessageCard,
  clearInputs,
} from "./ui.js";

import { generateQR } from "../assets/qr.js";

import {
  createPeerConnection,
  createOffer,
  receiveOffer,
  createAnswer,
  receiveAnswer,
} from "./webrtc.js";

let selfKeyPair = null;
let peerPublicKey = null;

createPeerConnection();

// 🔑 Key Generation
document.getElementById("generateKeys").addEventListener("click", async () => {
  selfKeyPair = await generateKeyPair();
  await saveKeyPair(selfKeyPair.publicKey, selfKeyPair.privateKey);

  const pubKeyBase64 = await exportPublicKey(selfKeyPair.publicKey);
  const fingerprint = await getFingerprint(selfKeyPair.publicKey);

  renderPublicKey(pubKeyBase64);
  renderFingerprint(fingerprint);
  generateQR("qrContainer", pubKeyBase64);
});

// 🤝 Peer Setup
document.getElementById("savePeerKey").addEventListener("click", async () => {
  const peerBase64 = getPeerKeyInput();
  peerPublicKey = await importPublicKey(peerBase64);
  const fingerprint = await getFingerprint(peerPublicKey);

  await savePeer("peer", peerBase64, fingerprint);
  renderPeerFingerprint(fingerprint);
});

// 📤 Send Message
document.getElementById("sendMessage").addEventListener("click", async () => {
  if (!peerPublicKey) {
    alert("No peer key set.");
    return;
  }

  const message = getMessageInput();
  const encrypted = await encryptMessage(message, peerPublicKey);

  await saveMessage(encrypted, "sent");
  renderMessageCard(encrypted, "sent");
  clearInputs();
});

// 📥 Decrypt Message
document.getElementById("decryptMessage").addEventListener("click", async () => {
  const stored = await getKeyPair();
  if (!stored?.privateKey) {
    alert("No private key found.");
    return;
  }

  const encrypted = getIncomingMessageInput();
  try {
    const decrypted = await decryptMessage(encrypted, stored.privateKey);
    await saveMessage(decrypted, "received");
    renderMessageCard(decrypted, "received");
    clearInputs();
  } catch (err) {
    alert("Decryption failed.");
  }
});

// 📷 QR Scan
document.getElementById("startScan").addEventListener("click", () => {
  const qrReader = new Html5Qrcode("qr-reader");

  qrReader.start(
    { facingMode: "environment" },
    {
      fps: 10,
      qrbox: 250,
    },
    async (decodedText) => {
      document.getElementById("peerKeyInput").value = decodedText;
      qrReader.stop();
      document.getElementById("qr-reader").innerHTML = "";
      alert("QR scanned and public key loaded.");
    },
    (errorMessage) => {
      // Ignore scan errors
    }
  );
});

// 🔄 Manual WebRTC Exchange
document.getElementById("createOffer").addEventListener("click", async () => {
  const offer = await createOffer();
  document.getElementById("offerOutput").value = JSON.stringify(offer);
});

document.getElementById("receiveOffer").addEventListener("click", async () => {
  const offerText = document.getElementById("offerInput").value.trim();
  const offer = JSON.parse(offerText);
  await receiveOffer(offer);
  alert("Offer received.");
});

document.getElementById("createAnswer").addEventListener("click", async () => {
  const answer = await createAnswer();
  document.getElementById("answerOutput").value = JSON.stringify(answer);
});

document.getElementById("receiveAnswer").addEventListener("click", async () => {
  const answerText = document.getElementById("answerInput").value.trim();
  const answer = JSON.parse(answerText);
  await receiveAnswer(answer);
  alert("Answer received.");
});

// 🧾 Load History
(async function init() {
  const stored = await getKeyPair();
  if (stored?.publicKey) {
    selfKeyPair = stored;
    const pubKeyBase64 = await exportPublicKey(stored.publicKey);
    const fingerprint = await getFingerprint(stored.publicKey);
    renderPublicKey(pubKeyBase64);
    renderFingerprint(fingerprint);
    generateQR("qrContainer", pubKeyBase64);
  }

  const peer = await getPeer("peer");
  if (peer?.publicKey) {
    peerPublicKey = await importPublicKey(peer.publicKey);
    renderPeerFingerprint(peer.fingerprint);
  }

  const messages = await getAllMessages();
  messages.sort((a, b) => b.timestamp - a.timestamp);
  messages.forEach((msg) => renderMessageCard(msg.content, msg.direction));
})();
