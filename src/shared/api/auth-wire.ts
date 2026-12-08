import type { Profile, Role, Source, Subscription } from './contracts';
import type { Schema } from './schema';

/**
 * Live-corrected wire types for stage 28.
 * OpenAPI still refs Login for token 200; real body is access+refresh.
 * CurrentUser comes from live schema (not yet in redoc codegen).
 */
export type AuthTokenPair = {
  access: string;
  refresh: string;
};

export type ActiveSubscription = {
  id: number;
  source: 'work_ua' | 'robota_ua';
  starts_at: string;
  ends_at: string;
  created_at: string;
};

export type CurrentUser = {
  id: number;
  username: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  is_active?: boolean;
  is_staff?: boolean;
  is_superuser?: boolean;
  date_joined?: string;
  last_login?: string | null;
  groups: string[];
  user_permissions: string[];
  active_subscriptions: ActiveSubscription[];
};

export const authWireSchemas: Record<string, Schema> = {
  AuthTokenPair: {
    type: 'object',
    required: ['access', 'refresh'],
    properties: {
      access: { type: 'string', minLength: 1 },
      refresh: { type: 'string', minLength: 1 },
    },
  },
  ActiveSubscription: {
    type: 'object',
    required: ['created_at', 'ends_at', 'id', 'source', 'starts_at'],
    properties: {
      id: { type: 'integer' },
      source: {
        allOf: [{ $ref: '#/components/schemas/Source45dEnum' }],
      },
      starts_at: { type: 'string' },
      ends_at: { type: 'string' },
      created_at: { type: 'string' },
    },
  },
  CurrentUser: {
    type: 'object',
    required: [
      'active_subscriptions',
      'groups',
      'id',
      'user_permissions',
      'username',
    ],
    properties: {
      id: { type: 'integer' },
      username: {
        type: 'string',
        pattern: '^[\\w.@+-]+$',
        maxLength: 150,
      },
      first_name: { type: 'string', maxLength: 150 },
      last_name: { type: 'string', maxLength: 150 },
      email: {
        oneOf: [
          { type: 'string', maxLength: 254 },
          { type: 'string', maxLength: 0 },
        ],
      },
      is_active: { type: 'boolean' },
      is_staff: { type: 'boolean' },
      is_superuser: { type: 'boolean' },
      date_joined: { type: 'string' },
      last_login: { type: 'string', nullable: true },
      groups: { type: 'array', items: { type: 'string' } },
      user_permissions: { type: 'array', items: { type: 'string' } },
      active_subscriptions: {
        type: 'array',
        items: { $ref: '#/components/schemas/ActiveSubscription' },
      },
    },
  },
};

/** Temporary product role until API exposes explicit role (A01 / D01). */
export function mapCurrentUserRole(user: CurrentUser): Role {
  if (user.is_staff || user.is_superuser) {
    return 'admin';
  }

  return 'client';
}

export function mapCurrentUserProfile(user: CurrentUser): Profile {
  const first = user.first_name?.trim() ?? '';
  const last = user.last_name?.trim() ?? '';
  const displayName = [first, last].filter(Boolean).join(' ') || user.username;

  return {
    id: String(user.id),
    username: user.username,
    displayName,
    role: mapCurrentUserRole(user),
  };
}

const knownSource = (value: ActiveSubscription['source']): Source =>
  value === 'work_ua' ? 'work' : 'robotaua';

/**
 * Stage 31: list from me.active_subscriptions.
 * hasHistory is absent on the wire — never invent D05 history access.
 */
export function mapActiveSubscriptions(
  subscriptions: readonly ActiveSubscription[],
  now: string = new Date().toISOString(),
): Subscription[] {
  const current = Date.parse(now);
  const bySource = new Map<Source, Subscription>();

  for (const item of subscriptions) {
    const source = knownSource(item.source);
    const end = Date.parse(item.ends_at);
    const expired =
      Number.isFinite(end) && Number.isFinite(current) && current > end;
    const next: Subscription = {
      source,
      state: expired ? 'expired' : 'active',
      endsAt: item.ends_at,
      hasHistory: false,
    };
    const previous = bySource.get(source);
    if (!previous) {
      bySource.set(source, next);
      continue;
    }

    const previousEnd = Date.parse(previous.endsAt ?? '');
    if (
      !Number.isFinite(previousEnd) ||
      (Number.isFinite(end) && end > previousEnd)
    ) {
      bySource.set(source, next);
    }
  }

  return [...bySource.values()];
}
