const header = document.querySelector('#header');
const menu = document.querySelector('.menu');
const dialog = document.querySelector('#booking');
const travel = document.querySelector('#travel');
const people = document.querySelector('#people');
const visitor = document.querySelector('#name');
const request = document.querySelector('#request-text');
const send = document.querySelector('#send');
const notice = document.querySelector('#notice');
let rate = '';

function toggleMenu(open) {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
function updateBar() {
  header.classList.toggle('scrolled', window.scrollY > 50);
}
updateBar();
window.addEventListener('scroll', updateBar, { passive: true });
menu.addEventListener('click', () => toggleMenu(!header.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) toggleMenu(false);
});

const departure = Date.parse(document.querySelector('.clock time').dateTime);
const units = document.querySelectorAll('#countdown b');
const clockLabel = document.querySelector('#clock-label');
const plural = new Intl.PluralRules('ru');
const endings = [
  {one:'день', few:'дня', many:'дней'},
  {one:'час', few:'часа', many:'часов'},
  {one:'минута', few:'минуты', many:'минут'},
  {one:'секунда', few:'секунды', many:'секунд'}
];
function tick() {
  const remaining = Math.ceil((departure - Date.now()) / 1000);
  if (remaining <= 0) {
    document.querySelector('#countdown').remove();
    clockLabel.textContent = 'Выезд состоялся';
    document.querySelector('.clock-title').style.cssText = 'border:0;padding:0';
    document.querySelectorAll('[data-book]').forEach(button => {
      button.textContent = 'Написать мне';
      button.removeAttribute('data-book');
      button.addEventListener('click', () => window.open('https://t.me/wezdeque','_blank','noopener,noreferrer'));
    });
    return;
  }
  const numbers = [Math.floor(remaining/86400), Math.floor(remaining/3600)%24, Math.floor(remaining/60)%60, remaining%60];
  units.forEach((unit, i) => {
    const next = String(numbers[i]).padStart(2, '0');
    if (unit.textContent !== next) {
      unit.textContent = next;
      unit.nextElementSibling.textContent = endings[i][plural.select(numbers[i])];
    }
  });
  setTimeout(tick, 1000);
}
tick();

for (let n = 1; n <= 45; n++) people.add(new Option(String(n), String(n)));
function updateRequest() {
  const name = visitor.value.trim();
  const n = Number(people.value);
  const own = travel.value === 'own';
  const lines = [
    'Вася, привет!',
    name ? 'Меня зовут ' + name + '.' : '',
    (n === 1 ? 'Хочу' : 'Хотим') + ' с тобой в Хибины с 24 по 29 января 2027 года.',
    n === 1 ? 'Мне нужно одно место.' : 'Нас ' + n + '.',
    own ? (n === 1 ? 'Доберусь своим ходом.' : 'Доберёмся своим ходом.') :
      (n === 1 ? 'Поеду на автобусе из Петербурга.' : 'Поедем на автобусе из Петербурга.'),
    own ? 'Подскажи, можно ли присоединиться и сколько стоит поездка без автобуса?' :
      rate ? 'Ещё можно поехать за ' + rate + ' с человека? Если нет, подскажи актуальную цену.' :
      'Подскажи, можно ещё записаться? Сколько сейчас стоит поездка?'
  ];
  request.textContent = lines.filter(Boolean).join(' ');
  send.href = 'https://t.me/wezdeque?text=' + encodeURIComponent(request.textContent);
  notice.textContent = 'Чтобы я получил заявку, нажми «Отправить» в чате с @wezdeque.';
}
for (const button of document.querySelectorAll('[data-book]')) {
  button.addEventListener('click', () => {
    if (!button.hasAttribute('data-book')) return;
    rate = button.dataset.rate || '';
    travel.value = button.hasAttribute('data-own') ? 'own' : 'bus';
    updateRequest();
    dialog.showModal();
    dialog.scrollTop = 0;
  });
}
visitor.addEventListener('input', updateRequest);
people.addEventListener('change', updateRequest);
travel.addEventListener('change', updateRequest);
document.querySelector('#close-modal').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
document.querySelector('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(request.textContent);
    notice.textContent = 'Текст скопирован. Вставь его в чат с @wezdeque в Telegram.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(request);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    notice.textContent = 'Текст выделен. Выбери «Копировать» или нажми Ctrl+C либо ⌘C.';
  }
});
