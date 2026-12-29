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

function buildLevel(id) {
  const worldIdx = Math.floor((id - 1) / 5);
  const stage = ((id - 1) % 5) + 1;
  const worldName = WORLDS[worldIdx].name.replace(/^WORLD \d+: /, '');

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
