import { readFileSync } from "node:fs";

const route = readFileSync("app/api/analytics/visitors/route.ts", "utf8");
const component = readFileSync("components/SiteVisitorStats.tsx", "utf8");
const scheduledWorkflow = readFileSync(".github/workflows/reconcile-visitor-pageviews.yml", "utf8");
const errors = [];

if (!route.includes("httpRequests1dGroups") || !route.includes("sum { pageViews }")) {
  errors.push("TOTAL must use Cloudflare daily pageViews, not unique IPs or visits.");
}
if (!route.includes("httpRequests1hGroups") || !route.includes("sum { pageViews }")) {
  errors.push("TODAY must use total hourly pageViews, not browserMap-only counts.");
}
if (!route.includes("HOURS_PER_DAY = 24") || !route.includes("HOURLY_QUERY_LIMIT = 100")) {
  errors.push("TODAY must query the last 24 complete hourly buckets with a safe result limit.");
}
if (!route.includes("datetime_geq: $start") || !route.includes("datetime_lt: $end")) {
  errors.push("The rolling 24-hour query must use an explicit bounded time range.");
}
if (!route.includes("timestamp % (60 * 60 * 1000) !== 0") || !route.includes("seenHours.has(datetime)")) {
  errors.push("Hourly buckets must be validated for alignment, range, and duplicates.");
}
if (!route.includes("zones.length !== 1") || !route.includes("result.errors?.length")) {
  errors.push("Cloudflare GraphQL errors and missing/ambiguous zone responses must fail closed.");
}
if (!route.includes("DAILY_RECONCILE_DAYS = 28") || !route.includes("dailyReconcileStartDate(today)")) {
  errors.push("TOTAL refreshes must stay inside a rolling 28-day Cloudflare query window.");
}
if (!route.includes("reconcileAndSumDailyPageViews") || !route.includes("dateRangeInclusive(BACKFILL_START_DATE, today)")) {
  errors.push("TOTAL must reconcile every stored calendar date from the start date through today.");
}
if (!route.includes("Keep the last known value if Cloudflare temporarily omits a row")) {
  errors.push("TOTAL must preserve a previously known daily value during temporary rollup omissions.");
}
if (
  !route.includes("DAILY_PREFIX") ||
  !route.includes("saveDailySnapshot") ||
  !route.includes('include: ["customMetadata"]') ||
  !route.includes("page.truncated ? page.cursor : undefined")
) {
  errors.push("Daily page-view snapshots must use isolated date keys, R2 metadata, and complete paginated listing.");
}
if (!route.includes("customMetadata: { date, pageViews: String(pageViews) }")) {
  errors.push("Daily snapshots must expose pageViews metadata so TOTAL can be summed without repeatedly reading every object body.");
}
if (
  !scheduledWorkflow.includes('cron: "17 6 * * *"') ||
  !scheduledWorkflow.includes("workflow_dispatch") ||
  !scheduledWorkflow.includes("https://utilwise.kr/api/analytics/visitors")
) {
  errors.push("Daily visitor snapshots must be refreshed by the scheduled production API workflow.");
}
if (route.includes("uniq { uniques }") || route.includes("sum { visits }") || route.includes("browserMap { pageViews }")) {
  errors.push("Displayed traffic must use pageViews directly, not unique IPs, visits, or browser-family-only counts.");
}
if (
  !component.includes("last24Hours") ||
  !component.includes("Reloads and repeat visits are counted") ||
  !component.includes(">TODAY<") ||
  !component.includes("last 24 complete UTC hours")
) {
  errors.push("The homepage must retain the TODAY label and explain complete-hour page-view counting.");
}

if (errors.length) {
  console.error("Visitor analytics check failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log("Visitor analytics check passed: total hourly pageViews, validated Cloudflare responses, rolling daily reconciliation, and repeat counting.");
