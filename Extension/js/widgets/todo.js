/**
 * Daily Tab — 项目 Widget
 * 本地项目列表，支持截止日期，支持双击编辑
 */
const TodoWidget = (() => {
  'use strict';

  let container = null;

  function init(el) {
    container = el;
    render();
    // 事件委托：双击编辑
    container.addEventListener('dblclick', onDoubleClick);
  }

  function formatDate(dateStr) {
    if (!dateStr) return { md: '', wd: '' };
    const d = new Date(dateStr + 'T00:00:00');
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return {
      md: `${d.getMonth() + 1}月${d.getDate()}日`,
      wd: weekdays[d.getDay()],
    };
  }

  function onDoubleClick(e) {
    const textEl = e.target.closest('.todo-text');
    const dateEl = e.target.closest('.todo-date');

    if (textEl) {
      editText(textEl);
    } else if (dateEl) {
      editDate(dateEl);
    }
  }

  function editText(el) {
    const id = parseInt(el.dataset.id);
    const todos = Storage.get('todos');
    const item = todos.find(t => t.id === id);
    if (!item) return;

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'todo-edit-input';
    input.value = item.text;
    el.replaceWith(input);
    input.focus();
    input.select();

    const save = () => {
      const val = input.value.trim();
      if (val) {
        item.text = val;
        Storage.set('todos', todos);
      }
      render();
    };
    input.addEventListener('blur', save);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { input.blur(); }
      if (e.key === 'Escape') { input.value = item.text; input.blur(); }
    });
  }

  function editDate(el) {
    const id = parseInt(el.dataset.id);
    const todos = Storage.get('todos');
    const item = todos.find(t => t.id === id);
    if (!item) return;

    const input = document.createElement('input');
    input.type = 'date';
    input.className = 'todo-edit-date';
    input.value = item.date || '';
    el.replaceWith(input);
    input.focus();

    const save = () => {
      item.date = input.value || '';
      Storage.set('todos', todos);
      render();
    };
    input.addEventListener('blur', save);
    input.addEventListener('change', () => { save(); input.blur(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { input.blur(); }
    });
  }

  function render() {
    const todos = Storage.get('todos');

    const sortByDate = (a, b) => {
      if (!a.date && !b.date) return a.id - b.id;
      if (!a.date) return 1;
      if (!b.date) return -1;
      return a.date.localeCompare(b.date) || a.id - b.id;
    };

    const activeTodos = todos.filter(t => !t.done).sort(sortByDate);
    const doneTodos = todos.filter(t => t.done).sort(sortByDate);

    const dateHtml = (t) => {
      const d = formatDate(t.date);
      return `<span class="todo-date" data-id="${t.id}"><span class="todo-date-md">${escapeHtml(d.md)}</span><span class="todo-date-wd">${escapeHtml(d.wd)}</span></span>`;
    };

    const activeItemsHtml = activeTodos.map(t => `
      <li class="todo-item">
        <input type="checkbox" class="todo-checkbox" data-id="${t.id}" />
        <span class="todo-text" data-id="${t.id}">${escapeHtml(t.text)}</span>
        ${dateHtml(t)}
        <button class="todo-delete" data-id="${t.id}" title="删除">&times;</button>
      </li>
    `).join('');

    const doneItemsHtml = doneTodos.slice(0, 5).map(t => `
      <li class="todo-item done">
        <input type="checkbox" class="todo-checkbox" data-id="${t.id}" checked />
        <span class="todo-text" data-id="${t.id}">${escapeHtml(t.text)}</span>
        ${dateHtml(t)}
        <button class="todo-delete" data-id="${t.id}" title="删除">&times;</button>
      </li>
    `).join('');

    container.innerHTML = `
      <div class="todo-header">项目</div>
      <div class="todo-input-row">
        <div class="todo-input-wrap">
          <input type="text" class="todo-input" id="todo-input" placeholder="…" maxlength="120" />
          <span class="todo-input-date-tag" id="todo-input-date-tag"></span>
        </div>
        <input type="date" class="todo-date-input" id="todo-date-input" />
        <button class="todo-add-btn" id="todo-add-btn">+</button>
      </div>
      <ul class="todo-list">
        ${activeItemsHtml}
        ${doneItemsHtml ? '<li style="height:1px;background:var(--divider);margin:6px 0"></li>' + doneItemsHtml : ''}
      </ul>
      ${todos.length === 0 ? '<div class="empty-state">还没有项目</div>' : ''}
    `;

    bindEvents();
  }

  function bindEvents() {
    const input = container.querySelector('#todo-input');
    const dateInput = container.querySelector('#todo-date-input');
    const dateTag = container.querySelector('#todo-input-date-tag');
    const addBtn = container.querySelector('#todo-add-btn');

    // 日期选择后更新标签
    dateInput.addEventListener('change', () => {
      if (dateInput.value) {
        const d = new Date(dateInput.value + 'T00:00:00');
        dateTag.textContent = `${d.getMonth() + 1}月${d.getDate()}日`;
        dateTag.classList.add('visible');
      } else {
        dateTag.textContent = '';
        dateTag.classList.remove('visible');
      }
      dateInput.blur();
    });

    const addTodo = () => {
      const text = input.value.trim();
      if (!text) return;
      const todos = Storage.get('todos');
      todos.push({
        id: Storage.nextId(),
        text,
        date: dateInput.value || '',
        done: false,
      });
      Storage.set('todos', todos);
      input.value = '';
      dateInput.value = '';
      dateTag.textContent = '';
      dateTag.classList.remove('visible');
      render();
    };
    addBtn.addEventListener('click', addTodo);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') addTodo();
    });

    container.querySelectorAll('.todo-checkbox').forEach(cb => {
      cb.addEventListener('change', () => {
        const id = parseInt(cb.dataset.id);
        const todos = Storage.get('todos');
        const item = todos.find(t => t.id === id);
        if (item) {
          item.done = cb.checked;
          Storage.set('todos', todos);
          render();
        }
      });
    });

    container.querySelectorAll('.todo-delete').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.id);
        let todos = Storage.get('todos');
        todos = todos.filter(t => t.id !== id);
        Storage.set('todos', todos);
        render();
      });
    });
  }

  function update() { render(); }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function destroy() {
    container.removeEventListener('dblclick', onDoubleClick);
    container = null;
  }

  return {
    id: 'todo',
    name: '项目',
    icon: '✅',
    defaultEnabled: true,
    init,
    update,
    destroy,
  };
})();
