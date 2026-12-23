(function() {
  'use strict';
  const compact = new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1});
  const dates = new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric'});
  const calendar = new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
  const clock = new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit'});
  const items = new Map();
  const styles = new CSSStyleSheet();
  styles.replaceSync(`
    :host { all:initial!important; position:absolute!important; inset:0!important; display:block!important;
      pointer-events:none!important; user-select:none!important; z-index:8!important; overflow:hidden!important;
      contain:layout paint style!important; container-type:inline-size!important; direction:ltr!important; color-scheme:dark!important; }
    * { box-sizing:border-box; pointer-events:none!important; }
    [hidden] { display:none!important; }
    .badge,.strip { position:absolute; display:flex; align-items:center; font:650 clamp(11px,5.4cqw,15px)/1.23 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;
      color:white; -webkit-font-smoothing:antialiased; letter-spacing:-.14px; font-variant-numeric:tabular-nums; }
    .badge { top:7px; left:50%; transform:translateX(-50%); padding:6px 10px; gap:6px; border-radius:9px;
      background:#16161b; white-space:nowrap; }
    :host([data-stacked]) .badge { min-height:40px; min-width:96px; justify-content:center; }
    .badge::before { content:""; width:15px; height:13px; transform:skew(-11deg); color:#ff6639;
      background:linear-gradient(currentColor 0 0) left bottom / 4px 5px no-repeat,
        linear-gradient(currentColor 0 0) center bottom / 4px 9px no-repeat,
        linear-gradient(currentColor 0 0) right bottom / 4px 13px no-repeat; }
    .badge.won::before { color:white; }
    .badge.won { background:#ea4219; }
    .badge small { font:550 .85em/1.1 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif; border-left:1px solid #ffffff66; padding-left:6px; }
    .strip { bottom:0; left:0; right:0; align-items:flex-start; flex-direction:column; gap:5px;
      background:linear-gradient(0deg,#0b0b10fa 0%,#0b0b10fa 29%,#0b0b10d9 60%,#0b0b1075 80%,transparent 100%);
      text-shadow:0 1px 3px #0009; padding:24px clamp(7px,4cqw,13px) 11px; }
    :host([data-stacked]) .strip { min-height:98px; justify-content:flex-end;
      background:linear-gradient(0deg,#111116 0%,#111116 78%,transparent); }
    .line,.stat { display:flex; align-items:center; gap:4px; white-space:nowrap; }
    .line { width:100%; flex-wrap:wrap; gap:3px clamp(6px,4cqw,14px); }
    svg { width:1.04em; height:1.04em; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round; }
    .extra,.when { font-size:clamp(10px,4.55cqw,13px); font-weight:540; letter-spacing:0; color:#f3f3f5; }
    .extra { color:#fff; }
    .when { gap:5px; }
    @container (max-width:170px) {
      .strip {padding:17px 5px 6px;gap:3px;font-size:clamp(9px,6.3cqw,11px)}
      .line {gap:3px 6px} .stat {gap:2px} .when,.extra {font-size:clamp(8px,5.8cqw,10px)}
      .badge {top:5px;font-size:10px;padding:4px 7px}
    }
    @container (max-width:110px) { .extra,.when svg,.badge small {display:none} }
  `);
  const icons={
    views:'<path fill="currentColor" stroke="none" d="m5 3 16 9-16 9Z"/>',
    likes:'<path fill="currentColor" d="M12 21 4.3 13.4C-2 6 7 .4 12 6.5 17 .4 26 6 19.7 13.4Z"/>',
    comments:'<path d="M21 11.5a9 9 0 0 1-13 8L3 21l1.5-5A9 9 0 1 1 21 11.5Z"/>',
    reposts:'<path d="m16 2 4 4-4 4M4 11V9a3 3 0 0 1 3-3h13M8 22l-4-4 4-4m12-1v2a3 3 0 0 1-3 3H4"/>',
    shares:'<path d="m3 10 18-7-7 18-3-8-8-3 18-7-10 10"/>',
    date:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>'
  };
  function label(r) {
    if (!r.timestamp) return 'Date —';
    if (r.dateOnly) return calendar.format(r.timestamp);
    return (r.estimated ? '~' : '') + dates.format(r.timestamp) + ' · ' + clock.format(r.timestamp);
  }
  function age(r) {
    if(!r.timestamp) return '';
    const mins = Math.floor((Date.now()-r.timestamp)/60000);
    if (mins < 0 || r.dateOnly && mins < 1440) return '';
    if (mins < 60) return `${mins}m`;
    if (mins < 1440) return `${Math.floor(mins/60)}h`;
    return `${Math.floor(mins/1440)}d`;
  }
  // On signed-in Instagram a relative inline link can wrap a block cover.
  // The link's union box is full size, but absolute children resolve to a
  // zero-size inline fragment. Anchor the overlay to the matching card box.
  function findBox(anchor,tile) {
    const rect = anchor.getBoundingClientRect();
    const sized = b => b.width >= 65 && b.height >= 90;
    const matches = b => sized(b) && (!sized(rect) ||
      Math.abs(b.left-rect.left) < 4 && Math.abs(b.top-rect.top) < 4 &&
      Math.abs(b.width-rect.width) < 5 && Math.abs(b.height-rect.height) < 5);
    const parent = anchor.parentElement;
    if (parent && parent !== document.body && matches(parent.getBoundingClientRect()) &&
        !['inline','contents'].includes(getComputedStyle(parent).display) &&
        parent.querySelectorAll('a[href*="/reel/"],a[href*="/reels/"],a[href*="/p/"],a[href*="/video/"]').length === 1) {
      return parent;
    }
    if (sized(rect) && !['inline','contents'].includes(getComputedStyle(anchor).display)) return anchor;
    for (const el of [tile,...anchor.children]) {
      if (el === anchor || el.matches('img,video,svg,[data-reelrank]')) continue;
      if (matches(el.getBoundingClientRect()) && !['inline','contents'].includes(getComputedStyle(el).display)) return el;
    }
    return null;
  }
  function mount(box,reposition) {
    const host = document.createElement('span');
    host.setAttribute('data-reelrank','stats');
    const shadow = host.attachShadow({mode:'closed'});
    shadow.adoptedStyleSheets = [styles];
    const stat = k => `<span class="stat ${k}"><svg aria-hidden="true" viewBox="0 0 24 24">${icons[k]}</svg><span></span></span>`;
    shadow.innerHTML = `<span class="badge"><span></span><small></small></span>
      <span class="strip">
        <span class="line">${['views','likes','comments'].map(stat).join('')}</span>
        <span class="line extra"><span class="er"></span>${stat('shares')}${stat('reposts')}</span>
        <span class="line when">${stat('date')}</span>
      </span>`;
    const pos = box.style.position;
    if (reposition) box.style.position = 'relative';
    box.append(host);
    const badge = shadow.querySelector('.badge');
    let last, lastBadge;
    function update(r,threshold) {
      const stacked = !!box.querySelector(':scope > .easy-kol-ins-poster-data, :scope > .__efluns_created_time');
      host.toggleAttribute('data-stacked',stacked);
      const elapsed = age(r);
      // Loading a row can change the median without changing any counts.
      // Only touch the badge when its displayed value or winner status changes.
      const won = r.multiple != null && r.multiple >= threshold;
      let text = '';
      if (r.multiple != null) {
        const rounded = Math.round(r.multiple*10)/10;
        text = r.multiple > 0 && r.multiple < .1 ? '<0.1×' :
          (r.multiple < threshold && rounded === threshold ? '<' : '') + rounded.toLocaleString('en-US') + '×';
      }
      const badgeKey = [text,won,elapsed].join('|');
      if (badgeKey !== lastBadge) {
        lastBadge = badgeKey;
        badge.hidden = !text;
        badge.firstElementChild.textContent = text;
        badge.classList.toggle('won',won);
        badge.lastElementChild.hidden = !elapsed;
        badge.lastElementChild.textContent = elapsed;
      }
      const signature = [r.id,r.views,r.likes,r.comments,r.reposts,r.shares,r.timestamp,r.estimated,r.dateOnly].join('|');
      if (signature === last) return;
      last = signature;
      for (const k of ['views','likes','comments','shares','reposts']) {
        const el = shadow.querySelector('.'+k);
        el.hidden = r[k] == null && (k === 'shares' || k === 'reposts');
        el.lastElementChild.textContent = r[k] == null ? '—' : compact.format(r[k]);
        el.setAttribute('aria-label',k + ' ' + (r[k] ?? 'unavailable'));
      }
      shadow.querySelector('.extra').hidden = r.engagement == null && r.reposts == null && r.shares == null;
      shadow.querySelector('.er').hidden = r.engagement == null;
      shadow.querySelector('.er').textContent = r.engagement == null ? '' : 'ER ' + r.engagement.toFixed(2) + '%';
      shadow.querySelector('.date span').textContent = label(r);
    }
    function dispose() {
      host.remove();
      if (reposition && box.style.position === 'relative') box.style.position = pos;
    }
    return {host,update,dispose};
  }
  // A mounted overlay follows its card using inset:0. Observe only cards
  // still waiting for their first usable size, not every new, sized tile.
  const watching = new Set();
  let redraw, frame;
  const resized = new ResizeObserver(() => {
    if (frame || !redraw) return;
    frame = requestAnimationFrame(() => { frame = 0; redraw?.(); });
  });
  function clear() {
    redraw = null;
    cancelAnimationFrame(frame);
    frame = 0;
    resized.disconnect();
    watching.clear();
    for (const item of items.values()) item.dispose();
    items.clear();
  }
  function draw(ctx,records,threshold,links = globalThis.ReelRankDOM.tiles(ctx)) {
    redraw = () => draw(ctx,records,threshold,links);
    const rows = new Map(records.map(r => [r.id,r]));
    const targets = new Map();
    const active = new Set();
    // Finish all layout/style reads before inserting or removing any hosts.
    for (const {id,anchor,tile} of links) {
      if (!rows.has(id) || !anchor.isConnected) continue;
      const box = findBox(anchor,tile);
      if (box) {
        const reposition = !items.has(box) && getComputedStyle(box).position === 'static';
        targets.set(box,{row:rows.get(id),reposition});
      } else {
        const watch = anchor.parentElement || anchor;
        active.add(watch);
        if (!watching.has(watch)) { resized.observe(watch); watching.add(watch); }
      }
    }
    for (const el of watching) {
      if (!active.has(el)) { resized.unobserve(el); watching.delete(el); }
    }
    for (const [box,item] of items) {
      if (!targets.has(box)) {
        item.dispose();
        items.delete(box);
      }
    }
    for (const [box,{row,reposition}] of targets) {
      if (!items.has(box)) items.set(box,mount(box,reposition));
      const item = items.get(box);
      if (item.host.parentElement !== box) box.append(item.host);
      item.update(row,threshold);
    }
  }
  globalThis.ReelRankGrid = {draw,clear,label};
})();
