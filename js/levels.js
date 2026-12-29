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
