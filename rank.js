// Pure ranking and export helpers. Unknown metrics stay unknown, distinct from 0.
(() => {
  'use strict';
  // A creation ID is a useful fallback, not a verified publication time.
  // Scheduled posts and delayed uploads can differ. Keep that distinction
  // visible both on the grid and in exports.
  function estimateTime(platform, id) {
    if (typeof id !== 'string') return null;
    let ms;
    if (platform === 'instagram' && /^[a-zA-Z0-9_-]{10,11}$/.test(id)) {
      const digits = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
      let value = 0n;
      for (const ch of id) value = (value << 6n) + BigInt(digits.indexOf(ch));
      ms = Number(value >> 23n) + 1314220021721;
    } else if (platform === 'tiktok' && /^\d{18,20}$/.test(id)) {
      ms = Number(BigInt(id) >> 32n) * 1000;
    }
    return ms >= Date.UTC(2012,0) && ms <= Date.now()+60000 ? ms : null;
  }
  function analyze(records, threshold) {
    const values = records.map(r => r.views).filter(Number.isFinite).sort((a,b) => a-b);
    const n = values.length;
    const median = n ? (values[Math.floor((n-1)/2)] + values[Math.floor(n/2)]) / 2 : null;
    const rows = records.map(row => {
      const multiple = n >= 3 && median > 0 && Number.isFinite(row.views) ? row.views / median : null;
      const engagement = row.views > 0 && Number.isFinite(row.likes) && Number.isFinite(row.comments) ?
        100 * (row.likes + row.comments) / row.views : null;
      return {...row, median, sample: n, multiple, winner: multiple !== null && multiple >= threshold, engagement};
    });
    return {rows, n, median, winners: rows.filter(r => r.winner)};
  }

  function sortBy(rows, field, ascending = false) {
    return rows.slice().sort((a,b) => {
      const x = a[field], y = b[field];
      if (!Number.isFinite(x)) return Number.isFinite(y) ? 1 : 0;
      if (!Number.isFinite(y)) return -1;
      return ascending ? x-y : y-x;
    });
  }

  function csv(rows, threshold) {
    const cells = [
      ['Rank','Platform','Creator','Link','Views','Profile median views','Sample size','Multiple of median',
        'Winner threshold','Winner','Likes','Comments','Shares','Reposts','Engagement (%)','Posted (UTC)','Date source','Caption'],
      ...rows.map((r,i) => [i+1,r.platform,r.handle,r.url,r.views,r.median,r.sample,
        r.multiple?.toFixed(4),threshold,r.multiple == null ? '' : r.multiple >= threshold ? 'Yes' : 'No',
        r.likes,r.comments,r.shares,r.reposts,r.engagement?.toFixed(4),
        r.timestamp ? new Date(r.timestamp).toISOString().slice(0,r.dateOnly ? 10 : 24) : '',
        !r.timestamp ? '' : r.estimated ? 'Estimated creation time' : r.dateOnly ? 'Page date only' : 'Page',r.caption])
    ];
    function quote(value) {
      let text = String(value ?? '').replace(/\0/g, '');
      if (/^(?:[\t\r\n]|[\s\u200b-\u200f\ufeff]*[=+@\-＝＋＠－])/.test(text)) text = "'" + text;
      return '"' + text.replaceAll('"','""') + '"';
    }
    return '\uFEFF' + cells.map(row => row.map(quote).join(',')).join('\r\n') + '\r\n';
  }
  globalThis.ReelRank = Object.freeze({analyze, sortBy, csv, estimateTime});
})();
