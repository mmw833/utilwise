import { readFileSync } from "node:fs";

const route = readFileSync("app/api/analytics/visitors/route.ts", "utf8");
const component = readFileSync("components/SiteVisitorStats.tsx", "utf8");
const errors = [];

if (!route.includes("httpRequests1dGroups") || !route.includes("sum { pageViews }")) {
  errors.push("TOTAL must use Cloudflare daily pageViews, not unique IPs or visits.");
}
if (!route.includes("httpRequests1mGroups") || !route.includes("sum { pageViews }")) {
  errors.push("TODAY must use minute-level total pageViews, not browserMap-only counts.");
}
if (!route.includes("MINUTES_PER_DAY = 24 * 60") || !route.includes("MINUTE_QUERY_LIMIT = MINUTES_PER_DAY + 60")) {
  errors.push("The rolling window must query enough minute buckets to cover 24 complete hours.");
}
if (!route.includes("datetime_geq: $start") || !route.includes("datetime_lt: $end")) {
  errors.push("The rolling 24-hour query must use an explicit bounded time range.");
}
if (!route.includes("timestamp % 60000 !== 0") || !route.includes("seenMinutes.has(datetime)")) {
  errors.push("Minute buckets must be validated for alignment, range, and duplicates.");
}
if (!route.includes("zones.length !== 1") || !route.includes("result.errors?.length")) {
  errors.push("Cloudflare GraphQL errors and missing/ambiguous zone responses must fail closed.");
}
if (!route.includes("reconcileAndSumDailyPageViews") || !route.includes("dateRangeInclusive(BACKFILL_START_DATE, today)")) {
  errors.push("TOTAL must reconcile every calendar date from the start date through today.");
}
if (!route.includes("Keep the last known value if Cloudflare temporarily omits a row")) {
  errors.push("TOTAL must preserve a previously known daily value during temporary rollup omissions.");
}
if (!route.includes("DAILY_PREFIX") || !route.includes("saveDailySnapshot")) {
  errors.push("Daily page-view snapshots must remain isolated and replaceable by date.");
}
if (route.includes("uniq { uniques }") || route.includes("sum { visits }") || route.includes("browserMap { pageViews }")) {
  errors.push("Displayed traffic must use pageViews directly, not unique IPs, visits, or browser-family-only counts.");
}
if (
  !component.includes("last24Hours") ||
  !component.includes("Reloads and repeat visits are counted") ||
  !component.includes(">TODAY<") ||
  !component.includes("one-minute buckets")
) {
  errors.push("The homepage must retain the TODAY label and explain complete-minute page-view counting.");
}

if (errors.length) {
  console.error("Visitor analytics check failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log("Visitor analytics check passed: 24-hour minute pageViews, validated Cloudflare responses, date-complete TOTAL snapshots, and repeat counting.");
