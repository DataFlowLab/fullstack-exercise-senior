export type Role = 'viewer' | 'editor' | 'owner';

export interface Workspace {
  id: string;
  name: string;
}

export interface Project {
  id: string;
  workspace_id: string;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface Note {
  id: string;
  workspace_id: string;
  project_id: string;
  body: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  author?: { display_name: string | null; email: string } | null;
}

export interface ProjectSummary {
  project_id: string;
  workspace_id: string;
  summary: string;
  key_points: string[];
  provider: string;
  generated_at: string;
}

export interface Member {
  user_id: string;
  role: Role;
  profile: { email: string; display_name: string | null } | null;
}
