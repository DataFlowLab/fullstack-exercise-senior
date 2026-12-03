function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}. See README "How to run".`);
  }
  return value;
}

export const env = {
  supabaseUrl: () => required('SUPABASE_URL'),
  supabaseAnonKey: () => required('SUPABASE_ANON_KEY'),
  supabaseServiceRoleKey: () => required('SUPABASE_SERVICE_ROLE_KEY'),
  summaryProvider: () => process.env.SUMMARY_PROVIDER ?? 'mock',
  mockScenario: () => process.env.MOCK_SUMMARY_SCENARIO,
  promptCaptureFile: () => process.env.MOCK_PROMPT_CAPTURE_FILE,
};
