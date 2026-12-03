// Hearthwood Vale: the colony itself. Four colonists walk between their job site
// and the storehouse in fixed steps, gather wood, food and stone, and the builder
// raises whatever the player places from the build menu. Days tick by (24 s each),
// seasons turn every two days, each dawn eats food and pays gold, and the colony
// wins by thriving to Day 10 — or collapses after two hungry dawns in a row.
import {
  BUILDABLES, COLONISTS, DAWN, DAY_SECONDS, DAYS_PER_SEASON, FOREST, GROUND_TOP,
  POND, QUARRY, SEASONS, START_BUILDINGS, START_RESOURCES, STEP, STOREHOUSE_DOOR,
  VIEW_H, VIEW_W, WALK_SPEED, WIN_DAY, WORK_SECONDS,
} from './config.js';

export const EVENT_NONE = 0;
export const EVENT_DAWN = 1;
export const EVENT_BUILT = 2;
export const EVENT_OVER = 4;

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function makeColonist(def, index, random) {
  return {
    def,
    index,
    name: def.name,
    job: def.job,
    x: def.home[0] + (random() - 0.5) * 20,
    y: def.home[1] + (random() - 0.5) * 12,
    tx: def.home[0],
    ty: def.home[1],
    state: 'idle', // idle | toWork | work | toStore | deposit
    workT: 0,
    carrying: null,
    bob: random() * Math.PI * 2,
    swing: 0,
  };
}

export function createWorld(random) {
  const state = {
    resources: { ...START_RESOURCES },
    buildings: [],
    colonists: [],
    day: 1,
    dayT: 0, // seconds into the current day
    timeMs: 0,
    running: false,
    over: false,
    won: false,
    result: null,
    starveDays: 0,
    log: [],
    ui: { buildOpen: false, selected: null, ghost: null, ghostOk: false, message: '' },
    random,
  };

  function seasonOf(day) {
    return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length];
  }

  function buildingCount(kind) {
    return state.buildings.filter((b) => b.kind === kind && b.progress >= 1).length;
  }

  function reset() {
    state.resources = { ...START_RESOURCES };
    state.buildings = START_BUILDINGS.map((b) => ({ ...b, progress: 1, built: true }));
    state.colonists = COLONISTS.map((def, i) => makeColonist(def, i, random));
    state.day = 1;
    state.dayT = 0;
    state.timeMs = 0;
    state.running = false;
    state.over = false;
    state.won = false;
    state.result = null;
    state.starveDays = 0;
    state.log = ['Day 1 — Spring. The vale wakes.'];
    state.ui = { buildOpen: false, selected: null, ghost: null, ghostOk: false, message: '' };
  }

  /** Where a colonist's job site is right now (the builder's is the build site). */
  function jobSite(c) {
    if (c.job === 'builder') {
      const site = state.buildings.find((b) => !b.built);
      if (site) return [site.x + site.w / 2, site.y + site.h + 14];
      return [QUARRY.x + QUARRY.w / 2, QUARRY.y + QUARRY.h + 16]; // no build: help mine stone
    }
    if (c.job === 'farmer') {
      // Bram works the ripest farm plot: the one with the fullest crop.
      let best = null;
      for (const b of state.buildings) {
        if (b.kind !== 'farm' || !b.built) continue;
        if (!best || (b.crop ?? 0) > (best.crop ?? 0)) best = b;
      }
      if (best) return [best.x + best.w / 2, best.y + best.h / 2];
    }
    return c.def.site;
  }

  function setTarget(c, x, y) {
    c.tx = x;
    c.ty = y;
  }

  function walkToward(c, dt) {
    const dx = c.tx - c.x;
    const dy = c.ty - c.y;
    const d = Math.hypot(dx, dy);
    if (d < 3) return true;
    const step = Math.min(d, WALK_SPEED * dt);
    c.x += (dx / d) * step;
    c.y += (dy / d) * step;
    c.bob += dt * 9;
    return d - step < 3;
  }

  function deposit(c) {
    const def = c.def;
    let amount = def.yield;
    if (c.carrying === 'food') amount += buildingCount('farm') - 2 > 0 ? buildingCount('farm') - 2 : 0;
    if (c.carrying === 'wood') amount += buildingCount('lumber') * 2;
    if (c.carrying === 'stone') amount += buildingCount('quarry') * 2;
    state.resources[c.carrying] += amount;
    c.carrying = null;
  }

  function stepColonist(c, dt) {
    if (c.state === 'idle') {
      const site = jobSite(c);
      setTarget(c, site[0], site[1]);
      c.state = 'toWork';
      return;
    }
    if (c.state === 'toWork') {
      if (walkToward(c, dt)) {
        c.state = 'work';
        c.workT = 0;
      }
      return;
    }
    if (c.state === 'work') {
      c.workT += dt;
      c.swing += dt * 7;
      if (c.workT >= WORK_SECONDS) {
        c.workT = 0;
        if (c.job === 'builder') {
          const site = state.buildings.find((b) => !b.built);
          if (site) {
            site.progress = Math.min(1, site.progress + 0.25);
            if (site.progress >= 1) {
              site.built = true;
              state.log.push(`${site.name} finished!`);
              state.ui.message = `${site.name} finished!`;
            }
          } else {
            c.carrying = 'stone';
          }
        } else if (c.job === 'farmer') {
          // Harvest the plot underfoot: a full crop gives the full yield.
          const plot = state.buildings.find((b) => b.kind === 'farm' && b.built
            && Math.abs(b.x + b.w / 2 - c.x) < b.w / 2 + 4 && Math.abs(b.y + b.h / 2 - c.y) < b.h / 2 + 4);
          if (plot) plot.crop = 0;
          c.carrying = 'food';
        } else {
          c.carrying = c.def.carry;
        }
        if (c.carrying) {
          setTarget(c, STOREHOUSE_DOOR.x, STOREHOUSE_DOOR.y);
          c.state = 'toStore';
        } else {
          c.state = 'idle';
        }
      }
      return;
    }
    if (c.state === 'toStore') {
      if (walkToward(c, dt)) {
        deposit(c);
        c.state = 'idle';
      }
    }
  }

  function dawn() {
    const events = EVENT_DAWN;
    const n = state.colonists.length;
    const eat = n * DAWN.foodPerColonist;
    let hungry = false;
    if (state.resources.food >= eat) {
      state.resources.food -= eat;
      state.starveDays = 0;
    } else {
      hungry = true;
      state.resources.food = 0;
      state.starveDays += 1;
    }
    state.resources.gold += DAWN.goldPerWorkshop + buildingCount('house') * DAWN.goldPerHouse;
    state.day += 1;
    state.dayT = 0;
    const season = seasonOf(state.day);
    if (state.day >= WIN_DAY && !hungry) {
      endGame(true, `Day ${WIN_DAY} dawns on a thriving vale.`);
      return EVENT_DAWN | EVENT_OVER;
    }
    if (state.day >= WIN_DAY && hungry) {
      // A hungry dawn on the last day still counts as survival — the vale made it.
      endGame(true, `Day ${WIN_DAY} dawns on a thriving vale.`);
      return EVENT_DAWN | EVENT_OVER;
    }
    if (state.starveDays >= DAWN.starveLimit) {
      endGame(false, 'Two hungry dawns in a row — the colonists drift away.');
      return EVENT_DAWN | EVENT_OVER;
    }
    state.log.push(hungry
      ? `Day ${state.day} — ${season}. No food! The colonists go hungry.`
      : `Day ${state.day} — ${season}. A new dawn over the vale.`);
    return events;
  }

  function endGame(won, text) {
    state.over = true;
    state.won = won;
    state.running = false;
    state.result = {
      won,
      text,
      day: state.day,
      resources: { ...state.resources },
      buildings: state.buildings.length,
    };
    state.log.push(text);
  }

  /** Is a building of this size placeable here? Free grass only. */
  function placementOk(kind, x, y) {
    const def = BUILDABLES.find((b) => b.kind === kind);
    if (!def) return false;
    const rect = { x, y, w: def.w, h: def.h };
    if (x < 8 || y < GROUND_TOP + 8 || x + rect.w > VIEW_W - 8 || y + rect.h > VIEW_H - 8) return false;
    if (rectsOverlap(rect, FOREST) || rectsOverlap(rect, QUARRY) || rectsOverlap(rect, POND)) return false;
    for (const b of state.buildings) if (rectsOverlap(rect, b)) return false;
    return true;
  }

  function canAfford(kind) {
    const def = BUILDABLES.find((b) => b.kind === kind);
    if (!def) return false;
    return Object.entries(def.cost).every(([k, v]) => state.resources[k] >= v);
  }

  /** Place the selected building at the ghost spot, paying its cost. */
  function placeSelected() {
    const { selected, ghost, ghostOk } = state.ui;
    if (!selected || !ghost || !ghostOk) return false;
    const def = BUILDABLES.find((b) => b.kind === selected);
    if (!def || !canAfford(selected)) return false;
    for (const [k, v] of Object.entries(def.cost)) state.resources[k] -= v;
    state.buildings.push({
      kind: def.kind, name: def.name, x: ghost.x, y: ghost.y, w: def.w, h: def.h,
      progress: 0, built: false, crop: 0,
    });
    state.log.push(`Sella starts building a ${def.name}.`);
    state.ui.message = `Building a ${def.name}…`;
    state.ui.selected = null;
    state.ui.ghost = null;
    return true;
  }

  /**
   * Advance the colony one fixed step. Returns an event bitmask. Only runs once
   * `state.running` is set (after the title screen).
   */
  function step(dt) {
    if (!state.running || state.over) return EVENT_NONE;
    state.timeMs += dt * 1000;
    state.dayT += dt;
    // Crops grow on every built farm plot.
    for (const b of state.buildings) {
      if (b.kind === 'farm' && b.built) b.crop = Math.min(1, (b.crop ?? 0) + dt / 30);
    }
    for (const c of state.colonists) stepColonist(c, dt);
    if (state.dayT >= DAY_SECONDS) return dawn();
    return EVENT_NONE;
  }

  reset();

  return {
    state,
    reset,
    step,
    seasonOf,
    placementOk,
    canAfford,
    placeSelected,
    start() { state.running = true; },
  };
}
