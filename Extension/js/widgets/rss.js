/**
 * Daily Tab — RSS 阅读器 Widget
 * 占据右侧 2/3 区域，以卡片形式展示文章列表
 */
const RSSWidget = (() => {
  'use strict';

  let container = null;
  let timer = null;

  async function init(el) {
    container = el;
    // 将容器变成卡片样式
    container.className = 'card';
    await update();
    timer = setInterval(update, 15 * 60 * 1000);
  }

  function renderLoading() {
    container.innerHTML = `
      <div class="card-header">Follow</div>
      <div class="empty-state">加载中…</div>
    `;
  }

  function render(items) {
    if (!items.length) {
      container.innerHTML = `
        <div class="card-header">Follow</div>
        <div class="empty-state">暂无内容，去设置中添加 RSS 源</div>
      `;
      return;
    }

    const itemsHtml = items.slice(0, 12).map(item => `
      <li class="rss-item">
        <a href="${escapeAttr(fixUrl(item.link))}" target="_blank" rel="noopener">${escapeHtml(item.title)}</a>
        <div class="rss-source">${escapeHtml(item.source)} · ${formatPubDate(item.pubDate)}</div>
      </li>
    `).join('');

    container.innerHTML = `
      <div class="card-header">Follow</div>
      <ul class="rss-feed-list">${itemsHtml}</ul>
    `;
  }

  function renderError(msg) {
    container.innerHTML = `
      <div class="card-header">Follow <span style="font-weight:400;font-size:0.75rem;color:red">错误</span></div>
      <div class="empty-state">${escapeHtml(msg)}</div>
    `;
  }

  function formatPubDate(dateStr) {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr);
      const now = new Date();
      const diff = now - d;
      const mins = Math.floor(diff / 60000);
      if (mins < 60) return `${mins}分钟前`;
      const hours = Math.floor(mins / 60);
      if (hours < 24) return `${hours}小时前`;
      const days = Math.floor(hours / 24);
      if (days < 7) return `${days}天前`;
      return `${d.getMonth() + 1}月${d.getDate()}日`;
    } catch {
      return '';
    }
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function escapeAttr(str) {
    return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function fixUrl(url) {
    // m.bilibili.com → www.bilibili.com
    url = url.replace(/^https?:\/\/m\.bilibili\.com/, 'https://www.bilibili.com');
    // t.bilibili.com → www.bilibili.com/opus/（桌面版动态页）
    url = url.replace(/^https?:\/\/t\.bilibili\.com\/(\d+)/, 'https://www.bilibili.com/opus/$1');
    return url;
  }

  async function update() {
    if (!container) return;
    renderLoading();

    const feeds = Storage.get('rssFeeds');
    if (!feeds || !feeds.length) {
      render([]);
      return;
    }

    try {
      const results = await Promise.allSettled(
        feeds.map(feed => Utils.fetchRSS(feed))
      );

      const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;

      // 按源分组，每个源取最新三条，过滤超过一周的
      const bySource = new Map();
      results.forEach((result) => {
        if (result.status === 'fulfilled') {
          result.value.forEach(item => {
            if (!item.pubDate) return;
            const key = item.source;
            const pubDate = new Date(item.pubDate).getTime();
            if (isNaN(pubDate) || pubDate < weekAgo) return;
            if (!bySource.has(key)) bySource.set(key, []);
            bySource.get(key).push(item);
          });
        }
      });

      // 每个源取最新三条，合并排序
      const items = [];
      for (const [, sourceItems] of bySource) {
        sourceItems.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
        items.push(...sourceItems.slice(0, 3));
      }
      items.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));

      render(items);
      Storage.set('rssCache', { items, ts: Date.now() });
    } catch (err) {
      const cache = Storage.get('rssCache');
      if (cache && cache.items) {
        render(cache.items);
      } else {
        renderError(err.message);
      }
    }
  }

  function getConfigFields() {
    return [{
      key: 'rssFeeds',
      type: 'urlList',
      label: 'RSS 订阅源',
      placeholder: 'https://example.com/feed.xml',
    }];
  }

  function destroy() {
    if (timer) { clearInterval(timer); timer = null; }
    container = null;
  }

  return {
    id: 'rss',
    name: 'Follow',
    icon: '📰',
    defaultEnabled: true,
    init,
    update,
    getConfigFields,
    destroy,
  };
})();
