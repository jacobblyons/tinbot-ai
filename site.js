const choices = [...document.querySelectorAll('.picker [data-line]')];
const speech = document.querySelector('.speech');
const portrait = document.querySelector('.portrait');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const demo = document.querySelector('#demo');
let current = choices.findIndex(button => button.getAttribute('aria-pressed') === 'true');
let typing;

function speak(index) {
  clearInterval(typing);
  current = index;
  const choice = choices[index];
  const name = choice.getAttribute('aria-label');
  const line = choice.dataset.line;
  choices.forEach(button => button.setAttribute('aria-pressed', String(button === choice)));
  document.querySelector('.dialogue strong').textContent = name;
  document.querySelector('#announcement').textContent = name + '. ' + line;
  portrait.replaceChildren(choice.firstElementChild.cloneNode());
  if (reducedMotion.matches) {
    speech.textContent = line;
    return;
  }
  let length = 0;
  speech.textContent = '';
  typing = setInterval(() => {
    speech.textContent = line.slice(0, ++length);
    if (length === line.length) clearInterval(typing);
  }, 32);
}
choices.forEach((button, index) => button.addEventListener('click', () => speak(index)));
document.querySelector('.replay').addEventListener('click', () => speak(current));
document.querySelector('.advance').addEventListener('click', () => speak((current + 1) % choices.length));

const views = document.querySelectorAll('.toolbar [aria-controls]');
const copy = document.querySelector('#copy');
const command = document.querySelector('#request pre code');
let resetCopy;

views.forEach(view => view.addEventListener('click', () => {
  for (const button of views) {
    button.setAttribute('aria-pressed', String(button === view));
    document.getElementById(button.getAttribute('aria-controls')).hidden = button !== view;
  }
  if (view.getAttribute('aria-controls') === 'request') {
    const body = { text: choices[current].dataset.line, emotion: 'neutral' };
    // Keep any apostrophes in the dialogue inside the Bash argument.
    document.querySelector('#payload').textContent = JSON.stringify(body).replaceAll("'", "'\\''");
    copy.textContent = 'Copy command';
  }
}));

copy.addEventListener('click', async () => {
  clearTimeout(resetCopy);
  try {
    await navigator.clipboard.writeText(command.textContent);
    copy.textContent = 'Copied!';
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(command);
    copy.textContent = 'Selected for copying';
  }
  resetCopy = setTimeout(() => { copy.textContent = 'Copy command'; }, 2500);
});


document.querySelector('#try').addEventListener('click', () => {
  views[0].click();
  demo.showModal();
  speak(current);
});
document.querySelector('#close').addEventListener('click', () => demo.close());
demo.addEventListener('click', event => {
  if (event.target !== demo) return;
  const bounds = demo.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) demo.close();
});
demo.addEventListener('close', () => clearInterval(typing));

const support = document.querySelector('#support');
function revealSupport(hash) {
  if (['#support', '#refunds', '#cancellation', '#delivery'].includes(hash)) {
    support.open = true;
    document.querySelector(hash).scrollIntoView();
  }
}
document.querySelector('a[href="#refunds"]').addEventListener('click', () => {
  support.open = true;
});
window.addEventListener('hashchange', () => revealSupport(location.hash));
revealSupport(location.hash);
