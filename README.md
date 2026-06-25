# Daily Tab

浏览器新标签页信息面板 — 项目列表 + 订阅源聚合。支持 Chrome 和 Safari。

## 预览

左侧项目栏，右侧订阅源。极简 Apple 风格，自动适配亮色/暗色模式。

## 功能

- **项目** — 本地待办/项目管理，支持截止日期，按日期排序
- **Follow** — RSS 订阅聚合，支持 YouTube 频道、B站 UP 主、博客等
- **双击编辑** — 项目名和截止日期均可双击编辑
- **玻璃拟态** — macOS 风格毛玻璃卡片
- **暗色模式** — 跟随系统自动切换

## 安装

### Chrome / Edge / Arc

1. 下载或克隆本仓库
2. 打开 `chrome://extensions/`，开启「开发者模式」
3. 点击「加载已解压的扩展程序」
4. 选择 `Extension/` 目录
5. 打开新标签页

### Safari

1. Xcode → New Project → **Safari Web Extension**
2. 将 `Extension/` 目录内容复制到 Xcode 生成的 Extension 目录
3. ⌘R 运行
4. Safari → 偏好设置 → 扩展 → 启用 Daily Tab → 勾选新标签页

## 自定义

### 添加订阅源

右下角 ⚙️ 设置 → RSS 订阅源 → 粘贴 RSS 地址。

| 平台 | RSS 格式 |
|------|---------|
| YouTube | `https://www.youtube.com/feeds/videos.xml?channel_id=...` |
| B站 | `https://rss-worker.ID.workers.dev/rss/bilibili/user/video/UID` |
| 少数派 | `https://sspai.com/feed` |
| Hacker News | `https://hnrss.org/frontpage` |
| 博客 | 大部分博客支持 `/feed` 或 `/rss` |

B站需要先部署 [RSSWorker](https://github.com/yllhwa/RSSWorker) 到 Cloudflare Worker（免费）。

### 添加新 Widget

参考 `Extension/js/widgets/` 下的文件，遵循接口即可插入新模块。

## 项目结构

```
Extension/
├── manifest.json
├── newtab.html
├── css/style.css
├── js/
│   ├── app.js             # WidgetManager 主控
│   ├── settings.js         # 设置面板
│   ├── storage.js          # localStorage 持久化
│   ├── utils.js            # 工具函数
│   └── widgets/
│       ├── todo.js         # 项目 Widget
│       └── rss.js          # 订阅源 Widget
└── assets/icons/           # 扩展图标
```

## 技术栈

纯 HTML/CSS/JS，零依赖，零构建。

- Chrome / Safari Web Extension Manifest V3
- [rss2json](https://rss2json.com) API
- [RSSWorker](https://github.com/yllhwa/RSSWorker)（B站订阅）

## License

MIT
