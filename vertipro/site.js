document.querySelector("select").addEventListener("change", (event) => location.assign(event.target.value));
const clip = document.querySelector("video");
if (clip) {
  const button = document.querySelector(".controls button"),
    seek = document.querySelector("input"),
    timer = document.querySelector("output");
  function sync() {
    seek.value = Math.min(1000, Math.round(clip.currentTime * 1000));
    timer.value = seek.value + " ms";
  }
  function state() {
    button.setAttribute("aria-label", clip.paused ? button.dataset.play : button.dataset.pause);
    button
      .querySelector("path")
      .setAttribute("d", clip.paused ? "M5 2L18 10L5 18Z" : "M4 2h4v16H4zm8 0h4v16h-4z");
  }
  button.onclick = () => {
    if (!clip.paused) clip.pause();
    else {
      if (clip.ended) clip.currentTime = 0;
      clip.play().catch(() => (clip.controls = true));
    }
  };
  seek.oninput = () => {
    clip.pause();
    clip.currentTime = Number(seek.value) / 1000;
    timer.value = seek.value + " ms";
  };
  clip.onplay = clip.onpause = state;
  clip.ontimeupdate = sync;
  state();
}
