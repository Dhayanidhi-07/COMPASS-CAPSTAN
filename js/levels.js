/**
 * Level definitions for Compass Capstan (G1109).
 */
export const LEVELS = [
  {
    id: 1,
    name: 'SECTOR 01: RED SWELL',
    tip: 'Navigate past the dark reefs and reach Port Capstan before time runs out.',
    hazardsSummary: '6 Dark Reefs • 2 Sea Mines',
    reward: '150 Coins • 120 XP',
    shipAbility: 'Capstan Boost: +15% Turn Stability',
    worldWidth: 1600,
    worldHeight: 1100,
    timeLimit: 90,
    start: {
      x: 240,
      y: 860,
      angleDeg: 45,
    },
    harbor: {
      x: 1340,
      y: 220,
      radius: 44,
      name: 'PORT CAPSTAN',
    },
    routeDotted: true,
    buoys: [
      { x: 380, y: 760, points: 100, tip: 'HEADING TIP: Steer 045° NORTHEAST toward the strait.' },
      { x: 600, y: 630, points: 100, tip: 'HEADING TIP: Watch the cross-current ahead!' },
      { x: 840, y: 490, points: 100, tip: 'HEADING TIP: Thread between the dark reefs.' },
      { x: 1120, y: 360, points: 150, tip: 'HEADING TIP: Port Capstan is dead ahead!' },
    ],
    currents: [
      { x: 660, y: 420, width: 170, height: 110, angleDeg: 90, force: 95 },
      { x: 1000, y: 240, width: 180, height: 110, angleDeg: 135, force: 105 },
    ],
    rocks: [
      { x: 480, y: 720, radius: 34 },
      { x: 640, y: 520, radius: 42 },
      { x: 860, y: 680, radius: 38 },
      { x: 980, y: 400, radius: 46 },
      { x: 1150, y: 560, radius: 32 },
      { x: 520, y: 310, radius: 36 },
    ],
    hazards: [
      { x: 740, y: 610, radius: 22, type: 'mine' },
      { x: 1090, y: 320, radius: 22, type: 'mine' },
    ],
  },
];
