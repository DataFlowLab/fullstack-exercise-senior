/**
 * A model that turns a prompt into a project summary. Implementations return
 * whatever the model produced; callers decide how to interpret it.
 */
export interface SummaryProvider {
  readonly name: string;
  summarize(prompt: string): Promise<unknown>;
}

export interface SummaryOutput {
  summary: string;
  key_points: string[];
}
