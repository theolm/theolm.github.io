// Normalized speech envelopes for each bundled recording.
const peaks = {
  br: [
    6, 6, 6, 8, 6, 36, 88, 50, 91, 43, 79, 100, 75, 11, 11, 61, 91, 76, 62, 59, 92, 70, 69, 71, 59,
    15, 13, 6, 68, 81, 64, 38, 41, 18, 13, 95, 89, 77, 72, 39, 100, 81, 25, 12, 60, 96, 88, 38, 14,
    14, 17, 55, 38, 27, 6, 6,
  ],
  brsample: [
    6, 74, 95, 89, 61, 57, 73, 66, 10, 34, 6, 6, 32, 77, 83, 100, 70, 56, 49, 12, 93, 67, 56, 50,
    44, 49, 68, 68, 37, 6, 6, 6, 17, 65, 42, 88, 68, 78, 63, 67, 60, 67, 56, 66, 71, 42, 61, 47, 63,
    68, 61, 53, 54, 59, 51, 7,
  ],
  sample: [
    6, 8, 62, 100, 87, 59, 62, 72, 69, 40, 72, 60, 28, 60, 56, 68, 65, 24, 77, 82, 48, 73, 67, 57,
    78, 22, 66, 40, 49, 70, 65, 64, 11, 8, 23, 78, 62, 70, 42, 99, 61, 84, 74, 81, 52, 58, 57, 90,
    22, 71, 80, 85, 64, 21, 6, 6,
  ],
  en: [
    6, 6, 6, 38, 100, 44, 73, 74, 42, 39, 88, 86, 62, 16, 13, 44, 87, 63, 49, 45, 10, 11, 53, 74,
    78, 80, 74, 51, 32, 24, 6, 6, 16, 86, 73, 63, 76, 58, 63, 82, 68, 14, 10, 71, 91, 93, 82, 40,
    70, 69, 39, 14, 9, 6, 6, 6,
  ],
};
const select = (selector) => document.querySelector(selector);
const menu = select(".menuButton");
const nav = select("#nav");
function showMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.onclick = () => showMenu(!nav.classList.contains("open"));
document.addEventListener("click", (event) => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    showMenu(false);
    menu.focus();
  }
});
const language = select(".lang");
language.href += location.hash;
window.addEventListener("hashchange", () => (language.hash = location.hash));
if (select("audio")) setupDemo();

function setupDemo() {
  const audio = select("audio"),
    play = select("#play"),
    scrub = select("input"),
    tracks = [...document.querySelectorAll("[data-track]")];
  const pt = document.documentElement.lang === "pt-BR";
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0,
    bars = [],
    playThrough = true;
  function drawBars() {
    bars = peaks[tracks[current].dataset.track].map((height) => {
      const bar = document.createElement("i");
      bar.style.height = height + "%";
      return bar;
    });
    select(".bars").replaceChildren(...bars);
  }
  function progress() {
    const fraction = audio.currentTime / audio.duration || 0;
    scrub.value = fraction * 1000;
    scrub.setAttribute("aria-valuetext", Math.round(fraction * 100) + "%");
    bars.forEach((bar, i) => bar.classList.toggle("lit", i < bars.length * fraction));
    const seconds = Math.max(0, Math.round((audio.duration || 0) - audio.currentTime));
    select("time").textContent = "0:" + String(seconds).padStart(2, "0");
  }
  function update() {
    const active = !audio.paused;
    document.body.classList.toggle("playing", active);
    play.setAttribute(
      "aria-label",
      active
        ? pt
          ? "Pausar"
          : "Pause"
        : (pt ? "Ouvir" : "Play") + " " + tracks[current].textContent,
    );
  }
  function start() {
    select("[role=status]").textContent = "";
    audio.play().catch((error) => {
      if (error.name !== "AbortError")
        select("[role=status]").textContent = pt
          ? "Não foi possível tocar o áudio."
          : "Audio could not be played.";
    });
  }
  function choose(index) {
    current = index;
    tracks.forEach((item, i) => item.setAttribute("aria-pressed", String(i === index)));
    audio.src = "assets/" + tracks[index].dataset.track + ".mp3";
    drawBars();
    update();
    start();
  }
  drawBars();
  update();
  progress();
  audio.onloadedmetadata = audio.ontimeupdate = progress;
  audio.onplay = audio.onpause = update;
  scrub.oninput = () => {
    if (audio.duration) audio.currentTime = (audio.duration * scrub.value) / 1000;
    progress();
  };
  tracks.forEach(
    (item, index) =>
      (item.onclick = () => {
        playThrough = false;
        choose(index);
      }),
  );
  play.onclick = () => (audio.paused ? start() : audio.pause());
  audio.onended = () => {
    if (playThrough && current === 0) {
      choose(1);
      return;
    }
    audio.currentTime = 0;
    if (playThrough) {
      current = 0;
      audio.src = "assets/" + tracks[0].dataset.track + ".mp3";
      tracks.forEach((el, i) => el.setAttribute("aria-pressed", String(i === 0)));
      drawBars();
    }
    update();
    progress();
  };
  document.querySelectorAll(".illustration").forEach((item, i) => {
    const values = i === 1 ? [1, 1, 1, 1] : peaks[i === 0 ? "sample" : "en"].slice(0, 38);
    values.forEach((h) => {
      const b = document.createElement("i");
      if (i !== 1) b.style.height = h * 0.55 + "%";
      item.append(b);
    });
  });

  // Project a family of closed, rippling contours around the audio source.
  const canvas = select("canvas"),
    ctx = canvas.getContext("2d"),
    orb = select(".orb");
  let visible = true,
    last = 0,
    phase = 0,
    frame,
    energy = 0,
    hover = 0,
    tilt = 0;
  const { sin, cos, PI } = Math;
  function softLimit(n, limit) {
    const distance = Math.abs(n) - limit;
    return distance <= 0 ? n : Math.sign(n) * (limit + 34 * Math.tanh(distance / 34));
  }
  const toggle = select(".motion");
  let stopped = false;
  toggle.onclick = () => {
    stopped = !stopped;
    const label = stopped
      ? pt
        ? "Retomar animação"
        : "Resume animation"
      : pt
        ? "Pausar animação"
        : "Pause animation";
    toggle.title = label;
    toggle.setAttribute("aria-label", label);
    toggle
      .querySelector("path")
      .setAttribute("d", stopped ? "M7 4 19 12 7 20Z" : "M8 5v14M16 5v14");
    refresh();
  };
  function draw() {
    const w = canvas.width,
      h = canvas.height,
      unit = w / 660;
    const ink = getComputedStyle(canvas).color;
    ctx.clearRect(0, 0, w, h);
    ctx.setTransform(unit, 0, 0, unit, w / 2, h / 2);
    ctx.strokeStyle = ink;

    const t = phase + tilt * 0.42;
    // Reduce contour density on narrow or low-resolution displays.
    const contours = Math.min(102, Math.max(50, Math.floor(w / 6)));
    ctx.lineWidth = 103 / contours;
    for (let j = 0; j < contours; j++) {
      const p = j / (contours - 1);
      const offset = p * 2.85;
      ctx.beginPath();
      for (let k = 0; k <= 250; k++) {
        const a = (k / 250) * PI * 2;
        const radius =
          111 +
          145 * p +
          energy * 10 +
          sin(a * 3 + offset + t) * (0.54 + p * 0.46) * 36 +
          cos(a * 2 - offset * 0.6 + t * 0.53) * 23 +
          sin(a * 5 + t * 0.8 - offset) * 9;
        const x = radius * cos(a) * 0.98 + sin(2 * a + t + offset) * 13;
        const y = radius * sin(a) * 0.866 + cos(3 * a - t + offset) * 10;
        // Keep peaks within the frame even at full amplitude.
        ctx.lineTo(softLimit(x, 290), softLimit(y, 258));
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.resetTransform();
    orb.style.transform = "scale(" + (1 + energy * 0.16 + hover * 0.04) + ")";
  }
  function animate(now) {
    if (stopped || !visible || motion.matches || document.hidden) return;
    frame = requestAnimationFrame(animate);
    if (now - last < (audio.paused ? 48 : 32)) return;
    phase += Math.min(64, now - last) * (audio.paused ? 0.00021 : 0.00062);
    last = now;
    const envelope = peaks[tracks[current].dataset.track];
    const amplitude =
      envelope[Math.floor((audio.currentTime / audio.duration) * envelope.length)] || 0;
    energy += ((audio.paused ? 0 : amplitude / 100) - energy) * 0.24;
    tilt += (hover - tilt) * 0.05;
    draw();
  }
  function refresh() {
    cancelAnimationFrame(frame);
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    draw();
    frame = requestAnimationFrame(animate);
  }
  const art = select(".art");
  art.onpointermove = (e) => {
    hover = (e.clientX - art.getBoundingClientRect().left) / art.clientWidth - 0.5;
  };
  art.onpointerleave = () => (hover = 0);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(art);
  new ResizeObserver(refresh).observe(art);
  motion.addEventListener("change", refresh);
  matchMedia("(prefers-color-scheme:dark)").addEventListener("change", refresh);
  document.addEventListener("visibilitychange", refresh);
}
