import { query } from '@fintrace/e2-data';
import { MarketBar, Timeframe } from '../contracts/MarketDataTypes.js';

export class MarketBarRepository {
  private static inMemoryBars: MarketBar[] = [];

  public static async upsertBars(bars: MarketBar[]): Promise<{ inserted: number; updated: number }> {
    let inserted = 0;
    let updated = 0;

    for (const bar of bars) {
      try {
        const sql = `
          INSERT INTO market_bars (
            instrument_id, provider, timeframe, bar_timestamp,
            open_price, high_price, low_price, close_price, volume, turnover,
            is_adjusted, source_timestamp, ingested_at
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, CURRENT_TIMESTAMP)
          ON CONFLICT (instrument_id, timeframe, bar_timestamp, provider) DO UPDATE SET
            open_price = EXCLUDED.open_price,
            high_price = EXCLUDED.high_price,
            low_price = EXCLUDED.low_price,
            close_price = EXCLUDED.close_price,
            volume = EXCLUDED.volume,
            turnover = EXCLUDED.turnover,
            ingested_at = CURRENT_TIMESTAMP
          RETURNING (xmax = 0) AS is_inserted;
        `;
        const params = [
          bar.instrumentId,
          bar.provider,
          bar.timeframe,
          bar.barTimestamp,
          bar.openPrice,
          bar.highPrice,
          bar.lowPrice,
          bar.closePrice,
          bar.volume || 0,
          bar.turnover || null,
          bar.isAdjusted || false,
          bar.sourceTimestamp || null,
        ];
        const res = await query(sql, params);
        if (res.rows[0]?.is_inserted) inserted++;
        else updated++;
      } catch {
        // In-memory fallback with duplicate prevention
        const key = `${bar.instrumentId}_${bar.timeframe}_${bar.barTimestamp}_${bar.provider}`;
        const existingIdx = this.inMemoryBars.findIndex(
          b => `${b.instrumentId}_${b.timeframe}_${b.barTimestamp}_${b.provider}` === key
        );

        if (existingIdx >= 0) {
          this.inMemoryBars[existingIdx] = { ...bar };
          updated++;
        } else {
          this.inMemoryBars.push({ ...bar, id: this.inMemoryBars.length + 1 });
          inserted++;
        }
      }
    }

    return { inserted, updated };
  }

  public static async findBars(
    instrumentId: number,
    timeframe: Timeframe = '1d',
    fromDate?: string,
    toDate?: string,
    limit = 500
  ): Promise<MarketBar[]> {
    try {
      let sql = 'SELECT * FROM market_bars WHERE instrument_id = $1 AND timeframe = $2';
      const params: any[] = [instrumentId, timeframe];

      if (fromDate) {
        params.push(fromDate);
        sql += ` AND bar_timestamp >= $${params.length}`;
      }
      if (toDate) {
        params.push(toDate);
        sql += ` AND bar_timestamp <= $${params.length}`;
      }

      sql += ` ORDER BY bar_timestamp ASC LIMIT $${params.length + 1}`;
      params.push(limit);

      const res = await query(sql, params);
      if (res.rows && res.rows.length > 0) {
        return res.rows.map(this.mapRowToBar);
      }
    } catch {}

    // In-memory fallback
    return this.inMemoryBars
      .filter(b => {
        if (b.instrumentId !== instrumentId) return false;
        if (b.timeframe !== timeframe) return false;
        if (fromDate && new Date(b.barTimestamp) < new Date(fromDate)) return false;
        if (toDate && new Date(b.barTimestamp) > new Date(toDate)) return false;
        return true;
      })
      .sort((a, b) => new Date(a.barTimestamp).getTime() - new Date(b.barTimestamp).getTime())
      .slice(0, limit);
  }

  private static mapRowToBar(row: any): MarketBar {
    return {
      id: row.id,
      instrumentId: row.instrument_id,
      provider: row.provider,
      timeframe: row.timeframe,
      barTimestamp: new Date(row.bar_timestamp).toISOString(),
      openPrice: parseFloat(row.open_price),
      highPrice: parseFloat(row.high_price),
      lowPrice: parseFloat(row.low_price),
      closePrice: parseFloat(row.close_price),
      volume: row.volume ? parseInt(row.volume, 10) : 0,
      turnover: row.turnover ? parseFloat(row.turnover) : null,
      isAdjusted: row.is_adjusted,
      sourceTimestamp: row.source_timestamp ? new Date(row.source_timestamp).toISOString() : null,
      ingestedAt: row.ingested_at ? new Date(row.ingested_at).toISOString() : undefined,
    };
  }
}
