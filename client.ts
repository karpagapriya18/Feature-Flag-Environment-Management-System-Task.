import { DashboardData, Environment, FeatureFlag } from '../types';

type User = { id: number; email: string; full_name: string; role: string; is_active: boolean };
type Audit = { id: number; action: string; entity_type: string; entity_id?: number; created_at: string; before_json?: object | null; after_json?: object | null };
type ApiOptions = { params?: Record<string, string | number | undefined> };

const storeKey = 'launchdeck_frontend_only_state';
const now = () => new Date().toISOString();

const initialEnvironments: Environment[] = [
  { id: 1, name: 'Development', slug: 'development', description: 'Engineering sandbox for early feature checks.', is_protected: false, created_at: now() },
  { id: 2, name: 'Testing', slug: 'testing', description: 'QA and UAT validation before release.', is_protected: false, created_at: now() },
  { id: 3, name: 'Production', slug: 'production', description: 'Customer-facing live environment.', is_protected: true, created_at: now() }
];

const initialFlags: FeatureFlag[] = [
  {
    id: 1,
    key: 'checkout.smart-discounts',
    name: 'Smart Checkout Discounts',
    description: 'Controls personalized discount suggestions at checkout.',
    enabled: true,
    starts_at: null,
    ends_at: null,
    created_at: now(),
    updated_at: now(),
    rollouts: [
      { id: 1, environment_id: 1, enabled: true, percentage: 100, config_json: { variant: 'fast' }, environment: initialEnvironments[0] },
      { id: 2, environment_id: 2, enabled: true, percentage: 60, config_json: { variant: 'balanced' }, environment: initialEnvironments[1] },
      { id: 3, environment_id: 3, enabled: true, percentage: 25, config_json: { variant: 'careful' }, environment: initialEnvironments[2] }
    ],
    assignments: [{ id: 1, environment_id: 3, user_identifier: 'vip-user-1001', enabled: true, environment: initialEnvironments[2] }]
  },
  {
    id: 2,
    key: 'profile.security-center',
    name: 'Security Center',
    description: 'New account safety settings page.',
    enabled: false,
    starts_at: null,
    ends_at: null,
    created_at: now(),
    updated_at: now(),
    rollouts: [{ id: 4, environment_id: 1, enabled: false, percentage: 0, environment: initialEnvironments[0] }],
    assignments: []
  },
  {
    id: 3,
    key: 'search.quick-preview',
    name: 'Quick Search Preview',
    description: 'Preview matching records directly from search results.',
    enabled: true,
    starts_at: null,
    ends_at: null,
    created_at: now(),
    updated_at: now(),
    rollouts: [
      { id: 5, environment_id: 1, enabled: true, percentage: 100, environment: initialEnvironments[0] },
      { id: 6, environment_id: 2, enabled: true, percentage: 40, environment: initialEnvironments[1] },
      { id: 7, environment_id: 3, enabled: true, percentage: 10, environment: initialEnvironments[2] }
    ],
    assignments: []
  }
];

const initialUsers: User[] = [
  { id: 1, email: 'admin@launchdeck.local', full_name: 'LaunchDeck Admin', role: 'admin', is_active: true },
  { id: 2, email: 'viewer@launchdeck.local', full_name: 'Read Only Viewer', role: 'viewer', is_active: true },
  { id: 3, email: 'release.manager@launchdeck.local', full_name: 'Release Manager', role: 'manager', is_active: true }
];

type State = {
  environments: Environment[];
  flags: FeatureFlag[];
  users: User[];
  audits: Audit[];
  events: { key: string; environment: string; enabled: boolean; reason: string; created_at: string }[];
};

const initialState: State = {
  environments: initialEnvironments,
  flags: initialFlags,
  users: initialUsers,
  audits: [{ id: 1, action: 'seeded_demo_data', entity_type: 'system', entity_id: 1, created_at: now(), before_json: null, after_json: { mode: 'frontend-only' } }],
  events: [
    { key: 'checkout.smart-discounts', environment: 'production', enabled: true, reason: 'user_assignment', created_at: now() },
    { key: 'search.quick-preview', environment: 'testing', enabled: true, reason: 'percentage_rollout', created_at: now() }
  ]
};

function loadState(): State {
  const saved = localStorage.getItem(storeKey);
  return saved ? JSON.parse(saved) : structuredClone(initialState);
}

function saveState(state: State) {
  localStorage.setItem(storeKey, JSON.stringify(state));
}

function response<T>(data: unknown) {
  return Promise.resolve({ data: data as T });
}

function audit(state: State, action: string, entityType: string, entityId?: number, afterJson?: object) {
  state.audits.unshift({
    id: Math.max(0, ...state.audits.map((item) => item.id)) + 1,
    action,
    entity_type: entityType,
    entity_id: entityId,
    created_at: now(),
    before_json: null,
    after_json: afterJson || null
  });
}

function bucket(key: string, environment: string, userIdentifier: string) {
  let hash = 0;
  `${key}:${environment}:${userIdentifier || 'anonymous'}`.split('').forEach((char) => {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  });
  return hash % 100;
}

function evaluate(state: State, key: string, environment: string, userIdentifier = '') {
  const flag = state.flags.find((item) => item.key === key);
  if (!flag) return { key, environment, user_identifier: userIdentifier, enabled: false, reason: 'flag_not_found', config: null };
  if (!flag.enabled) return { key, environment, user_identifier: userIdentifier, enabled: false, reason: 'flag_disabled_globally', config: null };

  const env = state.environments.find((item) => item.slug === environment);
  if (!env) return { key, environment, user_identifier: userIdentifier, enabled: false, reason: 'environment_not_found', config: null };

  const assignment = flag.assignments.find((item) => item.environment_id === env.id && item.user_identifier === userIdentifier);
  if (assignment) return { key, environment, user_identifier: userIdentifier, enabled: assignment.enabled, reason: 'user_assignment', config: null };

  const rollout = flag.rollouts.find((item) => item.environment_id === env.id);
  if (!rollout || !rollout.enabled) return { key, environment, user_identifier: userIdentifier, enabled: false, reason: 'environment_rollout_disabled', config: null };

  const enabled = bucket(key, environment, userIdentifier) < rollout.percentage;
  return {
    key,
    environment,
    user_identifier: userIdentifier,
    enabled,
    reason: enabled ? 'percentage_rollout' : 'outside_rollout_percentage',
    config: rollout.config_json || null
  };
}

function dashboard(state: State): DashboardData {
  const active = state.flags.filter((flag) => flag.enabled).length;
  const rolloutValues = state.flags.flatMap((flag) => flag.rollouts.map((rollout) => rollout.percentage));
  return {
    active_features: active,
    disabled_features: state.flags.length - active,
    total_features: state.flags.length,
    average_rollout: rolloutValues.length ? Math.round(rolloutValues.reduce((sum, value) => sum + value, 0) / rolloutValues.length) : 0,
    environment_summary: state.environments.map((env) => {
      const rollouts = state.flags.flatMap((flag) => flag.rollouts).filter((rollout) => rollout.environment_id === env.id);
      const average = rollouts.length ? rollouts.reduce((sum, rollout) => sum + rollout.percentage, 0) / rollouts.length : 0;
      return { name: env.name, rollouts: rollouts.length, average_percentage: Math.round(average) };
    }),
    usage: state.flags.map((flag) => ({ key: flag.key, events: state.events.filter((event) => event.key === flag.key).length }))
  };
}

export const api = {
  async get<T = unknown>(path: string, options?: ApiOptions): Promise<{ data: T }> {
    const state = loadState();
    if (path === '/analytics/dashboard') return response<T>(dashboard(state));
    if (path === '/environments') return response<T>(state.environments);
    if (path === '/flags') return response<T>(state.flags);
    if (path === '/users') return response<T>(state.users);
    if (path === '/audit-logs') return response<T>(state.audits);
    if (path.startsWith('/flags/evaluate/')) {
      const key = decodeURIComponent(path.replace('/flags/evaluate/', ''));
      const result = evaluate(state, key, String(options?.params?.environment || 'production'), String(options?.params?.user_identifier || ''));
      state.events.push({ key, environment: result.environment, enabled: result.enabled, reason: result.reason, created_at: now() });
      saveState(state);
      return response<T>(result);
    }
    return response<T>(null);
  },

  async post<T = unknown>(path: string, payload?: any): Promise<{ data: T }> {
    const state = loadState();
    if (path === '/auth/login') {
      if (payload.email === 'admin@launchdeck.local' && payload.password === 'Admin@123') {
        return response<T>({ access_token: 'frontend-only-demo-token', token_type: 'bearer', role: 'admin', full_name: 'LaunchDeck Admin' });
      }
      throw new Error('Invalid login');
    }
    if (path === '/environments') {
      const env: Environment = { id: Math.max(0, ...state.environments.map((item) => item.id)) + 1, created_at: now(), ...payload };
      state.environments.push(env);
      audit(state, 'created_environment', 'environment', env.id, env);
      saveState(state);
      return response<T>(env);
    }
    if (path === '/flags') {
      const nextFlagId = Math.max(0, ...state.flags.map((item) => item.id)) + 1;
      const flag: FeatureFlag = {
        id: nextFlagId,
        key: payload.key,
        name: payload.name,
        description: payload.description,
        enabled: payload.enabled,
        starts_at: null,
        ends_at: null,
        created_at: now(),
        updated_at: now(),
        rollouts: payload.rollouts.map((rollout: any, index: number) => ({
          ...rollout,
          id: Date.now() + index,
          environment: state.environments.find((env) => env.id === rollout.environment_id)
        })),
        assignments: payload.assignments || []
      };
      state.flags.unshift(flag);
      audit(state, 'created_feature_flag', 'feature_flag', flag.id, flag);
      saveState(state);
      return response<T>(flag);
    }
    if (path.endsWith('/rollback')) {
      const id = Number(path.split('/')[2]);
      const flag = state.flags.find((item) => item.id === id);
      if (flag) {
        flag.enabled = false;
        flag.updated_at = now();
        flag.rollouts = flag.rollouts.map((rollout) => ({ ...rollout, enabled: false, percentage: 0 }));
        audit(state, 'rolled_back_feature_flag', 'feature_flag', flag.id, { enabled: false, percentage: 0 });
        saveState(state);
      }
      return response<T>(flag);
    }
    return response<T>(null);
  },

  async put<T = unknown>(path: string, payload?: any): Promise<{ data: T }> {
    const state = loadState();
    if (path.startsWith('/flags/')) {
      const id = Number(path.split('/')[2]);
      const flag = state.flags.find((item) => item.id === id);
      if (flag) {
        Object.assign(flag, payload, { updated_at: now() });
        audit(state, 'updated_feature_flag', 'feature_flag', flag.id, payload);
        saveState(state);
      }
      return response<T>(flag);
    }
    return response<T>(null);
  }
};
