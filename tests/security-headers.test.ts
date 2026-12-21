import assert from "node:assert/strict";
import test from "node:test";
import {
  CONTENT_SECURITY_POLICY_REPORT_ONLY,
  CSP_REPORT_PATH,
} from "../src/lib/content-security-policy";

function directive(name: string): string[] {
  const found = CONTENT_SECURITY_POLICY_REPORT_ONLY.split("; ").find(
    part => part === name || part.startsWith(`${name} `),
  );
  assert.ok(found, `the policy has no ${name}`);
  return found.split(" ").slice(1);
}

test("the policy closes the directives an allowlist does not cover by itself", () => {
  // Without these, a missing directive falls back to default-src, and
  // frame-ancestors and base-uri do not fall back at all.
  assert.deepEqual(directive("default-src"), ["'self'"]);
  assert.deepEqual(directive("object-src"), ["'none'"]);
  assert.deepEqual(directive("base-uri"), ["'self'"]);
  assert.deepEqual(directive("frame-ancestors"), ["'self'"]);
  assert.deepEqual(directive("form-action"), ["'self'"]);
});

test("the policy covers what the site actually loads", () => {
  // Each of these is a live feature: enforcing a policy without it would mean
  // a checkout that cannot open, a map with no tiles, or no analytics.
  assert.ok(directive("script-src").includes("https://js.stripe.com"));
  assert.ok(directive("frame-src").includes("https://checkout.stripe.com"));
  assert.ok(directive("connect-src").includes("https://api.stripe.com"));
  assert.ok(directive("frame-src").includes("https://www.youtube-nocookie.com"));
  assert.ok(directive("img-src").includes("https://tile.openstreetmap.org"));
  assert.ok(directive("connect-src").includes("https://nominatim.openstreetmap.org"));
  assert.ok(directive("script-src").includes("https://www.googletagmanager.com"));
});

test("the policy only reports, and says where", () => {
  assert.ok(CONTENT_SECURITY_POLICY_REPORT_ONLY.includes(`report-uri ${CSP_REPORT_PATH}`));
  assert.equal(CSP_REPORT_PATH, "/api/csp-report");
});

test("the report endpoint takes a report and answers nothing else", async () => {
  const { POST, GET } = await import("../src/app/api/csp-report/route");

  const accepted = await POST(
    new Request("https://thebasebev.com/api/csp-report", {
      method: "POST",
      headers: { "content-type": "application/csp-report" },
      body: JSON.stringify({
        "csp-report": {
          "document-uri": "https://thebasebev.com/ae",
          "effective-directive": "script-src",
          "blocked-uri": "https://example.invalid/tag.js",
        },
      }),
    }),
  );
  assert.equal(accepted.status, 204);

  const garbage = await POST(
    new Request("https://thebasebev.com/api/csp-report", { method: "POST", body: "not json" }),
  );
  assert.equal(garbage.status, 204);

  assert.equal(GET().status, 405);
});
