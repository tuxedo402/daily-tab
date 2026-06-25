/**
 * Daily Tab — App 主控
 * WidgetManager：注册 → 布局 → 生命周期管理
 * 布局：左 1/3（日期 + 项目），右 2/3（资讯）
 */
const App = (() => {
  'use strict';

  const widgets = new Map();

  // 每个 Widget 的容器 ID（在 HTML 中预定义）
  const CONTAINERS = {
    todo: 'widget-todo',
    rss: 'widget-rss',
  };

  function register(widget) {
    if (!widget || !widget.id) {
      console.warn('Daily Tab: skip invalid widget', widget);
      return;
    }
    widgets.set(widget.id, widget);

    if (typeof Settings !== 'undefined') {
      Settings.registerWidget(widget);
    }
  }

  async function boot() {
    if (typeof Settings !== 'undefined') {
      Settings.init();
    }

    const enabled = Storage.get('widgetEnabled');

    // 按固定顺序渲染
    const ordered = ['todo', 'rss']
      .filter(id => widgets.has(id))
      .map(id => widgets.get(id))
      .filter(w => enabled[w.id] !== false && w.defaultEnabled !== false);

    for (const widget of ordered) {
      const containerId = CONTAINERS[widget.id];
      const container = document.getElementById(containerId);

      if (!container) {
        console.error(`Daily Tab: container #${containerId} not found for widget "${widget.id}"`);
        continue;
      }

      try {
        await widget.init(container);
      } catch (err) {
        console.error(`Daily Tab: widget "${widget.id}" init failed`, err);
        container.innerHTML = `<div class="empty-state">加载失败</div>`;
      }
    }
  }

  function refresh() {
    for (const [id, containerId] of Object.entries(CONTAINERS)) {
      const el = document.getElementById(containerId);
      if (el) el.innerHTML = '';
    }

    for (const w of widgets.values()) {
      try { if (w.destroy) w.destroy(); } catch (e) { /* ignore */ }
    }

    boot();
  }

  return { register, boot, refresh };
})();

// --- 注册 Widget ---
App.register(TodoWidget);
App.register(RSSWidget);

// --- 启动 ---
document.addEventListener('DOMContentLoaded', () => {
  App.boot();
});
