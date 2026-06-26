/**
 * Daily Tab — localStorage 封装
 */
const Storage = (() => {
  'use strict';

  const PREFIX = 'dailytab:';

  const DEFAULTS = {
    rssFeeds: [
      'https://www.youtube.com/feeds/videos.xml?channel_id=UCjuNibFJ21MiSNpu8LZyV4w',
    ],
    todos: [
      { id: 1, text: '试试 Daily Tab 的项目功能', date: '2026-06-25', done: false },
    ],
    widgetEnabled: {
      todo: true,
      rss: true,
    },
  };

  let _idCounter = null;

  function _key(k) {
    return PREFIX + k;
  }

  function get(key) {
    try {
      const raw = localStorage.getItem(_key(key));
      if (raw === null) return DEFAULTS[key];
      return JSON.parse(raw);
    } catch {
      return DEFAULTS[key];
    }
  }

  function set(key, value) {
    try {
      localStorage.setItem(_key(key), JSON.stringify(value));
    } catch {
      console.warn('Daily Tab: localStorage write failed for', key);
    }
  }

  function nextId() {
    if (_idCounter === null) {
      const stored = get('_idCounter');
      if (stored) {
        _idCounter = stored;
      } else {
        const todos = get('todos');
        const maxId = todos.length ? Math.max(...todos.map(t => t.id)) : 0;
        _idCounter = Math.max(maxId, 100);
      }
    }
    _idCounter++;
    set('_idCounter', _idCounter);
    return _idCounter;
  }

  function reset(key) {
    if (key in DEFAULTS) {
      set(key, DEFAULTS[key]);
    }
  }

  return { get, set, nextId, reset, DEFAULTS };
})();
