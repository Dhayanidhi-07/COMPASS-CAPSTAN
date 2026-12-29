/**
 * 6 Worlds x 5 Levels = 30 Levels for Compass Capstan (G1109).
 */
export const WORLDS = [
  { id: 1, name: 'WORLD 1: RED SWELL' },
  { id: 2, name: 'WORLD 2: IRON STRAIT' },
  { id: 3, name: 'WORLD 3: STORM ARCHIPELAGO' },
  { id: 4, name: 'WORLD 4: MAELSTROM TRENCH' },
  { id: 5, name: 'WORLD 5: MIRAGE SEA' },
  { id: 6, name: 'WORLD 6: CAPSTAN ABYSS' },
];

const CAMPAIGN_LEVELS_1_TO_5 = {
  1: {
    name: 'SECTOR 01: MAIDEN VOYAGE',
    tip: 'Follow the dotted route, collect gold star buoys, and dock at Port Capstan.',
    hazardsSummary: 'Dark Reefs • Calm Waters',
    reward: '150 Coins • 120 XP',
    worldWidth: 1500,
    worldHeight: 1000,
    timeLimit: 90,
    start: { x: 220, y: 780, angleDeg: 45 },
    harbor: { x: 1260, y: 220, radius: 44, name: 'PORT CAPSTAN' },
    routeDotted: true,
    buoys: [
      { x: 380, y: 660, points: 100, tip: 'HEADING TIP: Steer 045° NORTHEAST toward the strait.' },
      { x: 640, y: 520, points: 100, tip: 'HEADING TIP: Thread cleanly between the dark reefs.' },
      { x: 960, y: 380, points: 150, tip: 'HEADING TIP: Port Capstan is dead ahead!' },
    ],
    chests: [{ x: 520, y: 740, coins: 40, points: 150 }],
    currents: [],
    whirlpools: [],
    storms: [],
    fakeHarbors: [],
    rocks: [
      { x: 460, y: 560, radius: 34 },
      { x: 760, y: 580, radius: 40 },
      { x: 880, y: 320, radius: 36 },
      { x: 1060, y: 500, radius: 34 },
    ],
    hazards: [],
  },
  2: {
    name: 'SECTOR 02: CRIMSON REEF',
    tip: 'Watch for red mines, bar hazards, and dashed sea currents.',
    hazardsSummary: 'Mines • Red Bars • Currents',
    reward: '180 Coins • 150 XP',
    worldWidth: 1600,
    worldHeight: 1100,
    timeLimit: 85,
    start: { x: 240, y: 860, angleDeg: 45 },
    harbor: { x: 1340, y: 220, radius: 44, name: 'PORT CAPSTAN' },
    routeDotted: false,
    buoys: [
      { x: 420, y: 720, points: 100 },
      { x: 760, y: 540, points: 120 },
      { x: 1100, y: 360, points: 150 },
    ],
    chests: [{ x: 940, y: 680, coins: 50, points: 180 }],
    currents: [
      { x: 620, y: 460, width: 170, height: 110, angleDeg: 90, force: 95 },
    ],
    whirlpools: [],
    storms: [],
    fakeHarbors: [],
    rocks: [
      { x: 480, y: 720, radius: 34 },
      { x: 660, y: 640, radius: 38 },
      { x: 980, y: 400, radius: 42 },
    ],
    hazards: [
      { type: 'mine', x: 740, y: 610, radius: 14 },
      { type: 'mine', x: 540, y: 440, radius: 14, patrol: { x1: 480, y1: 440, x2: 680, y2: 440, speed: 75 } },
      { type: 'bar', x: 840, y: 380, length: 96, thickness: 12, angleDeg: 35 },
      { type: 'bar', x: 1160, y: 420, length: 88, thickness: 12, angleDeg: -25 },
    ],
  },
  3: {
    name: 'SECTOR 03: THE CRIMSON STORM',
    tip: 'Time the orange rotating barriers and brave the lightning storm.',
    hazardsSummary: 'Storms • Rotating Barriers • Mines',
    reward: '220 Coins • 180 XP',
    worldWidth: 1700,
    worldHeight: 1150,
    timeLimit: 85,
    start: { x: 240, y: 900, angleDeg: 45 },
    harbor: { x: 1420, y: 220, radius: 44, name: 'PORT CAPSTAN' },
    routeDotted: false,
    buoys: [
      { x: 460, y: 760, points: 120 },
      { x: 860, y: 520, points: 140 },
      { x: 1200, y: 340, points: 160 },
    ],
    chests: [{ x: 640, y: 360, coins: 60, points: 200 }],
    currents: [
      { x: 660, y: 500, width: 180, height: 110, angleDeg: 135, force: 100 },
    ],
    whirlpools: [],
    storms: [{ x: 720, y: 240, width: 360, height: 260 }],
    fakeHarbors: [],
    rocks: [
      { x: 520, y: 680, radius: 36 },
      { x: 1040, y: 480, radius: 42 },
    ],
    hazards: [
      { type: 'mine', x: 920, y: 540, radius: 14, patrol: { x1: 920, y1: 460, x2: 920, y2: 640, speed: 75 } },
      { type: 'rotator', x: 700, y: 580, length: 125, thickness: 12, angularSpeed: 1.15, initialAngleDeg: 0 },
      { type: 'rotator', x: 1120, y: 380, length: 130, thickness: 12, angularSpeed: -1.35, initialAngleDeg: 45 },
    ],
  },
  4: {
    name: 'SECTOR 04: ABYSS OF DECEPTION',
    tip: 'Avoid Maelstroms and ignore Mirage Port & False Light decoys.',
    hazardsSummary: 'Maelstroms • Fake Harbors • Storms',
    reward: '260 Coins • 220 XP',
    worldWidth: 1800,
    worldHeight: 1200,
    timeLimit: 90,
    start: { x: 240, y: 940, angleDeg: 45 },
    harbor: { x: 1520, y: 220, radius: 44, name: 'PORT CAPSTAN' },
    routeDotted: false,
    buoys: [
      { x: 520, y: 760, points: 140 },
      { x: 920, y: 560, points: 160 },
      { x: 1280, y: 360, points: 180 },
    ],
    chests: [{ x: 1040, y: 740, coins: 75, points: 220 }],
    currents: [
      { x: 700, y: 440, width: 180, height: 110, angleDeg: 90, force: 105 },
    ],
    whirlpools: [
      { x: 520, y: 540, radius: 120, pullStrength: 225 },
      { x: 1160, y: 660, radius: 125, pullStrength: 235 },
    ],
    storms: [{ x: 820, y: 220, width: 320, height: 240 }],
    fakeHarbors: [
      { x: 580, y: 220, radius: 44, name: 'MIRAGE PORT' },
      { x: 1320, y: 860, radius: 44, name: 'FALSE LIGHT' },
    ],
    rocks: [
      { x: 640, y: 720, radius: 38 },
      { x: 1020, y: 420, radius: 44 },
    ],
    hazards: [
      { type: 'mine', x: 780, y: 620, radius: 14 },
      { type: 'rotator', x: 920, y: 480, length: 125, thickness: 12, angularSpeed: 1.25, initialAngleDeg: 20 },
    ],
  },
  5: {
    name: 'SECTOR 05: THE FINAL TEMPEST',
    tip: 'Long voyage! Survive all hazards and reach Zero Mercy Citadel.',
    hazardsSummary: 'All Hazards • Long Voyage',
    reward: '400 Coins • 350 XP',
    worldWidth: 2600,
    worldHeight: 1600,
    timeLimit: 135,
    start: { x: 240, y: 1340, angleDeg: 45 },
    harbor: { x: 2320, y: 240, radius: 48, name: 'ZERO MERCY CITADEL' },
    routeDotted: false,
    buoys: [
      { x: 580, y: 1120, points: 150 },
      { x: 1020, y: 880, points: 180 },
      { x: 1480, y: 640, points: 200 },
      { x: 1920, y: 420, points: 250 },
    ],
    chests: [
      { x: 780, y: 1200, coins: 80, points: 250 },
      { x: 1640, y: 860, coins: 100, points: 300 },
    ],
    currents: [
      { x: 760, y: 860, width: 200, height: 120, angleDeg: 90, force: 110 },
      { x: 1540, y: 480, width: 220, height: 120, angleDeg: 135, force: 115 },
    ],
    whirlpools: [
      { x: 640, y: 780, radius: 125, pullStrength: 235 },
      { x: 1380, y: 760, radius: 130, pullStrength: 245 },
      { x: 1960, y: 620, radius: 125, pullStrength: 240 },
    ],
    storms: [
      { x: 960, y: 420, width: 380, height: 280 },
      { x: 1720, y: 260, width: 360, height: 260 },
    ],
    fakeHarbors: [
      { x: 840, y: 320, radius: 44, name: 'MIRAGE PORT' },
      { x: 2080, y: 980, radius: 44, name: 'FALSE LIGHT' },
    ],
    rocks: [
      { x: 520, y: 1020, radius: 38 },
      { x: 920, y: 960, radius: 44 },
      { x: 1280, y: 540, radius: 42 },
      { x: 1760, y: 580, radius: 40 },
      { x: 2040, y: 360, radius: 36 },
    ],
    hazards: [
      { type: 'mine', x: 740, y: 1020, radius: 14 },
      { type: 'mine', x: 1140, y: 740, radius: 14, patrol: { x1: 1040, y1: 740, x2: 1260, y2: 740, speed: 85 } },
      { type: 'mine', x: 1840, y: 480, radius: 14, patrol: { x1: 1840, y1: 380, x2: 1840, y2: 580, speed: 80 } },
      { type: 'bar', x: 1120, y: 600, length: 100, thickness: 12, angleDeg: 30 },
      { type: 'bar', x: 1620, y: 380, length: 96, thickness: 12, angleDeg: -30 },
      { type: 'rotator', x: 880, y: 780, length: 130, thickness: 12, angularSpeed: 1.25, initialAngleDeg: 0 },
      { type: 'rotator', x: 1520, y: 620, length: 135, thickness: 12, angularSpeed: -1.45, initialAngleDeg: 45 },
      { type: 'rotator', x: 2060, y: 440, length: 130, thickness: 12, angularSpeed: 1.5, initialAngleDeg: 90 },
    ],
  },
};

function buildLevel(id) {
  const worldIdx = Math.floor((id - 1) / 5);
  const stage = ((id - 1) % 5) + 1;
  const worldName = WORLDS[worldIdx].name.replace(/^WORLD \d+: /, '');

  if (CAMPAIGN_LEVELS_1_TO_5[id]) {
    return {
      id,
      worldId: worldIdx + 1,
      shipAbility: 'Capstan Boost: Emergency Speed & Shield',
      ...CAMPAIGN_LEVELS_1_TO_5[id],
    };
  }

  return {
    id,
    worldId: worldIdx + 1,
    name: `SECTOR ${String(id).padStart(2, '0')}: ${worldName} ${stage}`,
    tip:
      id === 1
        ? 'Navigate past the dark reefs and reach Port Capstan before time runs out.'
        : `Clear ${worldName} Stage ${stage} and dock at the green harbor.`,
    hazardsSummary: `${5 + stage} Reefs • ${2 + worldIdx} Hazards`,
    reward: `${120 + id * 15} Coins • ${100 + id * 10} XP`,
    shipAbility: 'Capstan Boost: Emergency Speed & Shield',
    worldWidth: 1600,
    worldHeight: 1100,
    timeLimit: Math.max(55, 95 - worldIdx * 5 - stage * 2),
    start: { x: 240, y: 860, angleDeg: 45 },
    harbor: { x: 1340, y: 220, radius: 44, name: 'PORT CAPSTAN' },
    routeDotted: id === 1,
    buoys: [
      { x: 380, y: 760, points: 100, tip: id === 1 ? 'HEADING TIP: Steer 045° NORTHEAST toward the strait.' : null },
      { x: 600, y: 630, points: 100, tip: id === 1 ? 'HEADING TIP: Watch the cross-current ahead!' : null },
      { x: 840, y: 490, points: 100, tip: id === 1 ? 'HEADING TIP: Thread between the dark reefs.' : null },
      { x: 1120, y: 360, points: 150, tip: id === 1 ? 'HEADING TIP: Port Capstan is dead ahead!' : null },
    ],
    chests: [
      { x: 510, y: 820, coins: 40 + worldIdx * 10, points: 150 },
      { x: 960, y: 660, coins: 60 + worldIdx * 10, points: 200 },
    ],
    currents: [
      { x: 660, y: 420, width: 170, height: 110, angleDeg: 90, force: 90 + worldIdx * 10 },
      { x: 1000, y: 240, width: 180, height: 110, angleDeg: 135, force: 100 + worldIdx * 10 },
    ],
    whirlpools:
      worldIdx >= 1 || id === 1
        ? [
            { x: 460, y: 540, radius: 115, pullStrength: 210 + worldIdx * 12 },
            { x: 1120, y: 690, radius: 125, pullStrength: 220 + worldIdx * 12 },
          ]
        : [],
    storms: worldIdx >= 2 || id === 1 ? [{ x: 740, y: 200, width: 320, height: 240 }] : [],
    fakeHarbors:
      worldIdx >= 3 || id === 1
        ? [
            { x: 580, y: 220, radius: 44, name: 'MIRAGE PORT' },
            { x: 1220, y: 820, radius: 44, name: 'FALSE LIGHT' },
          ]
        : [],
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
      { type: 'mine', x: 540, y: 440, radius: 14, patrol: { x1: 480, y1: 440, x2: 680, y2: 440, speed: 70 + worldIdx * 12 } },
      { type: 'mine', x: 920, y: 540, radius: 14, patrol: { x1: 920, y1: 480, x2: 920, y2: 640, speed: 65 + worldIdx * 10 } },
      { type: 'bar', x: 780, y: 360, length: 96, thickness: 12, angleDeg: 35 },
      { type: 'bar', x: 1180, y: 420, length: 88, thickness: 12, angleDeg: -25 },
      { type: 'rotator', x: 690, y: 550, length: 120, thickness: 12, angularSpeed: (1.0 + worldIdx * 0.2) * (stage % 2 === 0 ? -1 : 1), initialAngleDeg: 0 },
      { type: 'rotator', x: 1030, y: 450, length: 130, thickness: 12, angularSpeed: -(1.25 + worldIdx * 0.2), initialAngleDeg: 45 },
    ],
  };
}

export const LEVELS = Array.from({ length: 30 }, (_, i) => buildLevel(i + 1));
