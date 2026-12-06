// input.js — Keyboard and touch controls

const Input = (() => {
  const held = new Map();
  const pressed = new Set();
  const keyboardActions = new Map();
  const clicked = new Set();
  const keyMap = {
    'ArrowLeft': 'left', 'a': 'left', 'A': 'left',
    'ArrowRight': 'right', 'd': 'right', 'D': 'right',
    'ArrowUp': 'up', 'w': 'up', 'W': 'up',
    'ArrowDown': 'down', 's': 'down', 'S': 'down',
    ' ': 'jump', 'Space': 'jump',
  };

  function press(action, source) {
    if (!held.has(action)) {
      held.set(action, new Set());
      pressed.add(action);
    }
    held.get(action).add(source);
  }

  function release(action, source) {
    const sources = held.get(action);
    if (!sources) return;
    sources.delete(source);
    if (sources.size === 0) held.delete(action);
  }

  function clear() {
    held.clear();
    pressed.clear();
    keyboardActions.clear();
    clicked.clear();
  }

  function init() {
    document.addEventListener('keydown', (e) => {
      const button = e.target.closest?.('#touch-controls [data-action]');
      const action = button && (e.key === 'Enter' || e.key === ' ')
        ? button.dataset.action
        : keyMap[e.key] || keyMap[e.code];
      if (action) {
        e.preventDefault();
        if (!e.repeat) {
          const key = e.code || e.key;
          keyboardActions.set(key, action);
          press(action, key);
        }
      }
    });
    document.addEventListener('keyup', (e) => {
      const key = e.code || e.key;
      release(keyboardActions.get(key), key);
      keyboardActions.delete(key);
    });

    for (const button of document.querySelectorAll('#touch-controls [data-action]')) {
      const action = button.dataset.action;
      button.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        button.setPointerCapture(e.pointerId);
        press(action, e.pointerId);
      });
      // Capture keeps the release paired with the original button even if a
      // thumb drifts off it. Cancellation and lost capture also end the hold.
      for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        button.addEventListener(event, (e) => release(action, e.pointerId));
      }
      // Assistive technology can activate a button without pointer events.
      button.addEventListener('click', (e) => {
        if (e.detail !== 0) return;
        press(action, 'click');
        clicked.add(action);
      });
    }
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clear();
    });
  }

  function isDown(key) {
    return held.has(key);
  }

  function justPressed(key) {
    return pressed.has(key);
  }

  function update() {
    for (const action of clicked) release(action, 'click');
    clicked.clear();
    pressed.clear();
  }

  return { init, isDown, justPressed, update };
})();
