# 有数

一个个人资产管理 Web + PWA 项目，移动端优先，支持本地离线使用、导入导出和主屏幕安装。

## 当前状态

- 纯静态前端
- 无需后端
- 可直接部署到 Vercel
- 适合手机和电脑浏览器访问

## 功能

- 资产总览
- 资产列表与筛选
- 新增 / 编辑 / 删除资产
- 资产日均成本
- 组合日均成本
- 盈亏与趋势分析
- 本地 JSON 导入 / 导出
- PWA 安装与离线缓存

## 本地运行

### 方式 1: 直接打开

直接打开 `index.html` 可以查看页面。

注意：这种方式下，PWA 的 `service worker` 和安装能力通常不完整。

### 方式 2: 本地静态服务器

推荐用于完整测试 PWA。

```powershell
python -m http.server 8000
```

然后访问：

```text
http://localhost:8000/
```

如果你在 PowerShell 里想用 Node 工具，注意执行策略可能会拦 `npx.ps1`，可以改用：

```powershell
npx.cmd serve .
```

或：

```powershell
npx.cmd http-server .
```

## 部署到 Vercel

1. 把当前目录提交到 GitHub。
2. 在 Vercel 中导入这个仓库。
3. 作为静态站部署即可。
4. 不需要配置构建命令，也不需要单独的后端。

仓库里已经包含 `vercel.json`，用于让 `sw.js` 和 `manifest.webmanifest` 的缓存策略更稳。

## PWA 使用

部署到 HTTPS 环境后：

- 打开站点
- 浏览器菜单中选择“安装应用”或“添加到主屏幕”
- 安装后可像普通 App 一样从手机桌面打开

## 文件说明

- `index.html`：页面入口
- `styles.css`：样式
- `app.js`：应用逻辑
- `sw.js`：离线缓存
- `manifest.webmanifest`：PWA 配置
- `vercel.json`：Vercel 缓存头配置

## 数据存储

当前版本使用浏览器本地存储保存数据。

- 支持导出 JSON 备份
- 支持导入 JSON 备份
- 更换设备时可以通过导入导出迁移数据

## 下一步建议

- 接云同步
- 加登录
- 增加价格自动更新
- 增加更细的资产类型和图表

