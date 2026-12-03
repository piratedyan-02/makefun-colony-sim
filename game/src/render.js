// Painting: a pre-rendered static layer (grass, forest, quarry, pond, dirt paths)
// drawn once, then buildings, colonists with name labels and task icons, the
// resource HUD, the build menu and the screens every frame. The whole settlement
// fits the 1280x480 view, so it is recognisable in a single screenshot.
import { BUILDABLES, FOREST, GROUND_TOP, POND, QUARRY, SEASONS, VIEW_H, VIEW_W } from './config.js';
import { createRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

/** The Build button in the top bar, in view coordinates (main.js hit-tests it). */
export const BUILD_BUTTON = { x: 1148, y: 8, w: 120, h: 30 };
/** The build menu panel, in view coordinates. */
export const BUILD_MENU = { x: 868, y: 54, w: 400, h: 330 };

const TAU = Math.PI * 2;

const SEASON_TINT = {
  Spring: 'rgba(120,200,90,0.04)',
  Summer: 'rgba(255,220,110,0.05)',
  Autumn: 'rgba(205,120,40,0.09)',
  Winter: 'rgba(180,205,255,0.12)',
};

function fmtInt(n) {
  return String(Math.max(0, Math.floor(n)));
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  ctx.scale(dpr, dpr);

  const staticLayer = document.createElement('canvas');
  staticLayer.width = VIEW_W;
  staticLayer.height = VIEW_H;
  paintStatic(staticLayer.getContext('2d'));

  function paintStatic(g) {
    const rand = createRandom(777);
    // Grass.
    g.fillStyle = '#5d8a44';
    g.fillRect(0, 0, VIEW_W, VIEW_H);
    for (let i = 0; i < 2200; i += 1) {
      g.fillStyle = rand() < 0.5 ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.05)';
      g.fillRect(rand() * VIEW_W, GROUND_TOP + rand() * (VIEW_H - GROUND_TOP), 3, 3);
    }
    // Flower dots in the meadow.
    for (let i = 0; i < 60; i += 1) {
      g.fillStyle = ['#f2d16b', '#e88ca0', '#f2ede2'][Math.floor(rand() * 3)];
      g.fillRect(20 + rand() * (VIEW_W - 40), GROUND_TOP + 10 + rand() * (VIEW_H - GROUND_TOP - 20), 3, 3);
    }
    paintPaths(g);
    paintForest(g, rand);
    paintQuarry(g, rand);
    paintPond(g, rand);
    paintGroundLabel(g);
  }

  function paintPaths(g) {
    // Dirt paths linking hall, workshop, storehouse, well and farms.
    g.strokeStyle = '#a98a5f';
    g.lineCap = 'round';
    const paths = [
      [[365, 190], [365, 250], [480, 250]],
      [[624, 190], [624, 250], [480, 250]],
      [[826, 190], [826, 250], [480, 250]],
      [[480, 250], [480, 292]],
      [[355, 325], [480, 325], [480, 250]],
      [[990, 300], [990, 250], [826, 250]],
      [[1200, 210], [1200, 250], [990, 250]],
    ];
    for (const pts of paths) {
      g.lineWidth = 16;
      g.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y)));
      g.stroke();
      g.strokeStyle = '#c2a878';
      g.lineWidth = 10;
      g.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y)));
      g.stroke();
      g.strokeStyle = '#a98a5f';
    }
  }

  function paintForest(g, rand) {
    // A dense stand of pines on the west edge, clear of the paths.
    g.fillStyle = 'rgba(38,74,32,0.5)';
    g.fillRect(FOREST.x, FOREST.y, FOREST.w, FOREST.h);
    for (let i = 0; i < 34; i += 1) {
      const x = FOREST.x + 14 + rand() * (FOREST.w - 28);
      const y = FOREST.y + 14 + rand() * (FOREST.h - 28);
      const r = 11 + rand() * 8;
      g.fillStyle = '#2c5c26';
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
      g.fillStyle = '#3a7031';
      g.beginPath();
      g.arc(x - r * 0.25, y - r * 0.25, r * 0.62, 0, TAU);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,0.10)';
      g.beginPath();
      g.arc(x - r * 0.3, y - r * 0.3, r * 0.25, 0, TAU);
      g.fill();
    }
    g.fillStyle = '#f2ede2';
    g.font = 'bold 13px system-ui, sans-serif';
    g.textAlign = 'left';
    g.fillText('Pinewood', FOREST.x + 8, FOREST.y + 18);
  }

  function paintQuarry(g, rand) {
    g.fillStyle = '#8d8d94';
    g.beginPath();
    g.roundRect(QUARRY.x, QUARRY.y, QUARRY.w, QUARRY.h, 12);
    g.fill();
    g.fillStyle = '#6f6f77';
    g.beginPath();
    g.roundRect(QUARRY.x + 8, QUARRY.y + 8, QUARRY.w - 16, QUARRY.h - 16, 8);
    g.fill();
    for (let i = 0; i < 12; i += 1) {
      const x = QUARRY.x + 16 + rand() * (QUARRY.w - 32);
      const y = QUARRY.y + 16 + rand() * (QUARRY.h - 32);
      g.fillStyle = ['#b9b9c0', '#9a9aa2', '#d0d0d6'][Math.floor(rand() * 3)];
      g.beginPath();
      g.arc(x, y, 5 + rand() * 6, 0, TAU);
      g.fill();
    }
    g.fillStyle = '#f2ede2';
    g.font = 'bold 13px system-ui, sans-serif';
    g.textAlign = 'left';
    g.fillText('Quarry', QUARRY.x + 10, QUARRY.y + 20);
  }

  function paintPond(g, rand) {
    g.fillStyle = '#4d8fb5';
    g.beginPath();
    g.ellipse(POND.x + POND.w / 2, POND.y + POND.h / 2, POND.w / 2, POND.h / 2, 0, 0, TAU);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.35)';
    g.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      g.beginPath();
      g.ellipse(POND.x + POND.w / 2, POND.y + 26 + i * 28, 70 - i * 14, 7, 0, 0.2, Math.PI - 0.2);
      g.stroke();
    }
    g.fillStyle = '#3a6b34';
    for (let i = 0; i < 8; i += 1) {
      const a = rand() * TAU;
      const x = POND.x + POND.w / 2 + Math.cos(a) * (POND.w / 2 - 4);
      const y = POND.y + POND.h / 2 + Math.sin(a) * (POND.h / 2 - 4);
      g.beginPath();
      g.arc(x, y, 4 + rand() * 3, 0, TAU);
      g.fill();
    }
  }

  function paintGroundLabel(g) {
    g.fillStyle = 'rgba(242,237,226,0.85)';
    g.font = 'bold 15px system-ui, sans-serif';
    g.textAlign = 'center';
    g.fillText('H E A R T H W O O D   V A L E', VIEW_W / 2, VIEW_H - 8);
  }

  function panel(g, x, y, w, h) {
    g.fillStyle = 'rgba(17,20,27,0.82)';
    g.beginPath();
    g.roundRect(x, y, w, h, 8);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.18)';
    g.lineWidth = 1;
    g.stroke();
  }

  function drawBuilding(g, b) {
    const { x, y, w, h } = b;
    if (!b.built) {
      // Under construction: foundation, scaffolding and a progress bar.
      g.fillStyle = 'rgba(120,90,50,0.55)';
      g.fillRect(x + 4, y + h - 16, w - 8, 12);
      g.strokeStyle = '#8a6b3f';
      g.lineWidth = 2;
      g.strokeRect(x + 4, y + h - 16, w - 8, 12);
      g.strokeStyle = 'rgba(138,107,63,0.9)';
      for (let i = 0; i < 3; i += 1) {
        const sx = x + 10 + (i * (w - 20)) / 2;
        g.beginPath();
        g.moveTo(sx, y + h - 16);
        g.lineTo(sx, y + 10);
        g.stroke();
      }
      g.beginPath();
      g.moveTo(x + 10, y + 10);
      g.lineTo(x + w - 10, y + h - 16);
      g.stroke();
      g.fillStyle = 'rgba(17,20,27,0.85)';
      g.fillRect(x + w / 2 - 34, y - 18, 68, 12);
      g.fillStyle = '#ffd34d';
      g.fillRect(x + w / 2 - 32, y - 16, 64 * b.progress, 8);
      g.fillStyle = '#f2ede2';
      g.font = 'bold 11px system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText(`${b.name} ${Math.round(b.progress * 100)}%`, x + w / 2, y - 22);
      return;
    }
    if (b.kind === 'farm') {
      g.fillStyle = '#6b4a2b';
      g.beginPath();
      g.roundRect(x, y, w, h, 6);
      g.fill();
      g.strokeStyle = '#8a6b3f';
      g.lineWidth = 2;
      g.stroke();
      const crop = b.crop ?? 0;
      for (let r = 0; r < 3; r += 1) {
        const ry = y + 12 + r * ((h - 20) / 2);
        g.strokeStyle = 'rgba(0,0,0,0.25)';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(x + 8, ry);
        g.lineTo(x + w - 8, ry);
        g.stroke();
        if (crop > 0.15) {
          g.fillStyle = crop > 0.7 ? '#e8c33c' : '#7fb069';
          for (let k = 0; k < 7; k += 1) {
            const cx = x + 14 + k * ((w - 28) / 6);
            const ch = 4 + crop * 14;
            g.beginPath();
            g.moveTo(cx, ry);
            g.lineTo(cx - 3, ry - ch);
            g.lineTo(cx + 3, ry - ch);
            g.closePath();
            g.fill();
          }
        }
      }
      g.fillStyle = '#f2ede2';
      g.font = 'bold 12px system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText('Farm', x + w / 2, y + h - 6);
      return;
    }
    if (b.kind === 'well') {
      g.fillStyle = '#8d8d94';
      g.beginPath();
      g.arc(x + w / 2, y + h / 2, 16, 0, TAU);
      g.fill();
      g.fillStyle = '#2e4a63';
      g.beginPath();
      g.arc(x + w / 2, y + h / 2, 11, 0, TAU);
      g.fill();
      g.strokeStyle = '#6b4a2b';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x + 6, y + 6);
      g.lineTo(x + 6, y - 10);
      g.moveTo(x + w - 6, y + 6);
      g.lineTo(x + w - 6, y - 10);
      g.stroke();
      g.fillStyle = '#a34f22';
      g.beginPath();
      g.moveTo(x - 2, y - 8);
      g.lineTo(x + w / 2, y - 24);
      g.lineTo(x + w + 2, y - 8);
      g.closePath();
      g.fill();
      return;
    }
    // Roofed buildings: walls, pitched roof, door, and a name plate.
    const wall = { hall: '#8a6b3f', workshop: '#7a6a58', storehouse: '#9c7a4a', house: '#a08050', lumber: '#7d5a33', quarry: '#8d8d94' }[b.kind] ?? '#8a6b3f';
    const roof = { hall: '#a34f22', workshop: '#5a4a3a', storehouse: '#7a4a2b', house: '#b0563a', lumber: '#6b4a2b', quarry: '#6f6f77' }[b.kind] ?? '#a34f22';
    g.fillStyle = wall;
    g.beginPath();
    g.roundRect(x, y + 18, w, h - 18, 4);
    g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.3)';
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = roof;
    g.beginPath();
    g.moveTo(x - 6, y + 22);
    g.lineTo(x + w / 2, y - 2);
    g.lineTo(x + w + 6, y + 22);
    g.closePath();
    g.fill();
    g.fillStyle = '#3a2a18';
    g.fillRect(x + w / 2 - 9, y + h - 26, 18, 26);
    g.fillStyle = 'rgba(255,220,120,0.9)';
    g.fillRect(x + 10, y + 30, 12, 12);
    g.fillRect(x + w - 22, y + 30, 12, 12);
    if (b.kind === 'lumber') {
      // A log pile beside the door.
      g.fillStyle = '#6b4a2b';
      for (let i = 0; i < 3; i += 1) {
        g.beginPath();
        g.arc(x + w - 16 - i * 4, y + h - 8 - i * 7, 6, 0, TAU);
        g.fill();
      }
      g.fillStyle = '#d9b380';
      g.beginPath();
      g.arc(x + w - 16, y + h - 8, 4, 0, TAU);
      g.fill();
    }
    if (b.kind === 'storehouse') {
      g.fillStyle = '#6b4a2b';
      g.fillRect(x + 8, y + h - 14, 22, 12);
      g.fillRect(x + w - 30, y + h - 14, 22, 12);
    }
    if (b.kind === 'quarry') {
      g.fillStyle = '#b9b9c0';
      g.beginPath();
      g.arc(x + w - 18, y + h - 12, 7, 0, TAU);
      g.arc(x + 18, y + h - 12, 5, 0, TAU);
      g.fill();
    }
    g.fillStyle = '#f2ede2';
    g.font = 'bold 12px system-ui, sans-serif';
    g.textAlign = 'center';
    g.fillText(b.name, x + w / 2, y + h + 13);
  }

  /** A tiny task icon drawn beside a colonist's name: axe, wheat, hammer or pick. */
  function drawTaskIcon(g, job, x, y) {
    g.save();
    g.translate(x, y);
    g.strokeStyle = '#ffd34d';
    g.fillStyle = '#ffd34d';
    g.lineWidth = 2;
    g.lineCap = 'round';
    if (job === 'woodcutter') {
      g.beginPath();
      g.moveTo(-4, 6);
      g.lineTo(4, -6);
      g.stroke();
      g.beginPath();
      g.moveTo(4, -6);
      g.lineTo(9, -3);
      g.lineTo(6, 1);
      g.closePath();
      g.fill();
    } else if (job === 'farmer') {
      g.beginPath();
      g.moveTo(0, 6);
      g.lineTo(0, -6);
      g.stroke();
      for (const dy of [-6, -2, 2]) {
        g.beginPath();
        g.moveTo(0, dy);
        g.lineTo(-4, dy - 3);
        g.moveTo(0, dy);
        g.lineTo(4, dy - 3);
        g.stroke();
      }
    } else if (job === 'builder') {
      g.beginPath();
      g.moveTo(-3, 6);
      g.lineTo(3, -4);
      g.stroke();
      g.fillRect(0, -8, 8, 5);
    } else {
      g.beginPath();
      g.moveTo(-4, 6);
      g.lineTo(4, -6);
      g.stroke();
      g.beginPath();
      g.moveTo(-6, -4);
      g.quadraticCurveTo(0, -10, 8, -4);
      g.stroke();
    }
    g.restore();
  }

  function drawColonist(g, c, season) {
    const bob = c.state === 'toWork' || c.state === 'toStore' ? Math.sin(c.bob) * 1.5 : 0;
    const swing = c.state === 'work' ? Math.sin(c.swing) * 0.5 : 0;
    g.save();
    g.translate(c.x, c.y + bob);
    // Shadow.
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.beginPath();
    g.ellipse(0, 10 - bob, 9, 3.5, 0, 0, TAU);
    g.fill();
    // Body and head.
    g.fillStyle = c.def.colour;
    g.beginPath();
    g.roundRect(-7, -2, 14, 13, 5);
    g.fill();
    g.strokeStyle = c.def.dark;
    g.lineWidth = 1.5;
    g.stroke();
    g.fillStyle = '#f2c9a0';
    g.beginPath();
    g.arc(0, -7, 6, 0, TAU);
    g.fill();
    g.fillStyle = c.def.dark;
    g.beginPath();
    g.arc(0, -9, 6, Math.PI, TAU);
    g.fill();
    // Tool in hand while working.
    if (c.state === 'work') {
      g.save();
      g.rotate(swing);
      g.strokeStyle = '#5a4632';
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(8, 0);
      g.lineTo(14, -10);
      g.stroke();
      g.fillStyle = '#c9c9cf';
      g.beginPath();
      g.arc(14, -10, 3.5, 0, TAU);
      g.fill();
      g.restore();
    }
    // Carried load on the back.
    if (c.carrying) {
      g.fillStyle = c.carrying === 'wood' ? '#8a6b3f' : c.carrying === 'food' ? '#e8c33c' : '#9a9aa2';
      g.beginPath();
      g.roundRect(-11, -4, 6, 9, 2);
      g.fill();
    }
    g.restore();
    // Name label + task icon, above the colonist.
    const label = `${c.name} · ${c.state === 'work' ? { woodcutter: 'Chopping', farmer: 'Farming', builder: 'Building', miner: 'Mining' }[c.job] : c.state === 'toStore' ? 'Carrying' : c.state === 'toWork' ? 'Walking' : 'Resting'}`;
    g.font = 'bold 12px system-ui, sans-serif';
    const tw = g.measureText(label).width;
    const lx = c.x - tw / 2 - 14;
    const ly = c.y - 34;
    g.fillStyle = 'rgba(17,20,27,0.78)';
    g.beginPath();
    g.roundRect(lx, ly, tw + 28, 16, 8);
    g.fill();
    drawTaskIcon(g, c.job, lx + 10, ly + 8);
    g.fillStyle = '#f2ede2';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText(label, lx + 20, ly + 8.5);
    g.textBaseline = 'alphabetic';
    // Work progress bar.
    if (c.state === 'work') {
      g.fillStyle = 'rgba(17,20,27,0.8)';
      g.fillRect(c.x - 14, c.y - 20, 28, 5);
      g.fillStyle = '#8ac926';
      g.fillRect(c.x - 13, c.y - 19, 26 * (c.workT / 3), 3);
    }
  }

  function drawHud(g, state, season) {
    // Top bar.
    g.fillStyle = 'rgba(17,20,27,0.88)';
    g.fillRect(0, 0, VIEW_W, GROUND_TOP);
    const res = state.resources;
    const items = [
      { label: 'Wood', value: res.wood, colour: '#a97b4f' },
      { label: 'Food', value: res.food, colour: '#e8c33c' },
      { label: 'Stone', value: res.stone, colour: '#b9b9c0' },
      { label: 'Gold', value: res.gold, colour: '#ffd34d' },
    ];
    let x = 16;
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    for (const item of items) {
      g.fillStyle = item.colour;
      g.beginPath();
      g.arc(x + 8, 23, 7, 0, TAU);
      g.fill();
      g.fillStyle = '#f2ede2';
      g.font = 'bold 17px system-ui, sans-serif';
      g.fillText(`${item.label} ${fmtInt(item.value)}`, x + 20, 24);
      x += 20 + g.measureText(`${item.label} ${fmtInt(item.value)}`).width + 26;
    }
    g.textBaseline = 'alphabetic';
    // Day and season, centre, with a day-progress bar.
    const dayLabel = `Day ${state.day} · ${season}`;
    g.textAlign = 'center';
    g.fillStyle = '#ffd34d';
    g.font = 'bold 20px system-ui, sans-serif';
    g.fillText(dayLabel, VIEW_W / 2, 20);
    const barW = 220;
    g.fillStyle = 'rgba(255,255,255,0.18)';
    g.fillRect(VIEW_W / 2 - barW / 2, 30, barW, 6);
    g.fillStyle = '#ffd34d';
    g.fillRect(VIEW_W / 2 - barW / 2, 30, barW * Math.min(1, state.dayT / 24), 6);
    // Hunger warning.
    if (state.resources.food === 0 && !state.over) {
      g.fillStyle = '#ff6b5e';
      g.font = 'bold 15px system-ui, sans-serif';
      g.fillText('NO FOOD — colonists go hungry at dawn!', VIEW_W / 2, 68);
    }
    // Build button.
    g.fillStyle = state.ui.buildOpen ? '#ffd34d' : '#f5a623';
    g.beginPath();
    g.roundRect(BUILD_BUTTON.x, BUILD_BUTTON.y, BUILD_BUTTON.w, BUILD_BUTTON.h, 7);
    g.fill();
    g.fillStyle = '#11141b';
    g.font = 'bold 16px system-ui, sans-serif';
    g.textAlign = 'center';
    g.fillText('Build [B]', BUILD_BUTTON.x + BUILD_BUTTON.w / 2, BUILD_BUTTON.y + 20);
    // Bottom hint.
    g.textAlign = 'center';
    g.fillStyle = 'rgba(242,237,226,0.8)';
    g.font = '13px system-ui, sans-serif';
    g.fillText('B build · 1–4 pick a building · click the map to place it · Space pause · R restart · M mute', VIEW_W / 2, VIEW_H - 26);
  }

  function drawBuildMenu(g, state) {
    const { x, y, w, h } = BUILD_MENU;
    panel(g, x, y, w, h);
    g.textAlign = 'left';
    g.fillStyle = '#ffd34d';
    g.font = 'bold 19px system-ui, sans-serif';
    g.fillText('Build — click a building, then the map', x + 16, y + 28);
    g.fillStyle = '#b9c0c9';
    g.font = '13px system-ui, sans-serif';
    g.fillText('Sella the builder raises it. Esc cancels.', x + 16, y + 48);
    let rowY = y + 62;
    for (const b of BUILDABLES) {
      const afford = Object.entries(b.cost).every(([k, v]) => state.resources[k] >= v);
      const selected = state.ui.selected === b.kind;
      g.fillStyle = selected ? 'rgba(245,166,35,0.28)' : 'rgba(255,255,255,0.06)';
      g.beginPath();
      g.roundRect(x + 10, rowY, w - 20, 56, 7);
      g.fill();
      g.strokeStyle = selected ? '#ffd34d' : 'rgba(255,255,255,0.15)';
      g.lineWidth = selected ? 2 : 1;
      g.stroke();
      g.fillStyle = afford ? '#f2ede2' : '#ff8a7a';
      g.font = 'bold 16px system-ui, sans-serif';
      g.fillText(`[${b.key}] ${b.name}`, x + 22, rowY + 22);
      g.fillStyle = '#b9c0c9';
      g.font = '13px system-ui, sans-serif';
      g.fillText(b.desc, x + 22, rowY + 42);
      const cost = Object.entries(b.cost).map(([k, v]) => `${v} ${k}`).join(' + ');
      g.textAlign = 'right';
      g.fillStyle = afford ? '#ffd34d' : '#ff8a7a';
      g.font = 'bold 14px system-ui, sans-serif';
      g.fillText(cost, x + w - 22, rowY + 22);
      g.textAlign = 'left';
      rowY += 64;
    }
    if (state.ui.message) {
      g.fillStyle = '#8ac926';
      g.font = 'bold 14px system-ui, sans-serif';
      g.fillText(state.ui.message, x + 16, y + h - 14);
    }
  }

  function drawGhost(g, state) {
    const { ghost, ghostOk, selected } = state.ui;
    if (!ghost || !selected) return;
    const def = BUILDABLES.find((b) => b.kind === selected);
    if (!def) return;
    g.fillStyle = ghostOk ? 'rgba(138,201,38,0.4)' : 'rgba(255,80,60,0.4)';
    g.fillRect(ghost.x, ghost.y, def.w, def.h);
    g.strokeStyle = ghostOk ? '#8ac926' : '#ff6b5e';
    g.lineWidth = 2;
    g.strokeRect(ghost.x, ghost.y, def.w, def.h);
    g.fillStyle = '#f2ede2';
    g.font = 'bold 12px system-ui, sans-serif';
    g.textAlign = 'center';
    g.fillText(ghostOk ? `Place ${def.name} — click to build` : 'Cannot build here', ghost.x + def.w / 2, ghost.y - 6);
  }

  function drawTitle(g, state) {
    g.fillStyle = 'rgba(10,12,16,0.5)';
    g.fillRect(0, 0, VIEW_W, VIEW_H);
    panel(g, VIEW_W / 2 - 340, 66, 680, 300);
    g.textAlign = 'center';
    g.fillStyle = '#ffd34d';
    g.font = 'bold 52px system-ui, sans-serif';
    g.fillText('HEARTHWOOD VALE', VIEW_W / 2, 134);
    g.fillStyle = '#f2ede2';
    g.font = 'bold 19px system-ui, sans-serif';
    g.fillText('A tiny colony sim · keep four colonists fed to Day 10', VIEW_W / 2, 172);
    g.fillStyle = '#b9c0c9';
    g.font = '16px system-ui, sans-serif';
    g.fillText('Mira chops wood in the Pinewood, Bram farms the plots,', VIEW_W / 2, 206);
    g.fillText('Torin mines the quarry and Sella builds what you place.', VIEW_W / 2, 230);
    g.fillText('Each dawn eats food and pays gold — two hungry dawns', VIEW_W / 2, 254);
    g.fillText('in a row and the vale falls apart.', VIEW_W / 2, 278);
    g.fillStyle = '#f5a623';
    g.font = 'bold 21px system-ui, sans-serif';
    g.fillText('Press Enter or click to found the vale', VIEW_W / 2, 330);
    g.fillStyle = 'rgba(242,237,226,0.75)';
    g.font = '14px system-ui, sans-serif';
    g.fillText('B build · 1–4 pick a building · click the map to place it · Space pause · R restart', VIEW_W / 2, 356);
  }

  function drawPaused(g) {
    g.fillStyle = 'rgba(10,12,16,0.55)';
    g.fillRect(0, 0, VIEW_W, VIEW_H);
    g.textAlign = 'center';
    g.fillStyle = '#f2ede2';
    g.font = 'bold 44px system-ui, sans-serif';
    g.fillText('PAUSED', VIEW_W / 2, VIEW_H / 2);
    g.font = '17px system-ui, sans-serif';
    g.fillText('Space or P to keep building the vale', VIEW_W / 2, VIEW_H / 2 + 34);
  }

  function drawOver(g, result) {
    g.fillStyle = 'rgba(10,12,16,0.55)';
    g.fillRect(0, 0, VIEW_W, VIEW_H);
    panel(g, VIEW_W / 2 - 310, 64, 620, 300);
    g.textAlign = 'center';
    g.fillStyle = result.won ? '#8ac926' : '#ff6b5e';
    g.font = 'bold 36px system-ui, sans-serif';
    g.fillText(result.won ? 'THE VALE THRIVES!' : 'THE VALE FALTERS', VIEW_W / 2, 122);
    g.fillStyle = '#f2ede2';
    g.font = '17px system-ui, sans-serif';
    g.fillText(result.text, VIEW_W / 2, 156);
    g.fillStyle = '#b9c0c9';
    g.font = '16px system-ui, sans-serif';
    g.fillText(`Reached Day ${result.day} · ${result.buildings} buildings standing`, VIEW_W / 2, 188);
    g.fillText(`Wood ${fmtInt(result.resources.wood)} · Food ${fmtInt(result.resources.food)} · Stone ${fmtInt(result.resources.stone)} · Gold ${fmtInt(result.resources.gold)}`, VIEW_W / 2, 214);
    g.fillStyle = '#f5a623';
    g.font = 'bold 20px system-ui, sans-serif';
    g.fillText('Press R or Enter to found a new vale', VIEW_W / 2, 330);
  }

  return {
    draw(state, screen, info) {
      ctx.clearRect(0, 0, VIEW_W, VIEW_H);
      const scale = Math.min(canvas.width / dpr / VIEW_W, canvas.height / dpr / VIEW_H);
      const ox = (canvas.width / dpr - VIEW_W * scale) / 2;
      const oy = (canvas.height / dpr - VIEW_H * scale) / 2;
      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);
      ctx.drawImage(staticLayer, 0, 0);
      // Season tint over the ground.
      const season = SEASONS[Math.floor((state.day - 1) / 2) % SEASONS.length];
      ctx.fillStyle = SEASON_TINT[season];
      ctx.fillRect(0, GROUND_TOP, VIEW_W, VIEW_H - GROUND_TOP);
      // Buildings, furthest first; colonists sorted by y so nearer ones overlap.
      const buildings = [...state.buildings].sort((a, b) => (a.y - b.y));
      for (const b of buildings) drawBuilding(ctx, b);
      const colonists = [...state.colonists].sort((a, b) => (a.y - b.y));
      for (const c of colonists) drawColonist(ctx, c, season);
      drawGhost(ctx, state);
      drawHud(ctx, state, season);
      if (state.ui.buildOpen && screen === SCREEN_PLAY) drawBuildMenu(ctx, state);
      if (screen === SCREEN_TITLE) drawTitle(ctx, state);
      else if (screen === SCREEN_PAUSED) drawPaused(ctx);
      else if (screen === SCREEN_OVER) drawOver(ctx, info.result ?? state.result);
      ctx.restore();
    },
  };
}

/**
 * Map a pointer position in canvas CSS pixels into view coordinates, undoing
 * the letterbox the renderer applies. Returns null outside the 1280x480 view.
 */
export function toViewCoords(clientX, clientY, canvas) {
  const rect = canvas.getBoundingClientRect();
  const cssW = rect.width;
  const cssH = rect.height;
  const scale = Math.min(cssW / VIEW_W, cssH / VIEW_H);
  const ox = (cssW - VIEW_W * scale) / 2;
  const oy = (cssH - VIEW_H * scale) / 2;
  const x = (clientX - rect.left - ox) / scale;
  const y = (clientY - rect.top - oy) / scale;
  if (x < 0 || y < 0 || x > VIEW_W || y > VIEW_H) return null;
  return { x, y };
}
