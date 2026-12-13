import assert from "node:assert/strict";
import { test } from "node:test";
import { authRedirect, deploymentOrigin, requestOrigin } from "../src/lib/origin";

const production = "barber.example";
const deployment = "barber-deploy.vercel.app";
const branch = "barber-preview.vercel.app";
const vercel = {
  VERCEL: "1", VERCEL_ENV: "production",
  VERCEL_PROJECT_PRODUCTION_URL: production, VERCEL_URL: deployment, VERCEL_BRANCH_URL: branch,
};

test("uses the production domain for metadata and deployment URLs as optional fallbacks", () => {
  assert.equal(deploymentOrigin(vercel), "https://" + production);
  assert.equal(deploymentOrigin({ ...vercel, VERCEL_ENV: "preview" }), "https://" + production);
  assert.equal(deploymentOrigin({ ...vercel, VERCEL_ENV: "preview", VERCEL_PROJECT_PRODUCTION_URL: undefined }), "https://" + branch);
  assert.equal(deploymentOrigin({ VERCEL_ENV: "production", VERCEL_URL: deployment }), "https://" + deployment);
  assert.equal(deploymentOrigin({ VERCEL_ENV: "production" }), null);
  assert.equal(deploymentOrigin({}), null);
});

test("uses the actual preview, production or Vercel-routed custom domain for requests", () => {
  const preview = { ...vercel, VERCEL_ENV: "preview" };
  for (const [domain, environment] of [[production, vercel], [branch, preview], [deployment, preview]] as const) {
    assert.equal(requestOrigin({
      url: "http://localhost:3000/admin",
      headers: new Headers({ host: domain, "x-forwarded-host": domain, "x-forwarded-proto": "https" }),
    }, environment), "https://" + domain);
  }
  const alias = "www.barber.example";
  const headers = new Headers({
    host: alias, "x-forwarded-host": alias, "x-forwarded-proto": "https", "x-vercel-deployment-url": deployment,
  });
  assert.equal(requestOrigin({ headers }, vercel), "https://" + alias);
  assert.equal(requestOrigin({ headers }, { VERCEL: "1", VERCEL_ENV: "production" }), "https://" + alias);
  headers.set("x-vercel-deployment-url", "other.vercel.app");
  assert.equal(requestOrigin({ headers }, vercel), null);
  headers.set("x-vercel-deployment-url", deployment);
  headers.delete("host");
  assert.equal(requestOrigin({ headers, url: "https://" + alias }, vercel), null);
});

test("rejects forged hosts and forwarding headers outside the routing trust boundary", () => {
  for (const host of ["evil.example", "barber.example@evil.example", "barber.example/path", "barber.example\\evil.example",
    "barber.example, evil.example", "barber.example%2F", "127.0.0.1:3000", "barber.example:8080"]) {
    const headers = new Headers({ host, "x-forwarded-host": host, "x-forwarded-proto": "https" });
    assert.equal(requestOrigin({ headers, url: "https://" + deployment }, vercel), null, host);
  }
  assert.equal(requestOrigin({
    headers: new Headers({ host: production, "x-forwarded-host": "evil.example" }),
  }, vercel), null);
  assert.equal(deploymentOrigin({ ...vercel, VERCEL_PROJECT_PRODUCTION_URL: "example.com@evil.example" }), "https://" + deployment);
});

test("permits the actual local loopback authority and ignores spoofed forwarding headers", () => {
  const context = {
    url: "http://localhost:3200/reservar",
    headers: new Headers({ host: "127.0.0.1:3200", "x-forwarded-host": "evil.example", "x-forwarded-proto": "https" }),
  };
  assert.equal(requestOrigin(context, {}), "http://127.0.0.1:3200");
  assert.equal(requestOrigin({ headers: new Headers({ host: "[::1]:3200" }) }, {}), "http://[::1]:3200");
  context.headers.set("host", "127.0.0.1:3201");
  assert.equal(requestOrigin(context, {}), null);
  context.headers.set("host", "evil.example");
  assert.equal(requestOrigin(context, {}), null);
  assert.equal(requestOrigin({ headers: new Headers() }, vercel), null);
});

test("keeps auth callbacks on the validated request origin", () => {
  const base = "https://" + branch;
  assert.equal(authRedirect("/admin/citas?date=2026-12-13", base), base + "/admin/citas?date=2026-12-13");
  assert.equal(authRedirect(base + "/auth/iniciar-sesion", base), base + "/auth/iniciar-sesion");
  for (const destination of ["//evil.example", "/\\evil.example", "https://evil.example/admin",
    "https://barber-preview.vercel.app@evil.example", "https://user@barber-preview.vercel.app",
    "https://" + production + "/admin", "javascript:alert(1)"]) {
    assert.equal(authRedirect(destination, base), base);
  }
});
