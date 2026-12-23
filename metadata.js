// Supplement the grid only with records for matching video links. Nothing leaves this page.
(() => {
  'use strict';

  const MAX_SCRIPT = 8 * 1024 * 1024;
  const MAX_PAGE = 24 * 1024 * 1024;
  const TYPES = 'script[type="application/json" i],script[type="application/ld+json" i]';
  let cache = new WeakMap();
  let profile;

  function count(...values) {
    for (let value of values) {
      if (typeof value === 'string' && /^\d{1,16}$/.test(value)) value = Number(value);
      if (Number.isSafeInteger(value) && value >= 0) return value;
    }
  }

  function date(...values) {
    for (const value of values) {
      let ms = count(value);
      if (ms !== undefined && ms < 1e11) ms *= 1000;
      if (typeof value === 'string' && /^\d{4}-\d\d-\d\d(?:T|$)/.test(value)) ms = Date.parse(value);
      if (ms >= Date.UTC(2000, 0) && ms <= Date.now() + 86400000) return ms;
    }
  }

  function caption(...values) {
    const text = values.find(value => typeof value === 'string' && value.trim());
    return text?.trim().slice(0, 2200);
  }

  function instagramCover(link) {
    if (typeof link !== 'string' || link.length > 8192) return;
    try {
      const url = new URL(link);
      if (url.protocol === 'https:' && !url.username && !url.password && !url.port &&
          /(?:^|\.)(?:instagram\.com|cdninstagram\.com|fbcdn\.net)$/.test(url.hostname)) return url.href;
    } catch { /* Ignore malformed image links. */ }
  }

  // The combined setting can coexist with a publicly displayed play count.
  // Suppress embedded views across duplicate records without masking the grid.
  const omitEmbeddedViews = new WeakSet();
  const enabled = (...flags) => flags.some(v => v === true || v === 1 || v === 'true' || v === '1');

  function instagram(post) {
    const both = enabled(post.like_and_view_counts_disabled, post.hide_like_and_view_counts,
      post.is_like_and_view_counts_disabled);
    const likesHidden = both || enabled(post.like_count_disabled, post.hide_like_count,
      post.is_like_count_hidden, post.like_count_hidden);
    const viewsHidden = enabled(post.view_count_disabled, post.hide_view_count, post.is_view_count_hidden,
      post.view_count_hidden, post.play_count_disabled, post.hide_play_count);
    const data = {
      likesHidden: likesHidden || undefined,
      viewsHidden: viewsHidden || undefined,
      views: both || viewsHidden ? undefined : count(post.play_count, post.video_play_count, post.ig_play_count,
        post.view_count, post.video_view_count),
      likes: likesHidden ? undefined : count(post.like_count, post.edge_media_preview_like?.count,
        post.edge_liked_by?.count),
      comments: count(post.comment_count, post.edge_media_to_parent_comment?.count,
        post.edge_media_to_comment?.count),
      shares: count(post.share_count, post.reshare_count, post.ig_share_count,
        post.clips_metadata?.share_count, post.clips_metadata?.reshare_count),
      reposts: count(post.repost_count, post.ig_repost_count, post.repost_info?.repost_count,
        post.clips_metadata?.repost_count),
      timestamp: date(post.taken_at, post.taken_at_timestamp, post.taken_at_ms, post.published_at,
        post.publish_time, post.timestamp, post.created_time, post.created_at, post.datePublished),
      thumbnail: instagramCover(post.display_uri) || instagramCover(post.display_url) ||
        instagramCover(post.thumbnail_src),
      caption: caption(post.caption?.text, post.caption, post.edge_media_to_caption?.edges?.[0]?.node?.text)
    };
    if (both) omitEmbeddedViews.add(data);
    return data;
  }

  function tiktok(post) {
    const value = (name, key) => count(post.statsV2?.[name], post.stats?.[name],
      post.statistics?.[key], post.stats?.[key], post[key]);
    return {
      views: value('playCount', 'play_count'), likes: value('diggCount', 'digg_count'),
      comments: value('commentCount', 'comment_count'), shares: value('shareCount', 'share_count'),
      reposts: value('repostCount', 'repost_count') ?? value('rePostCount', 're_post_count'),
      timestamp: date(post.createTime, post.create_time, post.createTimeMs, post.create_time_ms,
        post.publishTime, post.publish_time, post.datePublished),
      caption: caption(post.desc)
    };
  }

  const actions = new Map([
    ['WatchAction', 'views'], ['ViewAction', 'views'], ['PlayAction', 'views'],
    ['LikeAction', 'likes'], ['CommentAction', 'comments'], ['ShareAction', 'shares'],
    ['RepostAction', 'reposts']
  ]);

  function isMedia(type) {
    return typeof type === 'string' && /(?:^|[\/#:])(?:VideoObject|VideoClip|SocialMediaPosting|MediaObject|Clip)$/.test(type);
  }

  function structuredData(post) {
    const data = {
      timestamp: date(post.datePublished, post.uploadDate),
      caption: caption(post.description, post.headline, post.name),
      shares: count(post.shareCount),
      reposts: count(post.repostCount),
      comments: count(post.commentCount)
    };
    const stats = post.interactionStatistic;
    for (const stat of Array.isArray(stats) ? stats : [stats]) {
      const kind = stat?.interactionType;
      const type = kind?.['@type'] ?? kind?.['@id'] ?? kind;
      const key = typeof type === 'string' && actions.get(type.split(/[\/#:]/).pop());
      if (key) data[key] ??= count(stat.userInteractionCount);
    }
    return data;
  }

  function linkedId(ig, post) {
    const domain = ig ? 'instagram.com' : 'tiktok.com';
    for (const value of [post.url, post['@id'], post.mainEntityOfPage, post.embedUrl]) {
      const link = value?.['@id'] ?? value;
      if (typeof link !== 'string' || link.length > 2048) continue;
      try {
        const url = new URL(link, 'https://' + domain);
        if (url.hostname !== domain && !url.hostname.endsWith('.' + domain)) continue;
        const match = ig ? url.pathname.match(/^\/(?:[\w.]+\/)?(?:reels?|p)\/([\w-]+)(?:\/|$)/i)
          : url.pathname.match(/^\/@[^/]+\/video\/(\d+)(?:\/|$)/);
        if (match) return match[1];
      } catch { /* Not a media URL. */ }
    }
  }

  function merge(records, id, metrics) {
    let row = records.get(id);
    for (const [key, value] of Object.entries(metrics)) {
      if (value === undefined) continue;
      if (!row) records.set(id, row = { id });
      row[key] ??= value;
    }
    if (!row) return;
    if (omitEmbeddedViews.has(metrics)) omitEmbeddedViews.add(row);
    if (row.likesHidden) delete row.likes;
    if (row.viewsHidden || omitEmbeddedViews.has(row)) delete row.views;
  }

  // Only decode inert JSON. Ignore executable scripts, including JavaScript wrappers.
  function index(ctx, wanted, input) {
    const records = new Map();
    const pending = new Set();
    const ig = ctx.platform === 'instagram';
    let remaining = 120000;
    function visit(post, depth) {
      if (!post || typeof post !== 'object' || depth > 90 || --remaining < 0) return;
      if (Array.isArray(post)) {
        for (let i = 0; i < post.length && remaining > 0; i++) visit(post[i], depth + 1);
        return;
      }
      const type = post['@type'];
      const schema = Array.isArray(type) ? type.some(isMedia) : isMedia(type);
      if (schema || !type) {
        let id = schema ? linkedId(ig, post)
          : ig ? post.shortcode ?? post.code : post.id ?? post.itemId ?? post.aweme_id;
        // Never round a large numeric video ID into another video's ID.
        if (Number.isSafeInteger(id)) id = String(id);
        if (typeof id === 'string' && id.length <= 80 && (ig ? /^[\w-]+$/ : /^\d+$/).test(id)) {
          const data = schema ? structuredData(post) : ig ? instagram(post) : tiktok(post);
          if (wanted.has(id)) {
            merge(records, id, data);
          } else if (Object.values(data).some(value => value !== undefined)) {
            // A later scroll can expose a new card from this same script.
            pending.add(id);
          }
        }
      }
      for (const key in post) {
        if (remaining <= 0) break;
        if (Object.hasOwn(post, key)) visit(post[key], depth + 1);
      }
    }
    if (typeof input === 'string') {
      if (input.length > MAX_SCRIPT) return { records, pending };
      try { input = JSON.parse(input); } catch { return { records, pending }; }
    }
    visit(input, 0);
    return { records, pending };
  }

  function parse(ctx, ids, input) {
    return index(ctx, new Set(ids), input).records;
  }

  function read(ctx, ids, root = document) {
    const result = new Map();
    const wanted = new Set(ids);
    if (!wanted.size || !['instagram', 'tiktok'].includes(ctx?.platform)) return result;
    const key = ctx.platform + ':' + (ctx.key || ctx.handle);
    if (profile !== key) {
      profile = key;
      cache = new WeakMap();
    }

    let budget = MAX_PAGE;
    for (const script of root.querySelectorAll(TYPES)) {
      const node = script.firstChild;
      if (!node || node.nodeType !== 3 || script.lastChild !== node || !node.length ||
          node.length > MAX_SCRIPT || node.length > budget) continue;
      budget -= node.length;
      // Weak keys let the page release old scripts. Cache no source strings or parsed trees.
      let entry = cache.get(node);
      if (!entry || entry.length !== node.length || entry.pending.size && intersects(entry.pending, wanted)) {
        entry = index(ctx, wanted, node.data);
        entry.length = node.length;
        cache.set(node, entry);
      }
      for (const [id, metrics] of entry.records) {
        if (wanted.has(id)) merge(result, id, metrics);
      }
    }
    return result;
  }

  function intersects(a, b) {
    if (a.size > b.size) [a, b] = [b, a];
    for (const id of a) if (b.has(id)) return true;
    return false;
  }

  globalThis.ReelRankMeta = Object.freeze({ read, parse });
})();
