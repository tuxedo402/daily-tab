/**
 * Daily Tab — 工具函数
 * 提供日期格式化、fetch 封装、防抖等通用工具
 */

const Utils = (() => {
  'use strict';

  // --- 日期 / 时间 ---

  const WEEKDAYS_ZH = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

  /**
   * 格式化当前时间 HH:MM
   */
  function formatTime(date = new Date()) {
    const h = String(date.getHours()).padStart(2, '0');
    const m = String(date.getMinutes()).padStart(2, '0');
    return `${h}:${m}`;
  }

  /**
   * 格式化日期 "YYYY年M月D日 星期X"
   */
  function formatDate(date = new Date()) {
    const y = date.getFullYear();
    const m = date.getMonth() + 1;
    const d = date.getDate();
    const w = WEEKDAYS_ZH[date.getDay()];
    return `${y}年${m}月${d}日 ${w}`;
  }

  /**
   * 根据小时返回问候语
   */
  function getGreeting() {
    const h = new Date().getHours();
    if (h < 6) return '夜深了';
    if (h < 12) return '早上好';
    if (h < 14) return '中午好';
    if (h < 18) return '下午好';
    return '晚上好';
  }

  // --- 网络请求 ---

  /**
   * 带超时的 fetch
   */
  async function fetchWithTimeout(url, options = {}, timeout = 8000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const res = await fetch(url, { ...options, signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  // --- DOM ---

  /**
   * 创建元素并设置属性
   */
  function createEl(tag, attrs = {}, children = []) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'className') el.className = v;
      else if (k === 'textContent') el.textContent = v;
      else if (k === 'innerHTML') el.innerHTML = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
      else el.setAttribute(k, v);
    }
    for (const child of children) {
      el.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    }
    return el;
  }

  /**
   * 防抖
   */
  function debounce(fn, delay = 300) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  // --- RSS ---

  /**
   * 用 rss2json API 解析 RSS 源
   */
  async function fetchRSS(feedUrl) {
    const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feedUrl)}`;
    const data = await fetchWithTimeout(apiUrl);
    if (data.status !== 'ok') throw new Error('RSS parse failed');
    return data.items.slice(0, 6).map(item => ({
      title: item.title,
      link: item.link,
      pubDate: item.pubDate,
      source: data.feed?.title || feedUrl,
    }));
  }

  return {
    formatTime,
    formatDate,
    getGreeting,
    fetchWithTimeout,
    createEl,
    debounce,
    fetchRSS,
  };
})();
