'use strict';

const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const openDashboard = document.querySelector('#open-dashboard');

function activate(tab) {
  for (const item of tabs) {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;

    const panel = document.getElementById(item.getAttribute('aria-controls'));
    panel.hidden = !selected;
    if (!selected) continue;

    openDashboard.href = panel.dataset.dashboard;
    openDashboard.textContent = 'فتح ' + item.textContent + ' ↗';
    if (!panel.firstElementChild) {
      const frame = document.createElement('iframe');
      frame.title = 'داش ' + item.textContent;
      frame.src = panel.dataset.dashboard;
      frame.referrerPolicy = 'no-referrer';
      panel.append(frame);
    }
  }
}

function fromLocation() {
  activate(tabs.find((tab) => location.hash === '#' + tab.id.slice(4)) ?? tabs[0]);
}

function select(tab) {
  const hash = '#' + tab.id.slice(4);
  if (location.hash !== hash) history.pushState(null, '', hash);
  activate(tab);
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => select(tab));
  tab.addEventListener('keydown', (event) => {
    const destinations = {
      Home: 0,
      End: tabs.length - 1,
      ArrowLeft: (index + 1) % tabs.length,
      ArrowRight: (index + tabs.length - 1) % tabs.length,
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    const destination = tabs[destinations[event.key]];
    select(destination);
    destination.focus();
  });
});

window.addEventListener('hashchange', fromLocation);
window.addEventListener('popstate', fromLocation);
fromLocation();
