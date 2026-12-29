import { NextResponse } from 'next/server';
import { requireAdminRequest } from '../../../../../lib/ads/server/adminAuth';
import { readAdDb } from '../../../../../lib/ads/server/adStore';
import { buildGameRevenueReport, buildOverviewReport, toCsv } from '../../../../../lib/ads/server/adReportingService';

export async function GET(request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const dateFrom = searchParams.get('from') || '';
  const dateTo = searchParams.get('to') || '';
  const format = searchParams.get('format') || 'json';

  const db = await readAdDb(true);
  const overview = buildOverviewReport(db, { dateFrom, dateTo });
  const games = buildGameRevenueReport(db, { dateFrom, dateTo });

  if (format === 'csv') {
    const csv = toCsv(
      [
        'Game ID',
        'Game Name',
        'Provider Revenue',
        'Provider Coverage',
        'Direct Impressions',
        'Direct Clicks',
        'Total Impressions',
        'Total Clicks',
        'CTR (%)',
        'Currency',
      ],
      games.map((g) => [
        g.gameId,
        g.name,
        g.providerRevenue === null ? 'Not available at game level' : g.providerRevenue.toFixed(2),
        g.providerCoverage,
        g.directImpressions,
        g.directClicks,
        g.impressions,
        g.clicks,
        g.ctr === null ? 'N/A' : g.ctr.toFixed(2),
        overview.currency,
      ])
    );

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="gamiarc-ad-report-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  }

  return NextResponse.json({ overview, games });
}
