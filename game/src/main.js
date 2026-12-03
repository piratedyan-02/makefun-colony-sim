// Boot and the one loop: input is read every frame, the colony advances in fixed
// 1/60 s steps (several in a slow frame, none in a fast one), and the renderer
// paints what is there. The game moves between four screens: title, play, paused
// and over. The build menu (B) opens over the map; 1-4 pick a building and a
// click on free grass places it for Sella to raise.
//
// ?seed=N fixes the vale. ?shot=start|play|build|season (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { BUILDABLES, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_DAWN, EVENT_OVER } from './world.js';
import { ACTION_BUILD, ACTION_CANCEL, ACTION_CONFIRM, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { createAudio } from './audio.js';
import { BUILD_BUTTON, BUILD_MENU, createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, toViewCoords } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

// Any script error is surfaced in the DOM so a headless check can see it.
window.addEventListener('error', (event) => {
  window.__gameError = String(event.message || event.error || 'unknown error');
  status.textContent = `Error: ${window.__gameError}`;
});

function runShot(name) {
  const scene = stageShot(name, world);
  const info = {
    screen: scene.screen,
    result: world.state.result,
  };
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, info);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();
  let muted = false;
  let prevResources = { ...world.state.resources };
  let prevDay = 1;

  // The ghost follows the mouse while a building is picked.
  canvas.addEventListener('pointermove', (event) => {
    if (!world.state.ui.selected) return;
    const pos = toViewCoords(event.clientX, event.clientY, canvas);
    if (!pos) return;
    const def = BUILDABLES.find((b) => b.kind === world.state.ui.selected);
    world.state.ui.ghost = { x: Math.round(pos.x - def.w / 2), y: Math.round(pos.y - def.h / 2) };
    world.state.ui.ghostOk = world.placementOk(world.state.ui.selected, world.state.ui.ghost.x, world.state.ui.ghost.y);
  });

  // Screen readers (and anyone watching the page's text) hear the screen changes and each dawn.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    prevResources = { ...world.state.resources };
    prevDay = 1;
    accumulator = 0;
    world.start();
    screen = SCREEN_PLAY;
    announce('Hearthwood Vale. Day 1, Spring. Keep the colonists fed to Day 10.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    audio.finish(world.state.won);
    announce(world.state.result.text);
  }

  function toggleBuildMenu() {
    const ui = world.state.ui;
    ui.buildOpen = !ui.buildOpen;
    if (!ui.buildOpen) {
      ui.selected = null;
      ui.ghost = null;
    }
  }

  function pickBuilding(kind) {
    const ui = world.state.ui;
    ui.buildOpen = true;
    ui.selected = kind;
    ui.ghost = null;
    ui.ghostOk = false;
  }

  function inRect(p, r) {
    return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
  }

  function handleClick(p) {
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      startGame();
      return;
    }
    if (screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    const ui = world.state.ui;
    if (inRect(p, BUILD_BUTTON)) {
      toggleBuildMenu();
      return;
    }
    if (ui.buildOpen && inRect(p, BUILD_MENU)) {
      // A row of the build menu: pick that building.
      let rowY = BUILD_MENU.y + 62;
      for (const b of BUILDABLES) {
        if (p.y >= rowY && p.y <= rowY + 56) {
          pickBuilding(b.kind);
          return;
        }
        rowY += 64;
      }
      return;
    }
    if (ui.selected) {
      const def = BUILDABLES.find((b) => b.kind === ui.selected);
      ui.ghost = { x: Math.round(p.x - def.w / 2), y: Math.round(p.y - def.h / 2) };
      ui.ghostOk = world.placementOk(ui.selected, ui.ghost.x, ui.ghost.y);
      if (world.placeSelected()) audio.hammer();
      return;
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    const click = input.takeClick();
    const buildKey = input.takeBuildKey();
    if (actions & ACTION_CONFIRM) audio.unlock();
    if (actions & ACTION_RESTART && (screen === SCREEN_OVER || screen === SCREEN_PAUSED)) startGame();
    else if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) startGame();
    else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
    if (actions & ACTION_BUILD && screen === SCREEN_PLAY) toggleBuildMenu();
    if (actions & ACTION_CANCEL && screen === SCREEN_PLAY) {
      const ui = world.state.ui;
      if (ui.selected) {
        ui.selected = null;
        ui.ghost = null;
      } else if (ui.buildOpen) ui.buildOpen = false;
    }
    if (buildKey && screen === SCREEN_PLAY) {
      const def = BUILDABLES.find((b) => b.key === buildKey);
      if (def) pickBuilding(def.kind);
    }
    if (click) {
      const p = toViewCoords(click.x + canvas.getBoundingClientRect().left, click.y + canvas.getBoundingClientRect().top, canvas);
      // takeClick already gives CSS pixels relative to the canvas; toViewCoords
      // wants client coordinates, so re-add the rect offset above.
      if (p) handleClick(p);
    }
  }

  function step() {
    if (screen !== SCREEN_PLAY) return;
    const events = world.step(STEP);
    // Little sounds for what just happened: a dawn chime, a coin on deposit.
    if (events & EVENT_DAWN) {
      audio.dawn();
      announce(`Day ${world.state.day}.`);
    }
    const res = world.state.resources;
    if (res.wood > prevResources.wood || res.food > prevResources.food || res.stone > prevResources.stone) audio.coin();
    prevResources = { ...res };
    if (world.state.day !== prevDay) prevDay = world.state.day;
    if (events & EVENT_OVER) endGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, { screen, result: world.state.result });
  }

  // M mutes; it is not a pause key, so it is read straight off the keyboard.
  window.addEventListener('keydown', (event) => {
    if (event.key === 'm' || event.key === 'M') muted = audio.toggleMute();
  });

  // Leaving the tab pauses a running colony rather than letting a dawn pass unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Hearthwood Vale. Press Enter or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
