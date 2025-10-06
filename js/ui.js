// ui.js

export function renderPublicKey(base64) {
  const textarea = document.getElementById("publicKeyDisplay");
  textarea.value = base64;
}

export function renderFingerprint(fingerprint) {
  const div = document.getElementById("fingerprintDisplay");
  div.textContent = `Your fingerprint: ${fingerprint}`;
}

export function renderPeerFingerprint(fingerprint) {
  const div = document.getElementById("peerFingerprintDisplay");
  div.textContent = `Peer fingerprint: ${fingerprint}`;
}

export function getPeerKeyInput() {
  return document.getElementById("peerKeyInput").value.trim();
}

export function getMessageInput() {
  return document.getElementById("messageInput").value.trim();
}

export function getIncomingMessageInput() {
  return document.getElementById("incomingMessageInput").value.trim();
}

export function renderMessageCard(content, direction) {
  const container = document.getElementById("messageCards");
  const card = document.createElement("div");
  card.className = "message-card";
  card.innerHTML = `
    <strong>${direction === "sent" ? "You → Peer" : "Peer → You"}</strong><br/>
    <pre>${content}</pre>
  `;
  container.prepend(card);
}

export function clearInputs() {
  document.getElementById("messageInput").value = "";
  document.getElementById("incomingMessageInput").value = "";
}
