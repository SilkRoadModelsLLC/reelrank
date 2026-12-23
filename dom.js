// Read only rendered profile cards, including hover information already in the DOM.
(() => {
  'use strict';

  const igHosts = new Set(['www.instagram.com', 'instagram.com', 'm.instagram.com']);
  const ttHosts = new Set(['www.tiktok.com', 'tiktok.com', 'm.tiktok.com']);
  const routes = new Set(('accounts about ads api ar challenge create developer developers direct ' +
    'directory download emails explore help legal login notifications oauth p privacy push ' +
    'reel reels search settings share shop stories terms tv web').split(' '));

  function getContext(url = location.href) {
    let u;
    try { u = new URL(url); } catch { return null; }
    if (u.protocol !== 'https:') return null;
    if (igHosts.has(u.hostname)) {
      const m = u.pathname.match(/^\/([\w.]{1,30})(\/reels)?\/?$/i);
      if (!m || routes.has(m[1].toLowerCase())) return null;
      return { platform: 'instagram', handle: m[1], key: 'instagram:' + m[1].toLowerCase(), isReels: !!m[2] };
    }
    if (ttHosts.has(u.hostname)) {
      const m = u.pathname.match(/^\/@([\w.]{1,32})\/?$/);
      if (m) return { platform: 'tiktok', handle: m[1], key: 'tiktok:' + m[1].toLowerCase(), isReels: true };
    }
    return null;
  }

  const scales = new Map();
  for (const [scale, names] of [
    [1e3, 'k thousand mil tsd тыс tys bin rb nghìn ngàn n ألف الف 千 천'],
    [1e4, '万 萬 만'], [1e5, 'lakh'],
    [1e6, 'm million millions mio mln млн mn jt triệu tr millón millones milhão milhões مليون 百万'],
    [1e7, 'crore'], [1e8, '億 亿 억'], [1e9, 'b billion bn mrd млрд tỷ مليار']
  ]) {
    for (const name of names.split(' ')) scales.set(name, scale);
  }

  function normalize(text) {
    return text.normalize('NFKC').toLowerCase()
      .replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\u061c]/g, '')
      .replace(/[٠-٩۰-۹]/g, c => c.charCodeAt(0) & 15)
      .replace(/[०-९]/g, c => c.charCodeAt(0) - 0x966)
      .replace(/٬/g, ',').replace(/٫/g, '.').replace(/[’′]/g, "'")
      .replace(/\s+/g, ' ').trim();
  }

  // Without a suffix, a separator must be a grouping mark. With a suffix,
  // compact numbers such as 1,3 M and 1.3M both denote 1,300,000.
  function number(text) {
    const match = text.match(/^(\d+(?:[.,' ]\d+)*)\s*([\p{L}\p{M}]+\.?)?\+?$/u);
    if (!match) return null;
    const scale = match[2] ? scales.get(match[2].replace(/\.$/, '')) : 1;
    if (!scale) return null;
    let digits = match[1];
    if (scale > 1 && /^\d+[.,]\d{1,3}$/.test(digits)) {
      digits = digits.replace(',', '.');
    } else if (/^\d{1,3}([.,' ])\d{3}(?:\1\d{3})*$/.test(digits) ||
        /^\d{1,2}(,\d{2})+,\d{3}$/.test(digits)) {
      digits = digits.replace(/\D/g, '');
    } else if (!/^\d+$/.test(digits)) return null;
    const count = Math.round(Number(digits) * scale);
    return Number.isSafeInteger(count) ? count : null;
  }

  const labels = {
    views: /\b(?:views?|plays?|playback|visualizaci(?:ón|ones)|visualizaç(?:ão|ões)|visualizzazioni|reproducciones|vistas?|vues?|aufrufe|wiedergaben|weergaven|izlenme|tayangan|ditonton)\b|lượt xem|просмотр(?:ов|а)?|مشاهد(?:ة|ات)?|回再生|再生(?:回数)?|觀看|次播放|播放量|조회(?:수)?|回視聴|wyświetleń/u,
    likes: /\b(?:likes?|hearts?|me gusta|curtidas?|gosto|mi piace|j'aime|gefällt mir|vind-ik-leuks?|beğeni|suka)\b|lượt thích|нравится|отметок|إعجاب|いいね|讚|赞|좋아요|polubie/u,
    comments: /\b(?:comments?|comentarios?|comentários?|commentaires?|commenti|kommentare?|reacties|yorumlar?|komentar)\b|bình luận|комментари|تعليق|コメント|评论|留言|評論|댓글|komentarz/u,
    shares: /\b(?:shares?|compartidos?|compartilhamentos?|partages?|condivisioni|geteilt|paylaşım|bagikan)\b|chia sẻ|поделились|مشارك|シェア|分享|공유/u,
    reposts: /\b(?:re-?posts?|republicaciones|republicações|republications?|ripubblicazioni)\b|đăng lại|репост(?:ов|а)?|إعادة نشر|再投稿|轉發|转发|리포스트/u
  };

  // A label can be inline ("3M plays"), on a sibling SVG or in a data-e2e attribute.
  function read(text) {
    const raw = number(text);
    if (raw !== null) return [null, raw];
    for (const [key, re] of Object.entries(labels)) {
      const token = text.match(re);
      if (!token) continue;
      const rest = text.replace(token[0], '').replace(/^[\s:·,]+|[\s:·,]+$/g, '');
      const n = number(rest);
      if (n === null && (/\d/.test(rest) || rest.length > 32)) continue;
      return [key, n];
    }
    return [null, null];
  }

  function parseCount(value) {
    if (typeof value === 'number') return Number.isSafeInteger(value) && value >= 0 ? value : null;
    if (typeof value !== 'string' || value.length > 100) return null;
    return read(normalize(value))[1];
  }

  // On the main profile /p/ can also mean a carousel or a single photo.
  // Require an explicit media-type badge there, never just a word in the caption.
  function hasReelIcon(anchor) {
    const badge = /^(?:(?:instagram )?(?:reels?|clip|video)(?: icon)?|thước phim|リール|릴스)$/iu;
    for (const icon of anchor.querySelectorAll('svg,[role="img"],svg title')) {
      const label = icon.getAttribute('aria-label') || icon.getAttribute('title') ||
        (icon.localName === 'title' ? icon.textContent : '');
      if (badge.test(label.trim())) return true;
    }
    return false;
  }

  function parseLink(a, ctx) {
    const ig = ctx.platform === 'instagram';
    const origin = ig ? 'https://www.instagram.com' : 'https://www.tiktok.com';
    let url;
    try { url = new URL(a.getAttribute('href'), origin); } catch { return null; }
    if (url.protocol !== 'https:' || !(ig ? igHosts : ttHosts).has(url.hostname)) return null;
    if (ig) {
      const m = url.pathname.match(/^\/(?:([\w.]+)\/)?(reels?|p)\/([\w-]{1,32})\/?$/);
      if (!m || (m[1] && m[1].toLowerCase() !== ctx.handle.toLowerCase())) return null;
      if (m[2] === 'p' && !ctx.isReels && !hasReelIcon(a)) return null;
      if (m[2] === 'reels' && /^(audio|music|trending|create|videos|templates)$/.test(m[3])) return null;
      return {id: m[3], url: origin + '/reel/' + m[3] + '/'};
    }
    const m = url.pathname.match(/^\/@([\w.]+)\/video\/(\d{1,24})\/?$/);
    if (!m || m[1].toLowerCase() !== ctx.handle.toLowerCase()) return null;
    return {id: m[2], url: origin + '/@' + m[1] + '/video/' + m[2]};
  }

  const skip = 'time,script,style,textarea,noscript,[data-e2e*="desc"],[data-e2e*="duration"]';
  function metrics(tile, anchor, ctx) {
    const result = {views:null, likes:null, comments:null, shares:null, reposts:null};
    const counts = [];
    const markers = new Map();
    function collect(el, value) {
      if (!value || value.length > 128) return;
      const text = normalize(value);
      if (!text || el.closest(skip)) return;
      for (const part of text.split(/[,;|·]\s+/)) {
        const [kind, n] = read(part);
        if (kind && n !== null) result[kind] ??= n;
        if (kind) markers.set(el, kind);
        if (n !== null) counts.push({el, kind, n});
      }
    }

    // Read text node by node so adjacent likes/comments do not become one number.
    const walker = tile.ownerDocument.createTreeWalker(tile, 4 /* SHOW_TEXT */);
    for (let node; (node = walker.nextNode());) collect(node.parentElement, node.data);
    const attributes = '[aria-label],[title],[data-e2e]';
    for (const el of [tile, ...tile.querySelectorAll(attributes)]) {
      if (el.matches('img,video')) continue;
      collect(el, el.getAttribute('aria-label'));
      collect(el, el.getAttribute('title'));
      collect(el, el.getAttribute('data-e2e'));
    }

    // Only associate an icon with an unambiguous value in the same small wrapper.
    for (const c of counts) {
      if (c.kind) continue;
      for (let parent = c.el; parent; parent = parent.parentElement) {
        if (counts.some(other => other !== c && parent.contains(other.el))) break;
        const kinds = new Set();
        for (const [el, kind] of markers) if (parent.contains(el)) kinds.add(kind);
        if (kinds.size) {
          if (kinds.size === 1) {
            c.kind = kinds.values().next().value;
            result[c.kind] ??= c.n;
          }
          break;
        }
        if (parent === tile) break;
      }
    }

    // Instagram also renders a two-item hover list with CSS icons and no labels.
    if (ctx.platform === 'instagram') {
      for (const list of tile.querySelectorAll('ul')) {
        const items = list.querySelectorAll(':scope > li');
        if (items.length !== 2) continue;
        const pair = [...items].map(item => counts.filter(c => item.contains(c.el)));
        if (pair.some(group => group.length !== 1)) continue;
        if ((pair[0][0].kind && pair[0][0].kind !== 'likes') ||
            (pair[1][0].kind && pair[1][0].kind !== 'comments')) continue;
        result.likes ??= pair[0][0].n;
        result.comments ??= pair[1][0].n;
      }
    }

    // An icon-less play count is common on the Reels grid. Never guess from a
    // pair of numbers, a hover list or from the general Instagram posts tab.
    if (result.views == null && ctx.isReels) {
      const loose = counts.filter(c => !c.kind && anchor.contains(c.el) &&
        !anchor.contains(c.el.closest('ul,ol,button,[role="button"],[role="listitem"]')));
      if (loose.length === 1) result.views = loose[0].n;
    }
    return result;
  }

  function cover(tile) {
    const background = tile.style.backgroundImage || tile.querySelector('[style*="background-image"]')?.style.backgroundImage;
    const cssURL = background?.match(/^url\(\s*(["']?)(.*?)\1\s*\)$/i)?.[2];
    const img = tile.querySelector('img');
    const video = tile.querySelector('video');
    for (const raw of [cssURL, video?.getAttribute('poster'), img?.currentSrc, img?.getAttribute('src'), img?.getAttribute('data-src')]) {
      if (!raw) continue;
      try {
        const src = new URL(raw, tile.baseURI);
        if (src.protocol === 'https:') return src.href;
      } catch { /* Continue to the next rendition. */ }
    }
    return '';
  }

  const months = 'january february march april may june july august september october november december'.split(' ');
  function posted(tile, ctx) {
    const dt = tile.querySelector('time[datetime]')?.getAttribute('datetime');
    const timestamp = Date.parse(dt);
    if (Number.isFinite(timestamp)) {
      return /^\d{4}-\d\d-\d\d$/.test(dt) ? {timestamp, dateOnly:true} : {timestamp};
    }
    if (ctx.platform === 'instagram') {
      // Only accept Instagram's generated image description prefix. Keep calendar
      // dates separate from precise timestamps to avoid implying an upload hour.
      const alt = tile.querySelector('img[alt]')?.alt || '';
      const m = alt.match(/^(?:Video|Reel|Photo) (?:shared )?by [^\r\n]{1,150}? on ([a-z]+) (\d{1,2}), (20\d\d)(?:\.|$)/i);
      if (m) {
        const month = months.indexOf(m[1].toLowerCase());
        const day = Number(m[2]);
        const value = Date.UTC(Number(m[3]), month, day);
        if (month >= 0 && new Date(value).getUTCDate() === day) return {timestamp:value, dateOnly:true};
      }
    }
    return {timestamp:null};
  }

  // Query only the page's light DOM so overlays cannot become input cards.
  function* cards(ctx, root) {
    if (!ctx || root.getRootNode().host) return;
    const filter = ctx.platform === 'instagram'
      ? 'a[href*="/reel/"],a[href*="/reels/"],a[href*="/p/"]' : 'a[href*="/video/"]';
    const anchors = [...root.querySelectorAll(filter)];
    if (root.matches?.(filter)) anchors.unshift(root);
    for (const a of anchors) {
      if (a.closest('nav,aside,header,[role="navigation"],[role="dialog"]')) continue;
      const link = parseLink(a, ctx);
      if (!link) continue;
      const wrapper = a.closest('[data-e2e="user-post-item"],[role="gridcell"]');
      const tile = wrapper && wrapper.querySelectorAll(filter).length === 1 ? wrapper : a;
      yield {link, anchor:a, tile};
    }
  }

  function tiles(ctx = getContext(), root = document) {
    return Array.from(cards(ctx, root), ({link, anchor, tile}) => ({id:link.id, anchor, tile}));
  }

  // Reuse the same link discovery pass for ranking and overlay placement.
  // The panel invalidates the per-tile cache when native counts or covers change.
  function scan(ctx = getContext(), root = document, {links,cache} = {}) {
    const seen = new Map();
    for (const {link, anchor:a, tile} of cards(ctx, root)) {
      links?.push({id:link.id,anchor:a,tile});
      const previous = cache?.get(tile);
      let entry = previous?.anchor === a && previous.entry.id === link.id ? previous.entry : null;
      if (!entry) {
        const stats = metrics(tile, a, ctx);
        const caption = (tile.querySelector('[data-e2e="user-post-item-desc"]')?.textContent ||
          tile.querySelector('img')?.alt || tile.querySelector('video')?.getAttribute('aria-label') || '').trim();
        entry = {...link, thumbnail: cover(tile), caption, ...stats, ...posted(tile, ctx)};
        cache?.set(tile,{anchor:a,entry});
      }
      const old = seen.get(link.id);
      if (old) {
        entry = {...entry};
        if (old.timestamp !== null && (entry.timestamp === null || (entry.dateOnly && !old.dateOnly))) {
          entry.timestamp = old.timestamp;
          if (old.dateOnly) entry.dateOnly = true;
          else delete entry.dateOnly;
        }
        for (const field of Object.keys(entry)) {
          if (entry[field] === null || entry[field] === '') entry[field] = old[field];
        }
      }
      seen.set(link.id, entry);
    }
    return [...seen.values()];
  }

  globalThis.ReelRankDOM = { scan, tiles, parseCount, getContext };
})();
