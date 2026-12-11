import * as migration_20261211_013542 from './20261211_013542';
import * as migration_20261211_121430 from './20261211_121430';

export const migrations = [
  {
    up: migration_20261211_013542.up,
    down: migration_20261211_013542.down,
    name: '20261211_013542',
  },
  {
    up: migration_20261211_121430.up,
    down: migration_20261211_121430.down,
    name: '20261211_121430'
  },
];
