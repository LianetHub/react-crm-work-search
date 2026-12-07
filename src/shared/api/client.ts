import { apiBaseUrl } from './env';

const REFRESH_STORAGE_KEY = 'crm-refresh';
const TOKEN_PATH = '/api/v1/token/';
const REFRESH_PATH = '/api/v1/token/refresh/';

let accessToken: string | null = null;
let refreshTask: Promise<boolean> | null = null;
let onSessionLost: (() => void) | null = null;
let sessionGeneration = 0;
let sessionLost = false;

export function setAccessToken(token: string | null): void {
  // An explicit login/logout supersedes every request from the prior session.
  sessionGeneration += 1;
  refreshTask = null;
  sessionLost = token === null;
  accessToken = token;
}

export function setSessionLostHandler(handler: (() => void) | null): void {
  onSessionLost = handler;
}

export function readRefreshToken(): string | null {
  if (import.meta.env.VITE_DATA_MODE === 'mock') {
    return null;
  }

  return localStorage.getItem(REFRESH_STORAGE_KEY);
}

export function writeRefreshToken(token: string): void {
  if (import.meta.env.VITE_DATA_MODE === 'mock') {
    throw new Error('В деморежиме настоящая сессия недоступна');
  }

  localStorage.setItem(REFRESH_STORAGE_KEY, token);
}

export function clearRefreshToken(): void {
  if (import.meta.env.VITE_DATA_MODE === 'mock') {
    return;
  }

  localStorage.removeItem(REFRESH_STORAGE_KEY);
}

export function refreshAccess(): Promise<boolean> {
  if (!refreshTask) {
    const task = requestNewAccess(sessionGeneration).finally(() => {
      if (refreshTask === task) {
        refreshTask = null;
      }
    });
    refreshTask = task;
  }

  return refreshTask;
}

export async function apiFetch(
  path: string,
  init?: RequestInit,
): Promise<Response> {
  if (import.meta.env.VITE_DATA_MODE === 'mock') {
    throw new Error('HTTP отключён в деморежиме: используйте сервисы');
  }

  return request(path, init, false);
}

async function request(
  path: string,
  init: RequestInit | undefined,
  retried: boolean,
): Promise<Response> {
  const generation = sessionGeneration;
  const tokenAtSend = accessToken;
  const headers = new Headers(init?.headers);

  if (accessToken && !isAuthPath(path)) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  if (typeof init?.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${apiBaseUrl}${path}`, { ...init, headers });

  if (response.status !== 401 || isAuthPath(path)) {
    return response;
  }

  if (generation !== sessionGeneration) {
    return response;
  }

  if (retried) {
    notifySessionLost(generation);
    return response;
  }

  // A concurrent refresh may already have finished before this 401 arrived.
  if (accessToken && accessToken !== tokenAtSend) {
    return request(path, init, true);
  }

  let refreshed = false;
  try {
    refreshed = await refreshAccess();
  } catch {
    refreshed = false;
  }

  if (generation !== sessionGeneration) {
    return response;
  }

  if (!refreshed) {
    notifySessionLost(generation);
    return response;
  }

  return request(path, init, true);
}

async function requestNewAccess(generation: number): Promise<boolean> {
  const refresh = readRefreshToken();
  if (!refresh) {
    return false;
  }

  const response = await fetch(`${apiBaseUrl}${REFRESH_PATH}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  });

  if (!response.ok) {
    return false;
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    return false;
  }

  if (typeof body !== 'object' || body === null) {
    return false;
  }

  const access = (body as Record<string, unknown>).access;
  if (typeof access !== 'string' || access === '') {
    return false;
  }

  if (generation !== sessionGeneration || refresh !== readRefreshToken()) {
    return false;
  }

  accessToken = access;
  return true;
}

function notifySessionLost(generation: number): void {
  if (generation !== sessionGeneration || sessionLost) {
    return;
  }

  accessToken = null;
  clearRefreshToken();
  sessionGeneration += 1;
  sessionLost = true;
  refreshTask = null;
  onSessionLost?.();
}

function isAuthPath(path: string): boolean {
  return path === TOKEN_PATH || path === REFRESH_PATH;
}
