export type RestorableJob = { job_id: string; state: string };

export function selectRestoredJob<T extends RestorableJob>(jobs: readonly T[]): T | null {
  return jobs.find((item) => item.state === "OPENCLAW_RESULT_READY") ?? jobs[0] ?? null;
}
