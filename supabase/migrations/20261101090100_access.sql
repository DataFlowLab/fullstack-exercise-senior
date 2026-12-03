-- Access control: role helper, row level security, and workspace RPCs.

create function public.has_workspace_role(ws uuid, min_role public.membership_role)
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1
    from memberships m
    where m.workspace_id = ws
      and m.user_id = auth.uid()
      and m.role >= min_role
  );
$$;

alter table public.profiles enable row level security;
alter table public.profiles force row level security;
alter table public.workspaces enable row level security;
alter table public.workspaces force row level security;
alter table public.memberships enable row level security;
alter table public.memberships force row level security;
alter table public.projects enable row level security;
alter table public.projects force row level security;
alter table public.notes enable row level security;
alter table public.notes force row level security;
alter table public.project_summaries enable row level security;
alter table public.project_summaries force row level security;
alter table public.activity_log enable row level security;
alter table public.activity_log force row level security;

-- profiles: yourself, plus anyone you share a workspace with
create policy "profiles_select_self_or_colleague" on public.profiles
  for select to authenticated
  using (
    id = (select auth.uid())
    or exists (
      select 1
      from public.memberships mine
      join public.memberships theirs on theirs.workspace_id = mine.workspace_id
      where mine.user_id = (select auth.uid())
        and theirs.user_id = profiles.id
    )
  );

create policy "profiles_update_self" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

revoke update on public.profiles from authenticated;
grant update (display_name) on public.profiles to authenticated;

-- workspaces
create policy "workspaces_select_member" on public.workspaces
  for select to authenticated
  using (public.has_workspace_role(id, 'viewer'));

-- memberships
create policy "memberships_select_member" on public.memberships
  for select to authenticated
  using (user_id = (select auth.uid()) or public.has_workspace_role(workspace_id, 'viewer'));

create policy "memberships_delete_owner" on public.memberships
  for delete to authenticated
  using (public.has_workspace_role(workspace_id, 'owner'));

-- projects
create policy "projects_select_member" on public.projects
  for select to authenticated
  using (public.has_workspace_role(workspace_id, 'viewer'));

create policy "projects_insert_editor" on public.projects
  for insert to authenticated
  with check (public.has_workspace_role(workspace_id, 'editor'));

create policy "projects_update_editor" on public.projects
  for update to authenticated
  using (public.has_workspace_role(workspace_id, 'editor'))
  with check (public.has_workspace_role(workspace_id, 'editor'));

-- notes
create policy "notes_select_member" on public.notes
  for select to authenticated
  using (public.has_workspace_role(workspace_id, 'viewer'));

create policy "notes_insert_editor" on public.notes
  for insert to authenticated
  with check (
    public.has_workspace_role(workspace_id, 'editor')
    and created_by = (select auth.uid())
  );

create policy "notes_update_editor" on public.notes
  for update to authenticated
  using (public.has_workspace_role(workspace_id, 'editor'));

create policy "notes_update_author" on public.notes
  for update to authenticated
  using (created_by = (select auth.uid()));

-- project summaries
create policy "summaries_select_member" on public.project_summaries
  for select to authenticated
  using (public.has_workspace_role(workspace_id, 'viewer'));

create policy "summaries_insert_editor" on public.project_summaries
  for insert to authenticated
  with check (public.has_workspace_role(workspace_id, 'editor'));

create policy "summaries_update_editor" on public.project_summaries
  for update to authenticated
  using (public.has_workspace_role(workspace_id, 'editor'))
  with check (public.has_workspace_role(workspace_id, 'editor'));

-- activity log
create policy "activity_select_member" on public.activity_log
  for select to authenticated
  using (public.has_workspace_role(workspace_id, 'viewer'));

-- Workspace lookup used by the API layer.
create function public.workspace_access(p_workspace uuid)
returns table (workspace_exists boolean, member_role public.membership_role)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    exists (select 1 from public.workspaces w where w.id = p_workspace),
    (
      select m.role
      from public.memberships m
      where m.workspace_id = p_workspace
        and m.user_id = auth.uid()
    );
$$;

revoke execute on function public.workspace_access(uuid) from public, anon;
grant execute on function public.workspace_access(uuid) to authenticated;

-- Invite an existing user into a workspace.
create function public.invite_member(
  p_workspace uuid,
  p_email text,
  p_role public.membership_role default 'viewer'
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user uuid;
begin
  if not public.has_workspace_role(p_workspace, 'editor') then
    raise exception 'insufficient privileges' using errcode = '42501';
  end if;

  select p.id into v_user
  from public.profiles p
  where lower(p.email) = lower(trim(p_email));

  if v_user is null then
    raise exception 'no account for that email' using errcode = 'P0002';
  end if;

  insert into public.memberships (workspace_id, user_id, role)
  values (p_workspace, v_user, p_role)
  on conflict (workspace_id, user_id) do update set role = excluded.role;

  insert into public.activity_log (workspace_id, actor_id, action)
  values (p_workspace, auth.uid(), 'member.invited');

  return v_user;
end;
$$;

revoke execute on function public.invite_member(uuid, text, public.membership_role) from public, anon;
grant execute on function public.invite_member(uuid, text, public.membership_role) to authenticated;
