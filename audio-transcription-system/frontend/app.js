import { drawCircularVisualizer } from "./audioVisualizer.js";

window.visualizerSensitivity = 1.2;

document.getElementById("sensitivity").oninput = e => {
  window.visualizerSensitivity = e.target.value;
};

const socket = new WebSocket("ws://localhost:8080/ws/audio");
socket.binaryType = "arraybuffer";

socket.onmessage = e => {
  document.getElementById("transcription").innerText = e.data;
};

function floatTo16BitPCM(float32Array) {
  const buffer = new ArrayBuffer(float32Array.length * 2);
  const view = new DataView(buffer);
  let offset = 0;

  for (let i = 0; i < float32Array.length; i++, offset += 2) {
    let sample = Math.max(-1, Math.min(1, float32Array[i]));
    view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
  }
  return buffer;
}

document.getElementById("startBtn").onclick = async () => {

  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

  const audioCtx = new AudioContext();
  const analyser = audioCtx.createAnalyser();
  analyser.fftSize = 256;

  const source = audioCtx.createMediaStreamSource(stream);
  source.connect(analyser);

  drawCircularVisualizer(analyser, document.getElementById("visualizer"));

  const processor = audioCtx.createScriptProcessor(4096, 1, 1);
  source.connect(processor);
  processor.connect(audioCtx.destination);

  processor.onaudioprocess = e => {
    const pcm = floatTo16BitPCM(e.inputBuffer.getChannelData(0));
    if (socket.readyState === WebSocket.OPEN) {
      socket.send(pcm);
    }
  };
};
const themeBtn = document.getElementById("themeBtn");

function updateThemeIcon() {
  if (document.body.classList.contains("light")) {
    themeBtn.textContent = "🌞";
  } else {
    themeBtn.textContent = "🌙";
  }
}

themeBtn.onclick = () => {
  document.body.classList.toggle("light");
  updateThemeIcon();
};

// Set correct icon on load
updateThemeIcon();
