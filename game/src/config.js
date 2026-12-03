// Hearthwood Vale — configuration. All tuning in one place.
export const STEP = 1 / 60;
export const VIEW_W = 1280;
export const VIEW_H = 480;
export const WIN_DAY = 10;
export const DAY_SECONDS = 24; // one in-game day, in real seconds
export const DAYS_PER_SEASON = 2;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const WALK_SPEED = 58; // px/s
export const WORK_SECONDS = 3; // one work cycle at a job site

/** The ground the map sits on: the HUD bar is drawn over the top of it. */
export const GROUND_TOP = 46;

/** Starting resources. */
export const START_RESOURCES = { wood: 20, food: 30, stone: 10, gold: 5 };

/** What a dawn costs and pays: each colonist eats 1 food; the workshop sells crafts. */
export const DAWN = {
  foodPerColonist: 1,
  goldPerWorkshop: 2,
  goldPerHouse: 1,
  /** Consecutive hungry dawns before the colony collapses. */
  starveLimit: 2,
};

/** Buildings the colony starts with (x, y, w, h in world pixels). */
export const START_BUILDINGS = [
  { kind: 'hall', name: 'Timber Hall', x: 290, y: 96, w: 150, h: 92 },
  { kind: 'workshop', name: 'Workshop', x: 560, y: 100, w: 128, h: 84 },
  { kind: 'storehouse', name: 'Storehouse', x: 756, y: 96, w: 140, h: 92 },
  { kind: 'house', name: 'Cottage', x: 952, y: 268, w: 74, h: 62 },
  { kind: 'house', name: 'Cottage', x: 1046, y: 268, w: 74, h: 62 },
  { kind: 'farm', name: 'Farm Plot', x: 296, y: 292, w: 118, h: 66 },
  { kind: 'farm', name: 'Farm Plot', x: 432, y: 292, w: 118, h: 66 },
  { kind: 'well', name: 'Well', x: 470, y: 226, w: 44, h: 44 },
];

/** The forest (wood), the quarry (stone) and the pond, as rectangles. */
export const FOREST = { x: 16, y: 76, w: 148, h: 372 };
export const QUARRY = { x: 1140, y: 76, w: 124, h: 132 };
export const POND = { x: 1040, y: 356, w: 224, h: 108 };

/** What the build menu offers: cost, size, and what it does once built. */
export const BUILDABLES = [
  { kind: 'farm', name: 'Farm Plot', key: '1', cost: { wood: 10 }, w: 118, h: 66,
    desc: 'Bram harvests +1 Food per trip.' },
  { kind: 'lumber', name: 'Lumber Camp', key: '2', cost: { wood: 15, stone: 5 }, w: 110, h: 76,
    desc: 'Mira brings home +2 Wood per trip.' },
  { kind: 'quarry', name: 'Quarry Pit', key: '3', cost: { wood: 10, stone: 10 }, w: 110, h: 76,
    desc: 'Torin brings home +2 Stone per trip.' },
  { kind: 'house', name: 'Cottage', key: '4', cost: { wood: 20, stone: 10 }, w: 74, h: 62,
    desc: 'A warm home: +1 Gold each dawn.' },
];

/** The four colonists: job, colour, home spot and work site. */
export const COLONISTS = [
  { name: 'Mira', job: 'woodcutter', colour: '#e07840', dark: '#a34f22',
    home: [330, 210], site: [96, 250], carry: 'wood', yield: 4 },
  { name: 'Bram', job: 'farmer', colour: '#7fb069', dark: '#4d7a3d',
    home: [360, 210], site: [355, 325], carry: 'food', yield: 5 },
  { name: 'Sella', job: 'builder', colour: '#6a8caf', dark: '#40628a',
    home: [620, 210], site: [620, 210], carry: 'stone', yield: 3 },
  { name: 'Torin', job: 'miner', colour: '#b08968', dark: '#7d5f43',
    home: [820, 210], site: [1200, 140], carry: 'stone', yield: 3 },
];

export const JOB_VERB = {
  woodcutter: 'Chopping',
  farmer: 'Farming',
  builder: 'Building',
  miner: 'Mining',
};

/** Storehouse door, where every carried load is dropped off. */
export const STOREHOUSE_DOOR = { x: 826, y: 200 };
