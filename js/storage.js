// storage.js

const DB_NAME = "p2pmsg";
const DB_VERSION = 1;
const STORE_KEYS = "keys";
const STORE_PEERS = "peers";
const STORE_MESSAGES = "messages";

export function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      db.createObjectStore(STORE_KEYS, { keyPath: "id" });
      db.createObjectStore(STORE_PEERS, { keyPath: "id" });
      db.createObjectStore(STORE_MESSAGES, { keyPath: "timestamp" });
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Keys

export async function saveKeyPair(publicKey, privateKey) {
  const db = await openDB();
  const tx = db.transaction(STORE_KEYS, "readwrite");
  tx.objectStore(STORE_KEYS).put({ id: "self", publicKey, privateKey });
  return tx.complete;
}

export async function getKeyPair() {
  const db = await openDB();
  const tx = db.transaction(STORE_KEYS, "readonly");
  return tx.objectStore(STORE_KEYS).get("self");
}

// Peers

export async function savePeer(id, publicKey, fingerprint) {
  const db = await openDB();
  const tx = db.transaction(STORE_PEERS, "readwrite");
  tx.objectStore(STORE_PEERS).put({ id, publicKey, fingerprint });
  return tx.complete;
}

export async function getPeer(id) {
  const db = await openDB();
  const tx = db.transaction(STORE_PEERS, "readonly");
  return tx.objectStore(STORE_PEERS).get(id);
}

// Messages

export async function saveMessage(content, direction) {
  const db = await openDB();
  const tx = db.transaction(STORE_MESSAGES, "readwrite");
  const timestamp = Date.now();
  tx.objectStore(STORE_MESSAGES).put({ timestamp, content, direction });
  return tx.complete;
}

export async function getAllMessages() {
  const db = await openDB();
  const tx = db.transaction(STORE_MESSAGES, "readonly");
  const store = tx.objectStore(STORE_MESSAGES);
  return store.getAll();
}
