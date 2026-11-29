import { NextResponse } from "next/server";
import {
  getBlogImageBucket,
  getCloudflareAnalyticsConfig,
} from "@/lib/blog/db";

export const dynamic = "force-dynamic";

type DailyAnalyticsGroup = {
  dimensions?: { date?: string };
  sum?: { pageViews?: number };
};
type MinuteAnalyticsGroup = {
  dimensions?: { datetime?: string };
  sum?: { pageViews?: number };
};
type CloudflareAnalyticsResponse = {
  data?: {
    viewer?: {
      zones?: Array<{
        dailyPageViews?: DailyAnalyticsGroup[];
        minutePageViews?: MinuteAnalyticsGroup[];
      }>;
    };
  };
  errors?: Array<{ message?: string }>;
};

const DAILY_PREFIX = "visitor-stats/pageviews-daily/";
const BACKFILL_START_DATE = "2026-11-17";
const MINUTES_PER_DAY = 24 * 60;
const MINUTE_QUERY_LIMIT = MINUTES_PER_DAY + 60;

function utcDate(now: Date): string {
  return now.toISOString().slice(0, 10);
}

function nextUtcDate(date: string): string {
  const next = new Date(`${date}T00:00:00.000Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  return utcDate(next);
}

function dateRangeInclusive(startDate: string, endDate: string): string[] {
  const dates: string[] = [];
  const cursor = new Date(`${startDate}T00:00:00.000Z`);
  const end = new Date(`${endDate}T00:00:00.000Z`);
  while (cursor <= end) {
    dates.push(utcDate(cursor));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return dates;
}

async function readJson<T>(
  bucket: ReturnType<typeof getBlogImageBucket>,
  key: string,
): Promise<T | null> {
  const object = await bucket.get(key);
  if (!object) return null;
  return JSON.parse(await new Response(object.body).text()) as T;
}

async function queryCloudflare<T>(
  apiToken: string,
  query: string,
  variables: Record<string, string>,
): Promise<T> {
  const response = await fetch("https://api.cloudflare.com/client/v4/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    throw new Error(`Cloudflare Analytics HTTP request failed (${response.status}).`);
  }

  const result = (await response.json()) as CloudflareAnalyticsResponse;
  if (result.errors?.length) {
    throw new Error("Cloudflare Analytics returned GraphQL errors.");
  }
  const zones = result.data?.viewer?.zones;
  if (!Array.isArray(zones) || zones.length !== 1) {
    throw new Error("Cloudflare Analytics did not return exactly one configured zone.");
  }
  return zones[0] as T;
}

/**
 * Daily pageViews are stored as one replaceable snapshot per UTC date.
 * Missing rows are not blindly added as absent totals: an existing snapshot
 * is retained until Cloudflare supplies the refreshed value. A date with no
 * traffic is initialized to zero and will be replaced if a delayed rollup appears.
 */
async function queryDailyPageViews(
  apiToken: string,
  zoneId: string,
  startDate: string,
  endDate: string,
): Promise<Map<string, number>> {
  const query = `
    query SiteDailyPageViews($zoneTag: String!, $start: Date!, $end: Date!) {
      viewer {
        zones(filter: { zoneTag: $zoneTag }) {
          dailyPageViews: httpRequests1dGroups(
            limit: 1000
            filter: { date_geq: $start, date_lt: $end }
            orderBy: [date_ASC]
          ) {
            dimensions { date }
            sum { pageViews }
          }
        }
      }
    }
  `;

  const zone = await queryCloudflare<{ dailyPageViews?: DailyAnalyticsGroup[] }>(
    apiToken,
    query,
    { zoneTag: zoneId, start: startDate, end: endDate },
  );
  const rows = zone.dailyPageViews;
  if (!Array.isArray(rows) || rows.length > 1000) {
    throw new Error("Cloudflare daily page-view data is incomplete.");
  }

  const daily = new Map<string, number>();
  for (const row of rows) {
    const date = row.dimensions?.date;
    const pageViews = row.sum?.pageViews;
    if (!date || date < startDate || date >= endDate || !Number.isFinite(pageViews)) {
      throw new Error("Cloudflare returned an invalid daily page-view row.");
    }
    if (daily.has(date)) {
      throw new Error("Cloudflare returned a duplicate daily page-view row.");
    }
    daily.set(date, Math.max(0, Math.floor(Number(pageViews))));
  }
  return daily;
}

/**
 * Query 1,440 complete one-minute buckets. Unlike browserMap, sum.pageViews
 * includes all successful HTML page requests represented by Cloudflare's
 * pageViews metric, not only requests grouped under recognized browser families.
 */
async function queryLast24HoursPageViews(
  apiToken: string,
  zoneId: string,
  now: Date,
): Promise<number> {
  const completedMinute = new Date(now);
  completedMinute.setUTCSeconds(0, 0);
  const end = completedMinute.toISOString();
  const start = new Date(completedMinute.getTime() - 24 * 60 * 60 * 1000).toISOString();

  const query = `
    query SiteLast24HoursPageViews($zoneTag: String!, $start: Time!, $end: Time!) {
      viewer {
        zones(filter: { zoneTag: $zoneTag }) {
          minutePageViews: httpRequests1mGroups(
            limit: ${MINUTE_QUERY_LIMIT}
            filter: { datetime_geq: $start, datetime_lt: $end }
            orderBy: [datetime_ASC]
          ) {
            dimensions { datetime }
            sum { pageViews }
          }
        }
      }
    }
  `;

  const zone = await queryCloudflare<{ minutePageViews?: MinuteAnalyticsGroup[] }>(
    apiToken,
    query,
    { zoneTag: zoneId, start, end },
  );
  const rows = zone.minutePageViews;
  if (!Array.isArray(rows) || rows.length > MINUTE_QUERY_LIMIT) {
    throw new Error("Cloudflare returned incomplete minute-level page-view data.");
  }

  const seenMinutes = new Set<string>();
  let total = 0;
  for (const row of rows) {
    const datetime = row.dimensions?.datetime;
    const pageViews = row.sum?.pageViews;
    if (!datetime || !Number.isFinite(pageViews)) {
      throw new Error("Cloudflare returned an invalid minute-level page-view row.");
    }
    const timestamp = Date.parse(datetime);
    if (
      !Number.isFinite(timestamp) ||
      timestamp < completedMinute.getTime() - 24 * 60 * 60 * 1000 ||
      timestamp >= completedMinute.getTime() ||
      timestamp % 60000 !== 0 ||
      seenMinutes.has(datetime)
    ) {
      throw new Error("Cloudflare returned an out-of-range or duplicate minute bucket.");
    }
    seenMinutes.add(datetime);
    total += Math.max(0, Math.floor(Number(pageViews)));
  }
  return total;
}

async function saveDailySnapshot(
  bucket: ReturnType<typeof getBlogImageBucket>,
  date: string,
  pageViews: number,
): Promise<void> {
  await bucket.put(
    `${DAILY_PREFIX}${date}.json`,
    new TextEncoder().encode(JSON.stringify({ date, pageViews })),
    { httpMetadata: { contentType: "application/json" } },
  );
}

async function reconcileAndSumDailyPageViews(
  bucket: ReturnType<typeof getBlogImageBucket>,
  cloudflareDaily: Map<string, number>,
  today: string,
): Promise<number> {
  let total = 0;
  for (const date of dateRangeInclusive(BACKFILL_START_DATE, today)) {
    const key = `${DAILY_PREFIX}${date}.json`;
    const freshValue = cloudflareDaily.get(date);
    let pageViews: number;

    if (freshValue !== undefined) {
      pageViews = freshValue;
      await saveDailySnapshot(bucket, date, pageViews);
    } else {
      const previous = await readJson<{ date?: string; pageViews?: number }>(bucket, key);
      if (
        previous?.date === date &&
        Number.isFinite(previous.pageViews) &&
        Number(previous.pageViews) >= 0
      ) {
        // Keep the last known value if Cloudflare temporarily omits a row.
        pageViews = Math.floor(Number(previous.pageViews));
      } else {
        // Cloudflare rollups omit dates with no requests. Initialize a zero
        // snapshot; later refreshes replace it if delayed pageViews arrive.
        pageViews = 0;
        await saveDailySnapshot(bucket, date, pageViews);
      }
    }

    total += pageViews;
  }
  return total;
}

export async function GET() {
  try {
    const config = getCloudflareAnalyticsConfig();
    if (!config) {
      return NextResponse.json(
        { error: "Cloudflare Analytics is not configured.", source: "unavailable" },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }

    const bucket = getBlogImageBucket();
    const now = new Date();
    const today = utcDate(now);
    const [daily, last24Hours] = await Promise.all([
      queryDailyPageViews(
        config.apiToken,
        config.zoneId,
        BACKFILL_START_DATE,
        nextUtcDate(today),
      ),
      queryLast24HoursPageViews(config.apiToken, config.zoneId, now),
    ]);

    const total = await reconcileAndSumDailyPageViews(bucket, daily, today);
    return NextResponse.json(
      {
        today: daily.get(today) ?? 0,
        last24Hours,
        total,
        source: "cloudflare",
        metric: "pageViews",
        window: "last-24-hours-minute-buckets",
        totalMode: "reconciled-daily-pageviews-since-2026-11-17",
      },
      { headers: { "Cache-Control": "private, max-age=60" } },
    );
  } catch (error) {
    console.error("Visitor analytics reconciliation failed:", error);
    return NextResponse.json(
      { error: "Visitor analytics are temporarily unavailable.", source: "unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
