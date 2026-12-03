// The screenshot scenes behind ?shot=start|play|build|season. Each one plays the
// real colony forward from a fresh vale for a fixed time, so every frame is what a
// real game looks like and the same seed always gives the same frame.
import { STEP } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const PLAY_SECONDS = 30;
const BUILD_SECONDS = 20;
const SEASON_SECONDS = 98; // four full days (24 s each) + 2 s: Day 5, Autumn

/** Set `world` to the named scene and return the screen to draw over it. */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'build' && name !== 'season') {
    return { screen: SCREEN_TITLE };
  }
  const limit = name === 'season' ? SEASON_SECONDS : name === 'build' ? BUILD_SECONDS : PLAY_SECONDS;
  world.start();
  for (let index = 0; index < limit / STEP; index += 1) {
    world.step(STEP);
    if (world.state.over) break;
  }
  if (world.state.over) return { screen: SCREEN_OVER };
  if (name === 'build') {
    // Open the build menu with a Farm Plot picked, ghosted over free grass.
    world.state.ui.buildOpen = true;
    world.state.ui.selected = 'farm';
    world.state.ui.ghost = { x: 590, y: 300 };
    world.state.ui.ghostOk = world.placementOk('farm', 590, 300);
    return { screen: SCREEN_PLAY };
  }
  return { screen: SCREEN_PLAY };
}
