# ReKindlers

一个带有 Windows 7 / Vista 风格界面的浏览器导航页。

## 功能

- 快捷方式分组管理，可新增、编辑、删除和重命名分组
- 支持 Bing、百度、Google、DuckDuckGo 搜索
- 内置任务栏、开始菜单、可移动窗口、全屏和待机锁屏
- 可切换内置壁纸或上传/使用自定义图片，并选择显示方式
- 设置可保存在浏览器 `localStorage`，支持配置导出和导入
- 支持自动获取网站图标，并为常用网站提供离线图标缓存

## 技术栈

- Vue 3
- TypeScript
- Vite
- Tailwind CSS
- Sass
- Vue Router
- Iconify

## 本地开发

需要 Node.js 和 pnpm。

```bash
pnpm install
pnpm dev
```

## 构建

```bash
pnpm build
```

构建产物位于 `dist/`，并通过 `vite-plugin-singlefile` 将资源打包成可直接打开的单文件页面。