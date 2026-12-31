import { startStore } from '../scripts/store/start-store.mjs';
import { environment } from './environments/environment.ts';
import { store } from './store.mjs';

startStore({ ...store, ...environment });
