const runsUrl =
  'https://api.github.com/repos/wanttogames/tft-profile/actions/workflows/collect-tft.yml/runs?branch=main&status=completed&per_page=1';

export type CollectorHealth = {
  status: 'success' | 'failure' | 'cancelled' | 'unknown';
  runAt: string;
};

let cached: { until: number; result: Promise<CollectorHealth | null> } | undefined;

export function readCollectorHealth() {
  if (cached && cached.until > Date.now()) return cached.result;
  const result = fetch(runsUrl, {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'TFT-Profile' },
    signal: AbortSignal.timeout(3500),
  })
    .then(async (response): Promise<CollectorHealth | null> => {
      if (!response.ok) return null;
      const data = await response.json() as {
        workflow_runs?: Array<{ conclusion?: string; updated_at?: string }>;
      };
      const run = data.workflow_runs?.[0];
      if (!run?.updated_at || !Number.isFinite(Date.parse(run.updated_at))) return null;
      const conclusion = run.conclusion;
      const status =
        conclusion === 'success' || conclusion === 'failure' || conclusion === 'cancelled'
          ? conclusion
          : conclusion === 'timed_out' || conclusion === 'startup_failure'
            ? 'failure'
            : 'unknown';
      return { status, runAt: run.updated_at };
    })
    .catch(() => null);
  cached = { until: Date.now() + 120000, result };
  return result;
}
