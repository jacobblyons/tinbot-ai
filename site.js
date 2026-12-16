const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', event => {
  setMenu(!nav.classList.contains('open'));
  if (!event.detail && nav.classList.contains('open')) nav.querySelector('a').focus();
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

const choices = [...document.querySelectorAll('.picker [data-line]')];
const speech = document.querySelector('.speech');
const portrait = document.querySelector('.portrait');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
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

const views = document.querySelectorAll('.toolbar button');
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

function openRefunds() {
  if (location.hash === '#refunds') document.querySelector('#refunds').open = true;
}
document.querySelector('a[href="#refunds"]').addEventListener('click', () => {
  document.querySelector('#refunds').open = true;
});
window.addEventListener('hashchange', openRefunds);
openRefunds();
