import type { ServerClient } from '@/lib/supabase/server';
import type { ProjectSummary } from '@/lib/types';
import { buildSummaryPrompt } from './prompt';
import type { SummaryOutput, SummaryProvider } from './provider';

interface SummarizeInput {
  supabase: ServerClient;
  provider: SummaryProvider;
  workspaceId: string;
  project: { id: string; name: string };
}

function parseOutput(raw: unknown): SummaryOutput {
  return (typeof raw === 'string' ? JSON.parse(raw) : raw) as SummaryOutput;
}

export async function summarizeProject({ supabase, provider, workspaceId, project }: SummarizeInput): Promise<ProjectSummary> {
  const { data: notes, error: notesError } = await supabase
    .from('notes')
    .select('body')
    .eq('project_id', project.id)
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: true });

  if (notesError) throw notesError;

  const prompt = buildSummaryPrompt(project.name, notes ?? []);
  const output = parseOutput(await provider.summarize(prompt));

  const { data, error } = await supabase
    .from('project_summaries')
    .upsert(
      {
        project_id: project.id,
        workspace_id: workspaceId,
        summary: output.summary,
        key_points: output.key_points,
        provider: provider.name,
        generated_at: new Date().toISOString(),
      },
      { onConflict: 'project_id' },
    )
    .select('project_id, workspace_id, summary, key_points, provider, generated_at')
    .single();

  if (error) throw error;
  return data as ProjectSummary;
}
