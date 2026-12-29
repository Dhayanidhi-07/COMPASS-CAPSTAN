/**
 * Four playable ships for Compass Capstan (G1109).
 */
export const SHIPS = [
  {
    id: 'classic-explorer',
    name: 'CLASSIC EXPLORER',
    cost: 0,
    hull: 3,
    maxSpeed: 125,
    turnSpeed: 2.4,
    ability: 'Capstan Boost',
    color: '#f8fafc',
    accent: '#e63946',
  },
  {
    id: 'red-corsair',
    name: 'RED CORSAIR',
    cost: 120,
    hull: 3,
    maxSpeed: 165,
    turnSpeed: 2.9,
    ability: 'Corsair Surge',
    color: '#fca5a5',
    accent: '#d92638',
  },
  {
    id: 'iron-bulwark',
    name: 'IRON BULWARK',
    cost: 220,
    hull: 4,
    maxSpeed: 115,
    turnSpeed: 2.0,
    ability: 'Iron Aegis',
    color: '#cbd5e1',
    accent: '#3b82f6',
  },
  {
    id: 'sovereign-galleon',
    name: 'SOVEREIGN GALLEON',
    cost: 360,
    hull: 5,
    maxSpeed: 155,
    turnSpeed: 2.6,
    ability: 'Royal Broadside',
    color: '#fef08a',
    accent: '#f59e0b',
  },
];
