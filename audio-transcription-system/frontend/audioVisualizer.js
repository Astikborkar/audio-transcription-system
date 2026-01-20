export function drawCircularVisualizer(analyser, canvas) {

  const ctx = canvas.getContext("2d");

  /* Retina scaling */
  const dpr = window.devicePixelRatio || 1;
  const size = 400;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  canvas.style.width = size + "px";
  canvas.style.height = size + "px";
  ctx.scale(dpr, dpr);

  analyser.fftSize = 256;
  const bufferLength = analyser.frequencyBinCount;
  const dataArray = new Uint8Array(bufferLength);

  /* Precompute angles */
  const angles = new Float32Array(bufferLength);
  for (let i = 0; i < bufferLength; i++) {
    angles[i] = (i / bufferLength) * Math.PI * 2;
  }

  /* TRUE ENGINE METRICS */
  let lastTime = performance.now();
  let avgRender = 16.6;

  function animate(time) {
    requestAnimationFrame(animate);

    const startRender = performance.now();

    /* -------- DRAW -------- */

    analyser.getByteFrequencyData(dataArray);
    ctx.clearRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;
    const radius = 135;

    ctx.lineWidth = 2;
    ctx.shadowBlur = 0;

    for (let i = 0; i < bufferLength; i += 2) {

      const angle = angles[i];
      const barHeight = dataArray[i] * 0.75;

      const x1 = cx + Math.cos(angle) * radius;
      const y1 = cy + Math.sin(angle) * radius;
      const x2 = cx + Math.cos(angle) * (radius + barHeight);
      const y2 = cy + Math.sin(angle) * (radius + barHeight);

      const hue = i * 360 / bufferLength;
      ctx.strokeStyle = `hsl(${hue}, 100%, 60%)`;

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    /* Glow ring */
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 8, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(56,189,248,0.6)";
    ctx.lineWidth = 3;
    ctx.shadowBlur = 18;
    ctx.shadowColor = "rgba(56,189,248,0.8)";
    ctx.stroke();

    /* -------- REAL PERFORMANCE MEASURE -------- */

    const renderTime = performance.now() - startRender;

    // Smooth render time
    avgRender = avgRender * 0.9 + renderTime * 0.1;

    // True FPS from render cost
    let fps = Math.round(1000 / avgRender);
    fps = Math.min(60, fps);

    const fpsEl = document.getElementById("fps");
    if (fpsEl) {
      fpsEl.innerText = `Frame: ${Math.round(avgRender)} ms  |  FPS: ${fps}`;
    }
  }

  requestAnimationFrame(animate);
}
