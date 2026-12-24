import { site } from './site.js';
import { saved } from '../lib/store.js';

// Shop details as printed in site.js, with anything changed on the admin board laid over them
export const shop = { ...site, ...saved().shop };
