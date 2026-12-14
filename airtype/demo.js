const hero = document.querySelector('.hero');
const play = document.querySelector('#play');
const bubble = document.querySelector('#bubble');
const transcript = document.querySelector('#transcript');
const statusText = document.querySelector('#demo-status');
const sentence = transcript.textContent;
const words = sentence.split(' ');
let position = 0;
let timer;

function showState(playing) {
  hero.classList.toggle('playing', playing);
  const action = playing ? 'Pause' : position ? 'Resume' : 'Play';
  play.querySelector('span').textContent = action + ' demo';
  bubble.setAttribute('aria-label', action + ' dictation demo');
}

function advance() {
  position++;
  transcript.textContent = words.slice(0, position).join(' ');
  if (position < words.length) {
    timer = setTimeout(advance, 400);
  } else {
    timer = null;
    position = 0;
    statusText.textContent = 'Demo finished. AirType inserted “' + sentence + '” into a note.';
    showState(false);
  }
}

function toggleDemo() {
  if (timer) {
    clearTimeout(timer);
    timer = null;
    showState(false);
    statusText.textContent = 'Demo paused.';
    return;
  }
  if (bubble.getBoundingClientRect().bottom > window.innerHeight - 20) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelector('.preview').scrollIntoView({
      block: 'end',
      behavior: reduceMotion ? 'instant' : 'smooth'
    });
  }
  showState(true);
  statusText.textContent = 'Simulating Live mode. Sample words appear in a note as you speak.';
  advance();
}

play.hidden = false;
bubble.disabled = false;
play.addEventListener('click', toggleDemo);
bubble.addEventListener('click', toggleDemo);
