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
    chests: [
      { x: 510, y: 820, coins: 40, points: 150 },
      { x: 960, y: 660, coins: 60, points: 200 },
    ],
    currents: [
      { x: 660, y: 420, width: 170, height: 110, angleDeg: 90, force: 95 },
      { x: 1000, y: 240, width: 180, height: 110, angleDeg: 135, force: 105 },
    ],
    whirlpools: [
      { x: 460, y: 540, radius: 115, pullStrength: 220 },
      { x: 1120, y: 690, radius: 125, pullStrength: 230 },
    ],
    storms: [
      { x: 740, y: 200, width: 320, height: 240 },
    ],
    fakeHarbors: [
      { x: 580, y: 220, radius: 44, name: 'MIRAGE PORT' },
      { x: 1220, y: 820, radius: 44, name: 'FALSE LIGHT' },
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
      { type: 'mine', x: 740, y: 610, radius: 14 },
      { type: 'mine', x: 1090, y: 320, radius: 14 },
      {
        type: 'mine',
        x: 540,
        y: 440,
        radius: 14,
        patrol: { x1: 480, y1: 440, x2: 680, y2: 440, speed: 75 },
      },
      {
        type: 'mine',
        x: 920,
        y: 540,
        radius: 14,
        patrol: { x1: 920, y1: 480, x2: 920, y2: 640, speed: 65 },
      },
      { type: 'bar', x: 780, y: 360, length: 96, thickness: 12, angleDeg: 35 },
      { type: 'bar', x: 1180, y: 420, length: 88, thickness: 12, angleDeg: -25 },
      { type: 'rotator', x: 690, y: 550, length: 120, thickness: 12, angularSpeed: 1.1, initialAngleDeg: 0 },
      { type: 'rotator', x: 1030, y: 450, length: 130, thickness: 12, angularSpeed: -1.35, initialAngleDeg: 45 },
    ],
  },
];
