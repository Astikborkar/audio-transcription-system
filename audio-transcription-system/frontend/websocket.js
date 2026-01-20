export const socket = new WebSocket("ws://localhost:9090/ws/audio");


socket.onmessage = (event) => {
  document.getElementById("transcription").innerText = event.data;
};
