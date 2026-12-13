import { cache } from "react";
import { headers } from "next/headers";
import { deploymentOrigin, requestOrigin } from "@/lib/origin";

export const siteOrigin = cache(async function () {
  return deploymentOrigin() ?? requestOrigin({ headers: await headers() });
});
