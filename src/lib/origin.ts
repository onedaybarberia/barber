type OriginEnvironment = {
  [key: string]: string | undefined;
  VERCEL?: string;
  VERCEL_ENV?: string;
  VERCEL_URL?: string;
  VERCEL_BRANCH_URL?: string;
  VERCEL_PROJECT_PRODUCTION_URL?: string;
};

type RequestContext = { headers: Pick<Headers, "get">; url?: string };

const loopback = new Set(["localhost", "127.0.0.1", "[::1]"]);
const domain = /^(?:[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?\.)+[a-z](?:[a-z\d-]{0,61}[a-z\d])?$/i;

function originForHost(host: string | null | undefined, protocol: "http:" | "https:") {
  if (!host || host.length > 260 || !/^(?:[a-z\d.-]+|\[::1\])(?::\d{1,5})?$/i.test(host)) return null;
  try {
    const url = new URL(`${protocol}//${host}`);
    if (!loopback.has(url.hostname) && (protocol !== "https:" || url.port || !domain.test(url.hostname))) return null;
    return url;
  } catch {
    return null;
  }
}

function vercelOrigin(host?: string) {
  const url = originForHost(host, "https:");
  return url && !loopback.has(url.hostname) ? url.origin : null;
}

function hosted(env: OriginEnvironment) {
  return env.VERCEL_ENV === "production" || env.VERCEL_ENV === "preview" ||
    (env.VERCEL === "1" && env.VERCEL_ENV !== "development");
}

export function deploymentOrigin(env: OriginEnvironment = process.env) {
  if (!hosted(env)) return null;
  const production = vercelOrigin(env.VERCEL_PROJECT_PRODUCTION_URL);
  const branch = vercelOrigin(env.VERCEL_BRANCH_URL);
  const deployment = vercelOrigin(env.VERCEL_URL);
  return production ?? (env.VERCEL_ENV === "preview" ? branch ?? deployment : deployment ?? branch);
}

export function requestOrigin({ headers, url }: RequestContext, env: OriginEnvironment = process.env) {
  const target = url && URL.canParse(url) ? new URL(url) : null;
  const host = headers.get("host");
  if (hosted(env)) {
    const candidate = vercelOrigin(host ?? target?.host);
    const forwardedHost = headers.get("x-forwarded-host");
    if (!candidate || (forwardedHost && vercelOrigin(forwardedHost) !== candidate)) return null;

    const deployment = vercelOrigin(env.VERCEL_URL);
    const knownDomains = [deployment, vercelOrigin(env.VERCEL_BRANCH_URL), vercelOrigin(env.VERCEL_PROJECT_PRODUCTION_URL)];
    if (knownDomains.includes(candidate)) return candidate;

    // Vercel routes custom domains and supplies the forwarding and deployment headers.
    const routedDeployment = vercelOrigin(headers.get("x-vercel-deployment-url") ?? undefined);
    if (env.VERCEL === "1" && host && routedDeployment && (!deployment || routedDeployment === deployment) &&
        forwardedHost && headers.get("x-forwarded-proto") === "https") return candidate;
    return null;
  }

  if (target && (!["http:", "https:"].includes(target.protocol) || !loopback.has(target.hostname))) return null;
  const candidate = originForHost(host ?? target?.host, target?.protocol === "https:" ? "https:" : "http:");
  if (!candidate || !loopback.has(candidate.hostname) || (target && target.port !== candidate.port)) return null;
  return candidate.origin;
}

export function authRedirect(destination: string, base: string) {
  if (destination.startsWith("//") || /[\\\s]/u.test(destination)) return base;
  if (!URL.canParse(destination, base)) return base;
  const next = new URL(destination, base);
  return next.origin === base && !next.username && !next.password ? next.href : base;
}
