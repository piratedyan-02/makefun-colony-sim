// Keyboard and mouse input: B opens the build menu, 1-4 pick a building, Space
// pauses, Enter/Space/click confirms on menus, R restarts after the end, Esc
// cancels a placement. One edge-triggered action queue per frame.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_BUILD = 4;
export const ACTION_CANCEL = 8;
export const ACTION_RESTART = 16;

export function createInput(canvas) {
  const keys = new Set();
  let actions = 0;
  let click = null;
  let buildKey = null;

  function onKeyDown(event) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
    if (event.repeat) return;
    keys.add(event.key.toLowerCase());
    if (event.key === 'Enter' || event.key === ' ') actions |= ACTION_CONFIRM;
    if (event.key === 'p' || event.key === 'P' || event.key === ' ') actions |= ACTION_PAUSE;
    if (event.key === 'b' || event.key === 'B') actions |= ACTION_BUILD;
    if (event.key === 'Escape') actions |= ACTION_CANCEL;
    if (event.key === 'r' || event.key === 'R') actions |= ACTION_RESTART;
    if (['1', '2', '3', '4'].includes(event.key)) buildKey = event.key;
  }

  function onKeyUp(event) {
    keys.delete(event.key.toLowerCase());
  }

  function onPointerDown(event) {
    const rect = canvas.getBoundingClientRect();
    // CSS pixels relative to the canvas; main.js maps these into view space.
    click = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    actions |= ACTION_CONFIRM;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeClick() {
      const taken = click;
      click = null;
      return taken;
    },
    takeBuildKey() {
      const taken = buildKey;
      buildKey = null;
      return taken;
    },
  };
}
