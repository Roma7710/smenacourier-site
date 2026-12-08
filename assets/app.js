const CITIES_BY_CAP = [
  [53900, ['Москва']],
  [46200, ['Новый Уренгой']],
  [42350, ['Владивосток', 'Хабаровск']],
  [38500, ['Ростов-на-Дону', 'Санкт-Петербург']],
  [34650, [
    'Благовещенск', 'Казань', 'Калининград', 'Нижневартовск', 'Новочеркасск', 'Уссурийск'
  ]],
  [33880, ['Томск']],
  [33110, ['Красноярск']],
  [30800, [
    'Адлер', 'Барнаул', 'Владикавказ', 'Воронеж', 'Гатчина',
    'Елабуга', 'Ессентуки', 'Иркутск', 'Курск', 'Лыткарино',
    'Мурманск', 'Нижнекамск', 'Сочи', 'Ставрополь'
  ]],
  [26950, [
    'Белгород', 'Екатеринбург', 'Липецк', 'Набережные Челны', 'Нальчик',
    'Нижний Новгород', 'Обнинск', 'Пермь', 'Псков', 'Северодвинск', 'Таганрог', 'Тула'
  ]],
  [26180, ['Брянск', 'Омск']],
  [23100, [
    'Альметьевск', 'Апрелевка', 'Армавир', 'Астрахань', 'Балашиха',
    'Видное', 'Волгоград', 'Воскресенск', 'Выборг', 'Железнодорожный',
    'Жуковский', 'Звенигород', 'Зеленоград', 'Ижевск', 'Кемерово',
    'Кингисепп', 'Ковров', 'Королёв', 'Красногорск', 'Краснодар',
    'Мытищи', 'Новомосковск', 'Новороссийск', 'Новосибирск', 'Ногинск',
    'Одинцово', 'Пенза', 'Петрозаводск', 'Пушкин', 'Пушкино',
    'Раменское', 'Реутов', 'Рязань', 'Самара', 'Саранск',
    'Саратов', 'Серпухов', 'Тверь', 'Тольятти', 'Тюмень',
    'Улан-Удэ', 'Уфа', 'Фрязино', 'Ханты-Мансийск', 'Щёлково'
  ]],
  [22330, ['Сургут']]
];

const CITIES = CITIES_BY_CAP.flatMap(([cap, names]) => names.map(name => [name, cap]));

const $ = id => document.getElementById(id);
const rub = value => `${value.toLocaleString('ru-RU')} ₽`;

function plural(value, one, few, many) {
  const lastTwo = value % 100;
  const last = value % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return many;
  if (last === 1) return one;
  if (last >= 2 && last <= 4) return few;
  return many;
}

const citySelect = $('city');

CITIES.forEach(([name, cap], index) => {
  citySelect.add(new Option(`${name} · до ${rub(cap)}`, index));
});

const couriers = $('couriers');
const orders = $('orders');
const maxOrders = Number(orders.max);

function paintRange(element) {
  const percent = (element.value - element.min) / (element.max - element.min) * 100;
  element.style.setProperty('--fill', `${percent}%`);
}

function calculate() {
  const [name, cap] = CITIES[Number(citySelect.value)];
  const courierCount = Number(couriers.value);
  const orderCount = Number(orders.value);
  const rate = cap / maxOrders;
  const perCourier = Math.min(cap * orderCount / maxOrders, cap);
  const remainingOrders = maxOrders - orderCount;

  $('cv').value = courierCount;
  $('cv').textContent = courierCount;
  $('ov').value = orderCount;
  $('ov').textContent = orderCount;
  $('total').textContent = rub(perCourier * courierCount);
  $('sub').textContent = `${name} · ${courierCount} ${plural(courierCount, 'курьер', 'курьера', 'курьеров')} по ${orderCount} ${plural(orderCount, 'заказу', 'заказа', 'заказов')}`;
  $('per').textContent = rub(perCourier);
  $('rate').textContent = rub(rate);
  $('cap').textContent = rub(cap);
  $('ords').textContent = (courierCount * orderCount).toLocaleString('ru-RU');
  $('hint').textContent = remainingOrders === 0
    ? 'Расчёт достиг максимальной выплаты за одного курьера в выбранном городе.'
    : `До максимума в этом городе курьеру нужно выполнить ещё ${remainingOrders} ${plural(remainingOrders, 'заказ', 'заказа', 'заказов')} в первые 20 дней.`;

  paintRange(couriers);
  paintRange(orders);
}

[citySelect, couriers, orders].forEach(element => element.addEventListener('input', calculate));
calculate();

const nav = $('nav');
const burger = $('burger');

burger.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
});

$('navLinks').addEventListener('click', event => {
  if (event.target.closest('a')) {
    nav.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Открыть меню');
  }
});

document.querySelectorAll('.faq details').forEach(item => {
  item.addEventListener('toggle', () => {
    if (!item.open) return;
    document.querySelectorAll('.faq details[open]').forEach(other => {
      if (other !== item) other.open = false;
    });
  });
});

document.querySelectorAll('[data-dialog]').forEach(button => {
  button.addEventListener('click', () => {
    const dialog = $(button.dataset.dialog);
    if (dialog?.showModal) dialog.showModal();
  });
});

document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('[data-close]')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
});

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .1, rootMargin: '0px 0px -35px' });
  revealItems.forEach(item => observer.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('in'));
}

const monthCard = document.querySelector('.month-example');
if (monthCard) {
  const lampOn = () => monthCard.classList.add('is-lit');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    lampOn();
  } else {
    const threshold = 0.4;
    const lampObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && entry.intersectionRatio >= threshold) {
          lampOn();
          lampObserver.unobserve(entry.target);
        }
      });
    }, { threshold });
    lampObserver.observe(monthCard);
  }
}

const toTop = $('up');
const partnerSection = $('form');
const mobileActions = $('mobile-actions');
const observeMonthCard = monthCard && 'IntersectionObserver' in window;

if (observeMonthCard) {
  const mobileBarObserver = new IntersectionObserver(([entry]) => {
    const passed = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
    mobileActions.classList.toggle('is-hidden', !passed);
  }, { threshold: 0 });
  mobileBarObserver.observe(monthCard);
}

toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

function updateFixedControls() {
  const bounds = partnerSection.getBoundingClientRect();
  const nearPartnerSection = bounds.top < innerHeight && bounds.bottom > 0;
  nav.classList.toggle('scrolled', scrollY > 12);
  const showTop = scrollY > 850 && !nearPartnerSection;
  toTop.hidden = !showTop;
  toTop.classList.toggle('show', showTop);
  mobileActions.hidden = nearPartnerSection;
  if (!observeMonthCard) {
    const cardBottom = monthCard?.getBoundingClientRect().bottom ?? 0;
    mobileActions.classList.toggle('is-hidden', cardBottom > 0);
  }
}

addEventListener('scroll', updateFixedControls, { passive: true });
addEventListener('resize', updateFixedControls);
updateFixedControls();

$('year').textContent = new Date().getFullYear();
