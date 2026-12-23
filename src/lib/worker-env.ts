import { getCloudflareContext } from "@opennextjs/cloudflare";

// Bindings (D1, rate limiters) only exist on the Worker. Off it — local dev, the
// build, the tests — process.env is all there is, and every caller has to cope
// with a binding that is not there.
export async function workerEnvironment(): Promise<Record<string, unknown>> {
  try {
    return (await getCloudflareContext({ async: true })).env as unknown as Record<string, unknown>;
  } catch {
    return process.env as unknown as Record<string, unknown>;
  }
}
