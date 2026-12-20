// Set the preference before the first paint, including on private links.
(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let choice;
  try { choice = localStorage.getItem('bmz-motion'); } catch {}
  function sync() {
    const on = choice === 'on' || (choice !== 'off' && !reduced.matches);
    root.dataset.motion = on ? 'on' : 'off';
    const button = document.getElementById('motionToggle');
    if (button) {
      button.textContent = `Animations: ${root.dataset.motion}`;
      button.setAttribute('aria-pressed', String(on));
    }
  }
  sync();
  reduced.addEventListener('change', sync);
  window.addEventListener('storage', event => {
    if (event.key !== 'bmz-motion') return;
    choice = event.newValue;
    sync();
  });
  document.addEventListener('DOMContentLoaded', () => {
    sync();
    document.getElementById('motionToggle')?.addEventListener('click', () => {
      choice = root.dataset.motion === 'on' ? 'off' : 'on';
      try { localStorage.setItem('bmz-motion', choice); } catch {}
      sync();
    });
  });
})();
