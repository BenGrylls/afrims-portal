import * as migration_20261211_013542 from './20261211_013542';
import * as migration_20261211_124312_about_blocks from './20261211_124312_about_blocks';
import * as migration_20261212_065416_lab_services from './20261212_065416_lab_services';
import * as migration_20261214_024948_hero_slides_contact_hours from './20261214_024948_hero_slides_contact_hours';
import * as migration_20261214_074420_news_event_dates_album from './20261214_074420_news_event_dates_album';

export const migrations = [
  {
    up: migration_20261211_013542.up,
    down: migration_20261211_013542.down,
    name: '20261211_013542',
  },
  {
    up: migration_20261211_124312_about_blocks.up,
    down: migration_20261211_124312_about_blocks.down,
    name: '20261211_124312_about_blocks',
  },
  {
    up: migration_20261212_065416_lab_services.up,
    down: migration_20261212_065416_lab_services.down,
    name: '20261212_065416_lab_services',
  },
  {
    up: migration_20261214_024948_hero_slides_contact_hours.up,
    down: migration_20261214_024948_hero_slides_contact_hours.down,
    name: '20261214_024948_hero_slides_contact_hours',
  },
  {
    up: migration_20261214_074420_news_event_dates_album.up,
    down: migration_20261214_074420_news_event_dates_album.down,
    name: '20261214_074420_news_event_dates_album'
  },
];
