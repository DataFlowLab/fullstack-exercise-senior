-- Core schema: profiles, workspaces, memberships, projects, notes, summaries, activity.

create type public.membership_role as enum ('viewer', 'editor', 'owner');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  display_name text,
  created_at timestamptz not null default now()
);

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.memberships (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.membership_role not null default 'viewer',
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

create index memberships_user_id_idx on public.memberships (user_id);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  description text not null default '' check (char_length(description) <= 2000),
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, workspace_id)
);

create index projects_workspace_id_idx on public.projects (workspace_id);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  project_id uuid not null,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  body text not null check (char_length(body) between 1 and 10000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (project_id, workspace_id) references public.projects (id, workspace_id) on delete cascade
);

create index notes_project_id_idx on public.notes (project_id);
create index notes_workspace_id_idx on public.notes (workspace_id);

create table public.project_summaries (
  project_id uuid primary key,
  workspace_id uuid not null,
  summary text not null,
  key_points jsonb not null default '[]'::jsonb,
  provider text not null,
  generated_at timestamptz not null default now(),
  foreign key (project_id, workspace_id) references public.projects (id, workspace_id) on delete cascade
);

create index project_summaries_workspace_id_idx on public.project_summaries (workspace_id);

create table public.activity_log (
  id bigint generated always as identity primary key,
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null,
  created_at timestamptz not null default now()
);

create index activity_log_workspace_id_idx on public.activity_log (workspace_id, created_at desc);

-- updated_at bookkeeping
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

create trigger notes_set_updated_at
  before update on public.notes
  for each row execute function public.set_updated_at();

-- profile row for every auth user
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- activity feed
create function public.log_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.activity_log (workspace_id, actor_id, action)
  values (new.workspace_id, auth.uid(), tg_argv[0]);
  return new;
end;
$$;

revoke execute on function public.log_activity() from public, anon, authenticated;

create trigger projects_log_insert
  after insert on public.projects
  for each row execute function public.log_activity('project.created');

create trigger projects_log_update
  after update on public.projects
  for each row execute function public.log_activity('project.updated');

create trigger notes_log_insert
  after insert on public.notes
  for each row execute function public.log_activity('note.created');

create trigger notes_log_update
  after update on public.notes
  for each row execute function public.log_activity('note.updated');
