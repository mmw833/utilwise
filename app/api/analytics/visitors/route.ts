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
type HourlyAnalyticsGroup = {
  dimensions?: { datetime?: string };
  sum?: { pageViews?: number };
};
type CloudflareAnalyticsResponse = {
  data?: {
    viewer?: {
      zones?: Array<{
        dailyPageViews?: DailyAnalyticsGroup[];
        hourlyPageViews?: HourlyAnalyticsGroup[];
      }>;
    };
  };
  errors?: Array<{ message?: string }>;
};

const DAILY_PREFIX = "visitor-stats/pageviews-daily/";
const BACKFILL_START_DATE = "2026-11-17";
const HOURS_PER_DAY = 24;
const DAILY_RECONCILE_DAYS = 28;
const HOURLY_QUERY_LIMIT = 100;

type DailySnapshot = { pageViews: number; hasMetadata: boolean };
type R2ListObject = { key: string; customMetadata?: Record<string, string> };
type R2ListResult = { objects: R2ListObject[]; truncated: boolean; cursor?: string };

function utcDate(now: Date): string {
  return now.toISOString().slice(0, 10);
}

function dailyReconcileStartDate(today: string): string {
  const start = new Date(`${today}T00:00:00.000Z`);
  start.setUTCDate(start.getUTCDate() - (DAILY_RECONCILE_DAYS - 1));
  const candidate = utcDate(start);
  return candidate < BACKFILL_START_DATE ? BACKFILL_START_DATE : candidate;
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
 * Query the last 24 complete UTC hour buckets using Cloudflare's total pageViews
 * field. Do not sum browserMap: requests that are not assigned a browser family
 * can otherwise be omitted from the displayed total.
 */
async function queryLast24HoursPageViews(
  apiToken: string,
  zoneId: string,
  now: Date,
): Promise<number> {
  const completedHour = new Date(now);
  completedHour.setUTCMinutes(0, 0, 0);
  const end = completedHour.toISOString();
  const start = new Date(completedHour.getTime() - HOURS_PER_DAY * 60 * 60 * 1000).toISOString();

  const query = `
    query SiteLast24HoursPageViews($zoneTag: String!, $start: Time!, $end: Time!) {
      viewer {
        zones(filter: { zoneTag: $zoneTag }) {
          hourlyPageViews: httpRequests1hGroups(
            limit: ${HOURLY_QUERY_LIMIT}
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

  const zone = await queryCloudflare<{ hourlyPageViews?: HourlyAnalyticsGroup[] }>(
    apiToken,
    query,
    { zoneTag: zoneId, start, end },
  );
  const rows = zone.hourlyPageViews;
  if (!Array.isArray(rows) || rows.length > HOURS_PER_DAY) {
    throw new Error("Cloudflare returned incomplete hourly page-view data.");
  }

  const seenHours = new Set<string>();
  let total = 0;
  for (const row of rows) {
    const datetime = row.dimensions?.datetime;
    const pageViews = row.sum?.pageViews;
    if (!datetime || !Number.isFinite(pageViews)) {
      throw new Error("Cloudflare returned an invalid hourly page-view row.");
    }
    const timestamp = Date.parse(datetime);
    if (
      !Number.isFinite(timestamp) ||
      timestamp < completedHour.getTime() - HOURS_PER_DAY * 60 * 60 * 1000 ||
      timestamp >= completedHour.getTime() ||
      timestamp % (60 * 60 * 1000) !== 0 ||
      seenHours.has(datetime)
    ) {
      throw new Error("Cloudflare returned an out-of-range or duplicate hourly bucket.");
    }
    seenHours.add(datetime);
    total += Math.max(0, Math.floor(Number(pageViews)));
  }
  return total;
}

async function saveDailySnapshot(
  bucket: ReturnType<typeof getBlogImageBucket>,
  date: string,
  pageViews: number,
): Promise<void> {
  const metadataBucket = bucket as unknown as {
    put(
      key: string,
      value: Uint8Array,
      options: {
        httpMetadata: { contentType: string };
        customMetadata: Record<string, string>;
      },
    ): Promise<unknown>;
  };
  await metadataBucket.put(
    DAILY_PREFIX + date + ".json",
    new TextEncoder().encode(JSON.stringify({ date, pageViews })),
    {
      httpMetadata: { contentType: "application/json" },
      customMetadata: { date, pageViews: String(pageViews) },
    },
  );
}

async function loadDailySnapshots(
  bucket: ReturnType<typeof getBlogImageBucket>,
): Promise<Map<string, DailySnapshot>> {
  const snapshots = new Map<string, DailySnapshot>();
  let cursor: string | undefined;

  do {
    const page: R2ListResult = await (bucket as unknown as {
      list(options: {
        prefix: string;
        cursor?: string;
        include: string[];
      }): Promise<R2ListResult>;
    }).list({
      prefix: DAILY_PREFIX,
      include: ["customMetadata"],
      ...(cursor ? { cursor } : {}),
    });

    for (const object of page.objects) {
      const match = object.key.match(/^visitor-stats\/pageviews-daily\/(\d{4}-\d{2}-\d{2})\.json$/);
      if (!match) continue;
      const date = match[1];
      const metadata = object.customMetadata;
      const metadataValue = metadata?.date === date ? Number(metadata.pageViews) : NaN;

      if (Number.isFinite(metadataValue) && metadataValue >= 0) {
        snapshots.set(date, { pageViews: Math.floor(metadataValue), hasMetadata: true });
        continue;
      }

      // Migrate legacy snapshots that predate R2 custom metadata.
      const legacy = await readJson<{ date?: string; pageViews?: number }>(bucket, object.key);
      if (legacy?.date !== date || !Number.isFinite(legacy.pageViews) || Number(legacy.pageViews) < 0) {
        throw new Error("A stored daily page-view snapshot is invalid.");
      }
      snapshots.set(date, { pageViews: Math.floor(Number(legacy.pageViews)), hasMetadata: false });
    }

    cursor = page.truncated ? page.cursor : undefined;
    if (page.truncated && !cursor) {
      throw new Error("R2 daily snapshot listing was truncated without a cursor.");
    }
  } while (cursor);

  return snapshots;
}

async function reconcileAndSumDailyPageViews(
  bucket: ReturnType<typeof getBlogImageBucket>,
  cloudflareDaily: Map<string, number>,
  today: string,
): Promise<number> {
  const snapshots = await loadDailySnapshots(bucket);
  let total = 0;

  for (const date of dateRangeInclusive(BACKFILL_START_DATE, today)) {
    const previous = snapshots.get(date);
    const freshValue = cloudflareDaily.get(date);
    let pageViews: number;

    if (freshValue !== undefined) {
      pageViews = freshValue;
      if (!previous || previous.pageViews !== pageViews || !previous.hasMetadata) {
        await saveDailySnapshot(bucket, date, pageViews);
      }
    } else if (previous) {
      // Keep the last known value if Cloudflare temporarily omits a row.
      pageViews = previous.pageViews;
      if (!previous.hasMetadata) {
        await saveDailySnapshot(bucket, date, pageViews);
      }
    } else {
      // Cloudflare rollups omit dates with no requests. Initialize a zero
      // snapshot; later refreshes replace it if delayed pageViews appear.
      pageViews = 0;
      await saveDailySnapshot(bucket, date, pageViews);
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
        dailyReconcileStartDate(today),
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
        window: "last-24-completed-hours",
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
