export type Environment = {
  id: number;
  name: string;
  slug: string;
  description?: string;
  is_protected: boolean;
  created_at: string;
};

export type Rollout = {
  id?: number;
  environment_id: number;
  enabled: boolean;
  percentage: number;
  config_json?: Record<string, unknown> | null;
  environment?: Environment;
};

export type Assignment = {
  id?: number;
  environment_id: number;
  user_identifier: string;
  enabled: boolean;
  environment?: Environment;
};

export type FeatureFlag = {
  id: number;
  key: string;
  name: string;
  description?: string;
  enabled: boolean;
  starts_at?: string | null;
  ends_at?: string | null;
  rollouts: Rollout[];
  assignments: Assignment[];
  created_at: string;
  updated_at: string;
};

export type DashboardData = {
  active_features: number;
  disabled_features: number;
  total_features: number;
  average_rollout: number;
  environment_summary: { name: string; rollouts: number; average_percentage: number }[];
  usage: { key: string; events: number }[];
};
