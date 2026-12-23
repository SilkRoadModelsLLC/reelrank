(() => {
  'use strict';
  const dom = globalThis.ReelRankDOM;
  const rank = globalThis.ReelRank;
  const meta = globalThis.ReelRankMeta;
  const overlays = globalThis.ReelRankGrid;
  const mark = `<svg class="mark" viewBox="0 0 64 64" aria-hidden="true">
    <rect width="64" height="64" rx="15" fill="#ff572e"/>
    <path fill="#181818" d="M8 48l3-14h10l-3 14zM23 48l5.5-24h10L33 48zM38 48l8-34h10l-8 34z"/></svg>`;
  const paths = {
    instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>',
    tiktok:'<path d="M10 11a5 5 0 1 0 4 5V3c1 3 3 5 6 5v3c-2 0-4-1-6-2"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    order:'<path d="M6 4v16m-4-4 4 4 4-4m1-11h10m-10 5h7m-7 5h4"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    export:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
    link:'<path d="m9 15 6-6m-5-2 3-3a5 5 0 0 1 7 7l-3 3M7 10l-3 3a5 5 0 0 0 7 7l3-3"/>',
    bookmark:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z"/>',
    flame:'<path d="M12 2c1 6-3 7-3 10-2-1-2-3-2-4C1 15 6 22 12 22s11-6 6-13c-1 2-1 3-2 3 1-4-2-8-4-10Z"/>',
    views:'<path fill="currentColor" stroke="none" d="M5 4a1.7 1.7 0 0 1 2.6-1.4l13 8a1.6 1.6 0 0 1 0 2.8l-13 8A1.7 1.7 0 0 1 5 20Z"/>',
    likes:'<path d="M12 21 4.3 13.4C-2 6 7 .4 12 6.5 17 .4 26 6 19.7 13.4Z"/>',
    comments:'<path d="M21 11.5a9 9 0 0 1-13 8L3 21l1.5-5A9 9 0 1 1 21 11.5Z"/>',
    shares:'<path d="m3 10 18-7-7 18-3-8-8-3 18-7-10 10"/>',
    reposts:'<path d="m16 2 4 4-4 4M4 11V9a3 3 0 0 1 3-3h13M8 22l-4-4 4-4m12-1v2a3 3 0 0 1-3 3H4"/>',
    timestamp:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
    engagement:'<path d="m3 17 6-6 4 4L21 6m-7 0h7v7"/>',
    multiple:'<path d="m3 17 6-6 4 4L21 6m-7 0h7v7"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
    stop:'<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
    more:'<path d="M12 3v17m-7-7 7 7 7-7"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'
  };
  const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
  const fields = {views:'Views', multiple:'View multiple', likes:'Likes', comments:'Comments', engagement:'Engagement', shares:'Shares', reposts:'Reposts', timestamp:'Date posted'};
  const thresholds = [1.5,2,3,4,5,7,10];
  const host = document.createElement('div');
  const root = host.attachShadow({mode:'closed'});
  // Only extension-owned markup is used in templates. Profile data is inserted as text.
  root.innerHTML = `<style>${globalThis.ReelRankStyle}</style>
    <button type="button" class="launch" hidden>${mark}<span id="action"></span><span class="amount" hidden></span></button>
    <div class="scrim" hidden>
      <section class="shell" role="dialog" aria-modal="true" aria-label="ReelRank">
        <div class="top">
          <div class="row">
            <div class="brand">${mark}<span>ReelRank</span></div><span class="divider"></span>
            <div class="who"></div>
          </div>
          <div class="tools">
            <button class="box" id="copy" title="Copy links in the current results" aria-label="Copy links">${icon('link')}<span>Copy links</span></button>
            <button class="box primary" id="export" title="Export the current results to CSV" aria-label="Export CSV">${icon('export')}<span>Export CSV</span></button>
            <span class="divider"></span>
            <button class="icon" id="close" title="Back to profile (Esc)" aria-label="Back to profile">${icon('close')}</button>
          </div>
        </div>
        <div class="bar">
          <div class="tabs" role="group" aria-label="Filter posts">
            <button class="tab" data-view="all"><span id="allLabel"></span><span class="qty"></span></button>
            <button class="tab" data-view="winners">${icon('flame')}Winners<span class="qty"></span></button>
            <button class="tab" data-view="saved">${icon('bookmark')}Saved<span class="qty"></span></button>
          </div>
          <div class="filters">
            <span class="muted">Winner ≥</span>
            <div class="control" title="Minimum views as a multiple of this profile’s median">
              <select id="limit" aria-label="Winner threshold">${thresholds.map(x=>`<option value="${x}">${x}× median</option>`).join('')}</select>${icon('down')}
            </div>
            <span class="divider"></span>
            <div class="control">
              <select id="sort" aria-label="Sort by">${Object.entries(fields).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select>${icon('down')}
            </div>
            <button id="direction" class="box">${icon('order')}</button>
          </div>
        </div>
        <div id="list" tabindex="-1" aria-label="Ranked posts">
          <div class="grid"></div>
          <div class="empty" hidden></div>
        </div>
        <div class="bottom">
          <div class="row summary"><span class="dot"></span><span id="summary"></span><button id="info" class="icon" aria-expanded="false" aria-label="How rankings work" title="How rankings work">${icon('info')}</button></div>
          <div class="line">
            <button id="overlay" class="box" role="switch" aria-checked="true" title="Show stats directly on profile tiles">Grid stats<span></span></button>
            <span class="muted whenWide" id="hint"></span>
            <button class="box" id="load" title="Scroll the profile until at least 50 more posts appear or the grid stops growing">${icon('more')}Load 50 more</button>
          </div>
        </div>
        <div class="explain" hidden>
          <b>How rankings work</b>
          <p>Each badge compares views to the median of this profile’s loaded videos. A 3× winner has at least three times that median. We need three view counts and a positive median.</p>
          <p>ER = (likes + comments) ÷ views. Hidden or missing counts show as — and sort last. Some counts are rounded.</p>
          <p>Times are local. A ~ marks an estimated creation time from the post ID. Publishing can happen later.</p>
          <p>Saved posts keep their stats and comparison from when you saved them, across profiles on this browser. Cover links may expire.</p>
        </div>
        <div id="notice" role="status" hidden></div>
      </section>
    </div>`;
  const $ = selector => root.querySelector(selector);
  const launch = $('.launch'), scrim = $('.scrim'), grid = $('.grid');
  const data = new Map();
  const saved = new Map();
  const cache = new Map();
  const compact = new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1});
  const dates = new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'2-digit'});
  const keyOf = r => 'clip:' + r.platform + ':' + r.id;
  let ctx = null, lastPath = '', view = 'all', field = 'views', ascending = false, threshold = 3;
  let current = [], scanTimer, loadTimer, noticeTimer, running = false, profileKey = '';
  let started = 0, stale = 0, iterations = 0, previous = 0;
  let pageFocus, observer, settingsLoaded = false, gridStats = true;
  let tileCache = new WeakMap(), links = [], idleScan, analysis, analyzedThreshold;

  function reportForGrid() {
    if (!analysis || analyzedThreshold !== threshold) {
      analysis = rank.analyze([...data.values()], threshold);
      analyzedThreshold = threshold;
    }
    return analysis;
  }

  function notice(message) {
    clearTimeout(noticeTimer);
    const node = $('#notice');
    node.textContent = message;
    node.hidden = false;
    noticeTimer = setTimeout(() => node.hidden = true, 3200);
  }
  function format(n, k) {
    if (!Number.isFinite(n)) return '—';
    if (k === 'timestamp') return dates.format(n);
    if (k === 'engagement') return n.toFixed(2) + '%';
    if (k === 'multiple') {
      if (n > 0 && n < .1) return '<0.1×';
      // Avoid rounding a near miss up to the cut-off on a non-winning badge.
      const rounded = Math.round(n*10)/10;
      return (rounded === threshold && n < threshold ? '<' : '') + rounded.toLocaleString('en-US') + '×';
    }
    return compact.format(n);
  }
  function info(open) {
    $('.explain').hidden = !open;
    $('#info').setAttribute('aria-expanded', String(open));
  }
  async function copyLinks(rows) {
    try {
      await navigator.clipboard.writeText(rows.map(r=>r.url).join('\n'));
      notice(rows.length === 1 ? 'Link copied' : `${rows.length} links copied`);
    } catch { notice('Clipboard unavailable. Try Export CSV.'); }
  }
  function exportCsv() {
    if (!current.length) return;
    const url = URL.createObjectURL(new Blob([rank.csv(current,threshold)],{type:'text/csv;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = `reelrank-${view === 'saved' ? 'saved' : ctx.handle + '-' + view}-${new Date().toISOString().slice(0,10)}.csv`;
    root.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  async function toggleSaved(row) {
    const key = keyOf(row), removing = saved.has(key);
    try {
      if (removing) await chrome.storage.local.remove(key);
      else await chrome.storage.local.set({[key]:row});
      notice(removing ? 'Removed from Saved' : 'Saved in this browser');
    } catch { notice('Could not update Saved. Check extension storage or refresh the page.'); }
  }

  function safeCover(value) {
    if (!value || value.length > 8192) return '';
    try {
      const u = new URL(value);
      if (u.protocol === 'https:' && !u.port && !u.username && !u.password &&
        /(^|\.)(?:cdninstagram\.com|instagram\.com|fbcdn\.net|tiktokcdn(?:-us|-eu)?\.com|tiktokv\.com|tiktok\.com|muscdn\.com|byteoversea\.com|ibytedtos\.com)$/.test(u.hostname)) return u.href;
    } catch { /* Missing or malformed thumbnail */ }
    return '';
  }

  function makeCard(r) {
    const card = document.createElement('article');
    card.className = 'card';
    const key = keyOf(r);
    card.innerHTML = `<div class="fallback">${icon('views')}</div>
      <a target="_blank" rel="noopener noreferrer">
        <span class="pill"></span>
        <span class="byline"></span>
        <span class="big"></span>
        <span class="stats"></span>
        <span class="dateLine"></span>
      </a>
      <button class="save">${icon('bookmark')}</button>
      <button class="copyOne" aria-label="Copy post link" title="Copy post link">${icon('link')}</button>`;
    const link = card.querySelector('a');
    const save = card.querySelector('.save');
    const pill = card.querySelector('.pill');
    const byline = card.querySelector('.byline');
    const big = card.querySelector('.big');
    const stats = card.querySelector('.stats');
    let lastSrc, preview, lastRender;
    card.querySelector('.copyOne').onclick = () => copyLinks([r]);
    save.onclick = () => toggleSaved(r);
    function update(row) {
      r = row;
      // Do not request another site's saved images inside this profile page.
      const src = r.platform === ctx.platform ? r.thumbnail : '';
      if (src !== lastSrc) {
        preview?.remove();
        lastSrc = src;
        if (lastSrc) {
          const img = new Image();
          img.className = 'cover';
          img.loading = 'lazy';
          img.decoding = 'async';
          img.referrerPolicy = 'no-referrer';
          img.alt = '';
          img.onerror = () => img.remove();
          img.src = lastSrc;
          link.before(img);
          preview = img;
        }
      }
      const marked = saved.has(key);
      const signature = [view,field,threshold,marked,r.views,r.likes,r.comments,r.shares,r.reposts,r.timestamp,r.estimated,r.dateOnly,r.multiple,r.median,r.caption].join('|');
      if (lastRender === signature) return;
      lastRender = signature;
      link.href = r.url;
      const hot = r.multiple != null && r.multiple >= threshold;
      const primary = field === 'multiple' || field === 'timestamp' ? 'views' : field;
      link.title = [`@${r.handle}`, ...['views','likes','comments','shares','reposts','engagement'].filter(k=>r[k]!=null).map(k=>
        `${fields[k]} · ${k==='engagement' ? format(r[k],k) : r[k].toLocaleString('en-US')}`),
        (r.estimated ? 'Estimated creation · ' : '') + overlays.label(r),r.caption].filter(Boolean).join('\n');
      link.setAttribute('aria-label', `Open @${r.handle} post, ${format(r.views,'views')} views, ${format(r.likes,'likes')} likes, ${format(r.comments,'comments')} comments`);
      pill.hidden = r.multiple == null;
      pill.classList.toggle('hot',hot);
      pill.innerHTML = hot ? icon('flame') : '';
      pill.append(format(r.multiple,'multiple'));
      pill.title = `Median of ${r.sample} posts · ${format(r.median,'views')} views`;
      save.setAttribute('aria-pressed', String(marked));
      save.title = marked ? 'Remove from Saved' : 'Save post';
      save.setAttribute('aria-label',save.title);
      byline.textContent = view === 'saved' ? '@' + r.handle : '';
      byline.hidden = view !== 'saved';
      big.innerHTML = icon(primary);
      big.append(format(r[primary],primary));
      const when = link.querySelector('.dateLine');
      when.textContent = overlays.label(r);
      when.hidden = !r.timestamp;
      stats.replaceChildren();
      const secondary = ['views','likes','comments'].filter(k=>k!==primary).slice(0,2);
      for (const k of secondary) {
        const stat = document.createElement('span');
        stat.innerHTML = icon(k);
        stat.append(format(r[k],k));
        stats.append(stat);
      }
    }
    return {card,update};
  }

  function showEmpty(report) {
    const empty = $('.empty');
    empty.hidden = !!current.length;
    if (empty.hidden) return;
    let title, description, glyph;
    if (view === 'saved') {
      title = 'No saved posts yet';
      description = 'Use the bookmark on a post to keep it here. Saved posts stay in this browser across profiles.';
      glyph = 'bookmark';
    } else if (!report.rows.length) {
      title = 'Waiting for the profile grid';
      description = 'Return to the profile and let the videos load. Sign in on the site if needed, then reopen ReelRank.';
      glyph = 'grid';
    } else if (report.n < 3 || !report.median) {
      title = 'More view counts needed';
      description = 'Load at least three videos with view counts and a median above zero to find winners.';
      glyph = 'views';
    } else {
      title = 'No winners at ' + threshold + '× yet';
      description = `This cutoff needs ${Math.ceil(threshold*report.median).toLocaleString('en-US')} views. Try a lower multiple or load more posts.`;
      glyph = 'flame';
    }
    empty.innerHTML = `${icon(glyph)}<strong></strong><p></p><button class="box"></button>`;
    empty.querySelector('strong').textContent = title;
    empty.querySelector('p').textContent = description;
    const back = empty.querySelector('button');
    back.textContent = view === 'all' ? 'Back to profile' : 'Show all posts';
    back.onclick = () => view === 'all' ? close() : changeView('all');
  }
  function render(reset=false) {
    if (scrim.hidden || !ctx) return;
    const report = reportForGrid();
    const groups = {all:report.rows, winners:report.winners, saved:[...saved.values()]};
    const shown = groups[view];
    const library = view === 'saved';
    const video = ctx.platform === 'tiktok';
    const who = $('.who');
    who.innerHTML = icon(library ? 'bookmark' : ctx.platform) + '<span></span>';
    who.lastElementChild.textContent = library ? 'Saved posts' : '@' + ctx.handle;
    $('#allLabel').textContent = video ? 'All videos' : 'All Reels';
    for (const tab of root.querySelectorAll('.tab')) {
      const name = tab.dataset.view;
      tab.setAttribute('aria-pressed', String(view === name));
      tab.querySelector('.qty').textContent = groups[name].length;
    }
    $('#limit').value = threshold;
    // Disable a metric only when no post exposes it. Missing individual values always sort last.
    const source = library ? shown : report.rows;
    const usable = k => k === 'views' || source.some(r => Number.isFinite(r[k]));
    for (const opt of $('#sort').options) opt.disabled = !usable(opt.value);
    if (!usable(field)) field = 'views';
    $('#sort').value = field;
    const arrow = $('#direction');
    arrow.classList.toggle('asc',ascending);
    arrow.title = ascending ? 'Ascending. Switch to descending' : 'Descending. Switch to ascending';
    arrow.setAttribute('aria-label',arrow.title);
    current = rank.sortBy(shown, field, ascending);
    $('#copy').disabled = $('#export').disabled = !current.length;
    showEmpty(report);
    const keep = new Set(current.map(keyOf));
    for (const [key, item] of cache) {
      if (!keep.has(key)) { item.card.remove(); cache.delete(key); }
    }
    let next = grid.firstElementChild;
    for (const row of current) {
      const key = keyOf(row);
      if (!cache.has(key)) cache.set(key,makeCard(row));
      const item = cache.get(key);
      item.update(row);
      if (item.card !== next) grid.insertBefore(item.card,next);
      next = item.card.nextElementSibling;
    }
    if (reset) $('#list').scrollTop = 0;
    const summary = $('#summary');
    summary.textContent = library ? 'Saved locally · Stats at time of save' :
      (report.n !== report.rows.length ? `${report.n} of ${data.size} with views` : `${data.size} loaded`) +
      (report.n ? `  ·  Median ${format(report.median,'views')} views` : '');
    if (!library && report.n) summary.title = 'Median views · ' + report.median.toLocaleString('en-US');
    else summary.removeAttribute('title');
    $('#load').parentNode.hidden = library;
    $('#load').disabled = !data.size;
    $('#load').innerHTML = running ? icon('stop') + 'Stop' : icon('more') + 'Load 50 more';
    $('#hint').textContent = running ? `Loading · ${data.size-started} more found` : '';
    $('#overlay').setAttribute('aria-checked', String(gridStats));
  }
  function changeView(value) {
    if (value === 'saved') stop();
    view = value;
    render(true);
  }
  function updateGrid() {
    if (!ctx || !gridStats || lastPath !== location.pathname) return overlays.clear();
    overlays.draw(ctx,reportForGrid().rows,threshold,links);
  }
  function cancelScan() {
    clearTimeout(scanTimer);
    if (idleScan != null) cancelIdleCallback(idleScan);
    idleScan = scanTimer = null;
  }
  function scan() {
    cancelScan();
    if (!ctx || location.pathname !== lastPath || !host.isConnected) return;
    links = [];
    const rows = dom.scan(ctx,document,{links,cache:tileCache});
    const additional = meta.read(ctx,rows.map(r=>r.id));
    let changed = false;
    for (const row of rows) {
      const extra = additional.get(row.id);
      const merged = {...row,...extra,platform:ctx.platform,handle:ctx.handle};
      merged.thumbnail = safeCover(row.thumbnail) || safeCover(extra?.thumbnail);
      merged.caption = (merged.caption || '').slice(0,2200);
      const old = data.get(row.id);
      if (extra?.timestamp) merged.dateOnly = false;
      merged.estimated = false;
      if (old?.timestamp && (!merged.timestamp || (merged.dateOnly && !old.dateOnly && !old.estimated))) {
        merged.timestamp = old.timestamp;
        merged.dateOnly = old.dateOnly;
        merged.estimated = old.estimated;
      }
      if (!merged.timestamp) {
        merged.timestamp = rank.estimateTime(ctx.platform,row.id);
        merged.estimated = !!merged.timestamp;
      }
      if (old) {
        for (const key of Object.keys(merged)) {
          if (merged[key] === '' || merged[key] == null) merged[key] = old[key];
        }
        merged.likesHidden ??= old.likesHidden;
        merged.viewsHidden ??= old.viewsHidden;
        merged.reposts ??= old.reposts;
      }
      if (merged.likesHidden) merged.likes = null;
      if (merged.viewsHidden) merged.views = null;
      if (old && Object.keys(merged).every(k => merged[k] === old[k])) continue;
      data.set(row.id,merged);
      changed = true;
    }
    if (changed) analysis = null;
    updateGrid();
    if (changed) {
      $('.amount').hidden = !data.size || !ctx.isReels;
      $('.amount').textContent = data.size;
      render();
    }
  }
  function scheduleScan() {
    if (!ctx || scanTimer || idleScan != null || document.hidden) return;
    // Coalesce row insertions, then give the page a chance to paint first.
    // A timeout keeps the stats live during continuous scrolling.
    scanTimer = setTimeout(() => {
      scanTimer = null;
      idleScan = requestIdleCallback(scan,{timeout:120});
    },links.length ? 200 : 60);
  }

  const mediaLinks = 'a[href*="/reel/"],a[href*="/reels/"],a[href*="/p/"],a[href*="/video/"]';
  const wrappers = '[data-e2e="user-post-item"],[role="gridcell"]';
  const scripts = 'script[type="application/json" i],script[type="application/ld+json" i]';
  const relevant = [mediaLinks,scripts,'.easy-kol-ins-poster-data','.__efluns_created_time'].join(',');
  function gridChanged(events) {
    if (!ctx || document.hidden) return;
    let dirty = false, removed = false;
    for (const event of events) {
      const target = event.target.nodeType === 1 ? event.target : event.target.parentElement;
      if (!target?.isConnected) continue;
      const children = event.type === 'childList';
      if (children && event.removedNodes.length) removed = true;
      if (children && !event.removedNodes.length && event.addedNodes.length === 1 &&
          event.addedNodes[0].matches?.('[data-reelrank="stats"]')) continue;
      const anchor = target.closest(mediaLinks);
      const wrapper = target.closest(wrappers);
      if (anchor || wrapper || (event.attributeName === 'href' && tileCache.has(target))) {
        tileCache.delete(anchor || target);
        if (wrapper) tileCache.delete(wrapper);
        dirty = true;
        continue;
      }
      if (target.matches(scripts)) dirty = true;
      if (!children) continue;
      // Ignore unrelated UI churn. A removed host may need repairing if the
      // site redrew a tile in place, even if the link itself didn't change.
      for (const node of [...event.addedNodes,...event.removedNodes]) {
        if (node.nodeType !== 1) continue;
        if (node.matches(relevant) || node.querySelector(relevant) ||
            (gridStats && node.matches('[data-reelrank="stats"]'))) {
          dirty = true;
          break;
        }
      }
    }
    if (!dirty) return;
    // Virtualized grids can update a card while it is outside the observed
    // document, then reinsert the same element with fresh counts.
    if (removed) {
      for (const {anchor,tile} of links) {
        if (!anchor.isConnected || !tile.isConnected) tileCache.delete(tile);
      }
    }
    scheduleScan();
  }

  function stop(message) {
    clearTimeout(loadTimer);
    if (!running) return;
    running = false;
    render();
    if (message) notice(message);
  }
  function loadStep() {
    if (!running) return;
    if (document.hidden || scrim.hidden || location.pathname !== lastPath) return stop();
    scan();
    if (data.size - started >= 50) return stop(`Found ${data.size-started} more posts`);
    if (iterations++ >= 55) return stop('Scan paused. Use Load 50 more to keep going.');
    const dialog = [...document.querySelectorAll('dialog[open],[role="dialog"],[aria-modal="true"]')]
      .some(el=>el.offsetWidth > 100 && el.offsetHeight > 100 && el.getAttribute('aria-hidden') !== 'true');
    if (dialog) return stop('Return to the profile and check the site’s prompt first.');
    const anchors = document.querySelectorAll(ctx.platform === 'instagram'
      ? 'a[href*="/reel/"],a[href*="/reels/"],a[href*="/p/"]' : 'a[href*="/video/"]');
    const last = [...anchors].reverse().find(el => el.offsetHeight && !el.closest('nav,aside,header'));
    let node = last?.parentElement;
    while (node && node !== document.body &&
      !(node.scrollHeight > node.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(node).overflowY))) {
      node = node.parentElement;
    }
    const scroller = !node || node === document.body ? document.scrollingElement : node;
    if (!scroller) return stop('Scroll the profile to load more.');
    const before = scroller.scrollTop;
    scroller.scrollBy({top:Math.max(250, Math.floor(scroller.clientHeight * .9)),behavior:'instant'});
    if (data.size === previous && Math.abs(scroller.scrollTop-before)<2) stale++;
    else stale = 0;
    if (stale >= 5) return stop(`No more posts loaded · ${data.size-started} added`);
    previous = data.size;
    loadTimer = setTimeout(loadStep,1000);
  }
  $('#load').onclick = () => {
    if (running) return stop('Stopped loading');
    running = true;
    stale = iterations = 0;
    started = previous = data.size;
    render();
    loadStep();
  };
  function open() {
    if (!ctx) return false;
    if (!ctx.isReels) {
      location.assign(`https://www.instagram.com/${ctx.handle}/reels/#reelrank`);
      return true;
    }
    if (!scrim.hidden) return true;
    if (!settingsLoaded) {
      settingsLoaded = true;
      chrome.storage.local.get(null).then(values=>{
        for (const [key,value] of Object.entries(values)) readSetting(key,value);
        render();
      }).catch(()=>{
        settingsLoaded = false;
        notice('Could not read Saved. Refresh this page to try again.');
      });
    }
    tileCache = new WeakMap();
    scan();
    pageFocus = document.activeElement;
    launch.hidden = true;
    scrim.hidden = false;
    render();
    $('#close').focus({preventScroll:true});
    return true;
  }
  function close() {
    stop();
    info(false);
    $('#notice').hidden = true;
    scrim.hidden = true;
    launch.hidden = !ctx;
    if (pageFocus?.isConnected && pageFocus !== host) pageFocus.focus?.({preventScroll:true});
    else if (ctx) launch.focus({preventScroll:true});
    pageFocus = null;
  }

  launch.onclick = open;
  $('#close').onclick = close;
  $('#copy').onclick = () => copyLinks(current);
  $('#export').onclick = exportCsv;
  $('#info').onclick = () => info($('.explain').hidden);
  $('#overlay').onclick = () => {
    gridStats = !gridStats;
    updateGrid();
    render();
    chrome.storage.local.set({gridStats}).catch(()=>notice('Could not save this preference.'));
    notice(gridStats ? 'Stats on profile tiles enabled' : 'Stats on profile tiles hidden');
  };
  scrim.onclick = e => {
    if (e.target === scrim) close();
    else if (!e.target.closest('#info,.explain')) info(false);
  };
  for (const tab of root.querySelectorAll('.tab')) tab.onclick = () => changeView(tab.dataset.view);
  $('#limit').onchange = e => {
    threshold = Number(e.target.value);
    updateGrid();
    render(true);
    chrome.storage.local.set({threshold}).catch(()=>notice('Could not save this preference.'));
  };
  $('#sort').onchange = e => { field = e.target.value; render(true); };
  $('#direction').onclick = () => { ascending = !ascending; render(true); };
  root.addEventListener('keydown', e => {
    if (scrim.hidden) return;
    e.stopPropagation();
    if (e.key === 'Escape') {
      if (!$('.explain').hidden) info(false);
      else close();
    }
    if (e.key === 'Tab') {
      const focusable = [...scrim.querySelectorAll('button:enabled,select:enabled,a[href]')].filter(el=>el.offsetHeight && getComputedStyle(el).visibility !== 'hidden');
      const index = focusable.indexOf(root.activeElement);
      if (index === -1 || e.shiftKey && index === 0 || !e.shiftKey && index === focusable.length - 1) {
        e.preventDefault();
        focusable[e.shiftKey ? focusable.length - 1 : 0]?.focus();
      }
    }
  });
  // Keep wheel input outside the results from moving the site behind the panel.
  scrim.addEventListener('wheel',e=>{ if (!e.target.closest('#list,select')) e.preventDefault(); },{passive:false});

  function checkRoute() {
    if (!chrome.runtime?.id) {
      clearInterval(watcher);
      observer?.disconnect();
      overlays.clear();
      cancelScan();
      links = [];
      host.remove();
      ctx = null;
      return;
    }
    if (lastPath === location.pathname) return;
    lastPath = location.pathname;
    observer?.disconnect();
    overlays.clear();
    cancelScan();
    tileCache = new WeakMap();
    links = [];
    if (!scrim.hidden) close();
    const next = dom.getContext();
    const isPost = /^\/(?:[\w.]+\/)?(?:reels?|p)\/[\w-]+\/?$|^\/@[\w.]+\/video\/\d+\/?$/.test(lastPath);
    const nextKey = next ? next.key + '/' + next.isReels : '';
    if (next ? profileKey !== nextKey : !isPost) {
      profileKey = nextKey;
      data.clear();
      analysis = null;
      cache.clear();
      grid.replaceChildren();
      current = [];
      view = 'all';
      field = 'views';
      ascending = false;
    }
    ctx = next;
    if (!ctx) {
      host.remove();
      return;
    }
    if (!host.isConnected) document.documentElement.append(host);
    launch.hidden = false;
    $('#action').textContent = ctx.platform === 'tiktok' ? 'Sort videos' : 'Sort Reels';
    launch.title = ctx.isReels ? 'Open ReelRank' : 'Open this profile’s Reels in ReelRank';
    $('.amount').hidden = !data.size || !ctx.isReels;
    observer ??= new MutationObserver(gridChanged);
    observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,
      attributes:true,attributeFilter:['src','data-src','href','poster','aria-label','alt','datetime','title']});
    scheduleScan();
    if (ctx.isReels && location.hash === '#reelrank') open();
  }
  const watcher = setInterval(checkRoute,650);
  window.addEventListener('popstate',checkRoute);
  window.addEventListener('resize',scheduleScan,{passive:true});
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) { cancelScan(); stop(); }
    else { tileCache = new WeakMap(); checkRoute(); scheduleScan(); }
  });
  chrome.runtime.onMessage.addListener((msg,_sender,reply) => {
    if (msg?.type === 'open-reelrank') {
      checkRoute();
      reply(open());
    }
  });
  function readSetting(key,value) {
    if (key === 'threshold' && thresholds.includes(value)) threshold = value;
    if (key === 'gridStats') gridStats = value !== false;
    if (key.startsWith('clip:')) {
      if (value && value.url && keyOf(value) === key) saved.set(key,value);
      else saved.delete(key);
    }
  }
  chrome.storage.onChanged.addListener((changes,area) => {
    if (area !== 'local') return;
    for (const [key,entry] of Object.entries(changes)) {
      if (settingsLoaded || !key.startsWith('clip:')) readSetting(key,entry.newValue);
    }
    if (changes.threshold || changes.gridStats) updateGrid();
    render();
  });
  chrome.storage.local.get(['threshold','gridStats']).then(values=>{
    for (const [key,value] of Object.entries(values)) readSetting(key,value);
    updateGrid();
    render();
  }).catch(()=>{});
  checkRoute();
})();
