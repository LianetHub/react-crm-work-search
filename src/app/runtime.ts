import {
  apiFetch,
  clearRefreshToken,
  setAccessToken,
} from '@/shared/api/client';
import { createServices } from '@/shared/api/create';

function demoStorage():
  | Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
  | undefined {
  try {
    return sessionStorage;
  } catch {
    return undefined;
  }
}

/** One selection at startup; never switch on HTTP failure. City IDs await Q13. */
export const runtime = createServices(
  import.meta.env.VITE_DATA_MODE,
  apiFetch,
  {},
  () => {
    setAccessToken(null);
    clearRefreshToken();
  },
  demoStorage(),
);
