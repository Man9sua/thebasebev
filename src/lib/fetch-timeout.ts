// A request that hangs is worse than one that fails. On a weak mobile connection
// the customer watches "Please wait…" for as long as the network keeps the socket
// open, and leaves. These give every browser call an end.

export const LEAD_TIMEOUT_MS = 30_000;
export const CHECKOUT_TIMEOUT_MS = 20_000;

// AbortSignal.timeout is missing on iOS Safari before 16; there a request without
// a deadline is still better than no request.
export function timeoutSignal(ms: number): AbortSignal | undefined {
  return typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(ms) : undefined;
}

// Both the browser's own abort and ours arrive as this, and we cannot tell a
// request that never left from one the server answered after we stopped listening.
export function isTimeout(reason: unknown) {
  return reason instanceof DOMException && (reason.name === "TimeoutError" || reason.name === "AbortError");
}
