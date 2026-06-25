/**
 * Daily Tab — 设置面板
 * 可配置：RSS 订阅源
 */
const Settings = (() => {
  'use strict';

  let modal = null;
  let body = null;

  const widgetsWithConfig = [];

  function registerWidget(widget) {
    if (widget.getConfigFields) {
      widgetsWithConfig.push(widget);
    }
  }

  function init() {
    modal = document.getElementById('settings-modal');
    body = document.getElementById('settings-body');

    document.getElementById('settings-trigger').addEventListener('click', open);
    document.getElementById('modal-close').addEventListener('click', close);
    document.getElementById('settings-save').addEventListener('click', () => {
      save();
      close();
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hidden) close();
    });
  }

  function open() {
    renderForm();
    modal.hidden = false;
  }

  function close() {
    modal.hidden = true;
  }

  function save() {
    // RSS 源
    const rssInputs = body.querySelectorAll('.rss-feed-url');
    const feeds = [];
    rssInputs.forEach(input => {
      const val = input.value.trim();
      if (val) feeds.push(val);
    });
    Storage.set('rssFeeds', feeds);

    if (typeof App !== 'undefined' && App.refresh) {
      App.refresh();
    }
  }

  function renderForm() {
    let html = '';

    // --- RSS 源 ---
    const rssFeeds = Storage.get('rssFeeds');
    html += `
      <div class="setting-group">
        <label>RSS 订阅源</label>
        <ul class="url-list" id="rss-url-list">
    `;
    rssFeeds.forEach(feed => {
      html += `
        <li class="url-list-item">
          <input type="url" class="rss-feed-url" value="${escapeAttr(feed)}" placeholder="https://example.com/feed.xml" />
          <button class="rss-remove-btn" title="删除">&times;</button>
        </li>
      `;
    });
    html += `
        </ul>
        <div class="add-url-row">
          <span class="add-url-label">bilibili</span>
          <input type="url" id="rss-new-url" placeholder="https://example.com/feed.xml" value="https://rss-worker.ID.workers.dev/rss/bilibili/user/video/" />
          <button class="btn btn-secondary" id="rss-add-btn">+ 添加</button>
        </div>
        <div class="add-url-row">
          <span class="add-url-label">YouTube</span>
          <input type="url" id="yt-new-url" placeholder="https://example.com/feed.xml" value="https://www.youtube.com/feeds/videos.xml?channel_id=" />
          <button class="btn btn-secondary" id="yt-add-btn">+ 添加</button>
        </div>
      </div>
    `;

    body.innerHTML = html;

    // --- 绑定 B站事件 ---
    const rssAddBtn = body.querySelector('#rss-add-btn');
    const rssNewUrl = body.querySelector('#rss-new-url');
    rssAddBtn.addEventListener('click', () => {
      const val = rssNewUrl.value.trim();
      if (!val) return;
      addFeedItem(val);
      rssNewUrl.value = '';
    });

    // --- 绑定 YouTube 事件 ---
    const ytAddBtn = body.querySelector('#yt-add-btn');
    const ytNewUrl = body.querySelector('#yt-new-url');
    ytAddBtn.addEventListener('click', () => {
      const val = ytNewUrl.value.trim();
      if (!val) return;
      addFeedItem(val);
      ytNewUrl.value = '';
    });

    function addFeedItem(val) {
      const li = document.createElement('li');
      li.className = 'url-list-item';
      li.innerHTML = `
        <input type="url" class="rss-feed-url" value="${escapeAttr(val)}" placeholder="https://example.com/feed.xml" />
        <button class="rss-remove-btn" title="删除">&times;</button>
      `;
      li.querySelector('.rss-remove-btn').addEventListener('click', () => li.remove());
      body.querySelector('#rss-url-list').appendChild(li);
    }

    body.querySelectorAll('.rss-remove-btn').forEach(btn => {
      btn.addEventListener('click', () => btn.closest('li').remove());
    });
  }

  function escapeAttr(str) {
    return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  return { init, registerWidget, open, close };
})();
