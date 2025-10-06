// webrtc.js

let peerConnection = null;
let dataChannel = null;

export function createPeerConnection() {
  peerConnection = new RTCPeerConnection({
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
  });

  peerConnection.onicecandidate = (event) => {
    if (event.candidate) {
      console.log("ICE candidate:", event.candidate);
      // TODO: Send candidate to peer via signaling
    }
  };

  peerConnection.ondatachannel = (event) => {
    dataChannel = event.channel;
    setupDataChannel();
  };
}

export function createOffer() {
  dataChannel = peerConnection.createDataChannel("p2pmsg");
  setupDataChannel();

  return peerConnection.createOffer().then((offer) => {
    return peerConnection.setLocalDescription(offer).then(() => offer);
  });
}

export function receiveOffer(offer) {
  return peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
}

export function createAnswer() {
  return peerConnection.createAnswer().then((answer) => {
    return peerConnection.setLocalDescription(answer).then(() => answer);
  });
}

export function receiveAnswer(answer) {
  return peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
}

export function addIceCandidate(candidate) {
  return peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
}

export function sendMessage(message) {
  if (dataChannel && dataChannel.readyState === "open") {
    dataChannel.send(message);
  } else {
    console.warn("Data channel not open");
  }
}

function setupDataChannel() {
  dataChannel.onopen = () => console.log("Data channel open");
  dataChannel.onmessage = (event) => {
    console.log("Received message:", event.data);
    // TODO: Decrypt and render message
  };
  dataChannel.onerror = (err) => console.error("Data channel error:", err);
}
