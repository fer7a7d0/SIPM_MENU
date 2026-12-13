const menu = document.querySelector('ul.menu');
const menuItems = Array.from(menu.children);
const tabs = Array.from(document.querySelectorAll('.menu-tab'));
const panel = document.querySelector('#menu-panel');

const getMenuItemLabel = item => item.querySelector('.menu-group-heading .label, a .label')?.textContent.trim() ?? '';

menuItems.sort((firstItem, secondItem) => {
  const firstLabel = getMenuItemLabel(firstItem);
  const secondLabel = getMenuItemLabel(secondItem);
  const firstIsConsulta = firstLabel.startsWith('Consulta');
  const secondIsConsulta = secondLabel.startsWith('Consulta');

  if (firstIsConsulta !== secondIsConsulta) return firstIsConsulta ? 1 : -1;
  return firstLabel.localeCompare(secondLabel, 'es', { sensitivity: 'base' });
});

menu.append(...menuItems);

function getCategory(item) {
  const label = getMenuItemLabel(item).toLocaleLowerCase('es');
  if (label.startsWith('consulta')) return 'consultas';
  if (label.includes('producción') || label.includes('supervisión')) return 'produccion';
  return 'operacion';
}

menuItems.forEach(item => {
  item.dataset.category = getCategory(item);
});

function selectTab(tab, moveFocus = false) {
  const category = tab.dataset.category;
  tabs.forEach(candidate => {
    const selected = candidate === tab;
    candidate.setAttribute('aria-selected', String(selected));
    candidate.tabIndex = selected ? 0 : -1;
  });
  panel.setAttribute('aria-labelledby', tab.id);
  menuItems.forEach(item => {
    item.hidden = category !== 'todos' && item.dataset.category !== category;
  });
  if (moveFocus) tab.focus();
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    let nextIndex;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = tabs.length - 1;
    if (nextIndex !== undefined) {
      event.preventDefault();
      selectTab(tabs[nextIndex], true);
    }
  });
});

const themeToggle = document.querySelector('.theme-toggle');
const transparencyToggle = document.querySelector('.transparency-toggle');
const darkPreference = window.matchMedia('(prefers-color-scheme: dark)');

function isDarkTheme() {
  return document.documentElement.dataset.theme
    ? document.documentElement.dataset.theme === 'dark'
    : darkPreference.matches;
}

function syncThemeControl() {
  const dark = isDarkTheme();
  themeToggle.setAttribute('aria-pressed', String(dark));
  themeToggle.setAttribute('aria-label', dark ? 'Activar modo claro' : 'Activar modo oscuro');
}

syncThemeControl();
darkPreference.addEventListener('change', () => {
  if (!document.documentElement.dataset.theme) syncThemeControl();
});
themeToggle.addEventListener('click', () => {
  document.documentElement.dataset.theme = isDarkTheme() ? 'light' : 'dark';
  syncThemeControl();
});

transparencyToggle.addEventListener('click', () => {
  const reduced = document.documentElement.classList.toggle('reduce-transparency');
  transparencyToggle.setAttribute('aria-pressed', String(reduced));
  transparencyToggle.setAttribute('aria-label', reduced ? 'Permitir transparencias' : 'Reducir transparencias');
});

// Mantiene la vibracion tactil al pulsar las opciones del menu en dispositivos compatibles.
document.querySelectorAll('.item a').forEach(link => {
  link.addEventListener('click', () => {
    if (navigator.vibrate) navigator.vibrate(10);
  });
});

const dateElement = document.querySelector('#current-date');
const timeElement = document.querySelector('#current-time');
const dateFormatter = new Intl.DateTimeFormat('es', {
  day: 'numeric',
  month: 'numeric',
  year: 'numeric'
});
const timeFormatter = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  second: '2-digit',
  hour12: true
});

function updateDateTime() {
  const now = new Date();
  dateElement.textContent = dateFormatter.format(now);
  const timeParts = timeFormatter.formatToParts(now);
  const timeValues = Object.fromEntries(timeParts.map(({ type, value }) => [type, value]));
  const meridiem = timeValues.dayPeriod.toLowerCase() === 'am' ? 'a.m.' : 'p.m.';
  timeElement.textContent = `${timeValues.hour}:${timeValues.minute}:${timeValues.second} ${meridiem}`;
}

updateDateTime();
setInterval(updateDateTime, 1000);
