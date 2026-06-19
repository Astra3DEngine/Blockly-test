# GitHub Actions 工作流使用指南

## 工作流概述

本项目包含一个 GitHub Actions 工作流，用于自动构建和部署静态页面到 GitHub Pages。

## 工作流文件

工作流文件位于 `.github/workflows/build-and-deploy.yml`。

## 触发条件

工作流会在以下情况下触发：

1. **推送事件**：当推送到 `main` 或 `master` 分支时
2. **手动触发**：可以通过 GitHub Actions 页面手动触发工作流

## 工作流步骤

### 1. Checkout

检出代码到工作目录。

### 2. Setup pnpm

安装 pnpm 包管理器（版本 8）。

### 3. Setup Node.js

安装 Node.js（版本 20），并配置 pnpm 缓存。

### 4. Install dependencies

使用 pnpm 安装项目依赖。

### 5. Build

使用 pnpm 构建项目，生成静态页面到 `dist` 目录。

### 6. Setup Pages

配置 GitHub Pages。

### 7. Upload artifact

上传构建产物（`dist` 目录）到 GitHub Pages。

### 8. Deploy to GitHub Pages

部署静态页面到 GitHub Pages。

## 配置 GitHub Pages

### 1. 启用 GitHub Pages

1. 进入 GitHub 仓库的 Settings 页面
2. 找到 Pages 选项
3. 在 Source 下选择 "GitHub Actions"
4. 工作流会自动部署静态页面

### 2. 配置 base URL

在 `vite.config.js` 中配置 base URL：

```javascript
export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_PAGES ? '/a3de-blockly-test/' : '/',
})
```

**注意事项**：
- 如果项目名称是 `a3de-blockly-test`，则 base 应该是 `/a3de-blockly-test/`
- 如果部署到自定义域名，则 base 应该是 `/`
- GitHub Actions 工作流会自动设置 `GITHUB_PAGES` 环境变量

### 3. 修改项目名称

如果项目名称不是 `a3de-blockly-test`，需要修改 `vite.config.js` 中的 base URL：

```javascript
base: process.env.GITHUB_PAGES ? '/你的项目名称/' : '/',
```

## 查看部署结果

### 1. 查看工作流状态

进入 GitHub 仓库的 Actions 页面，查看工作流的运行状态。

### 2. 查看部署 URL

工作流完成后，可以在 Actions 页面查看部署 URL，或者在 Settings > Pages 页面查看。

### 3. 访问静态页面

访问 `https://你的用户名.github.io/你的项目名称/` 查看静态页面。

## 自定义域名配置

### 1. 添加自定义域名

1. 进入 GitHub 仓库的 Settings 页面
2. 找到 Pages 选项
3. 在 Custom domain 下输入自定义域名
4. 保存配置

### 2. 配置 DNS

在域名服务商处配置 DNS，将域名指向 GitHub Pages：

- A 记录：指向 GitHub Pages 的 IP 地址
- CNAME 记录：指向 `你的用户名.github.io`

### 3. 修改 base URL

在 `vite.config.js` 中修改 base URL：

```javascript
base: process.env.GITHUB_PAGES ? '/' : '/',
```

或者直接设置为：

```javascript
base: '/',
```

## 工作流权限

工作流需要以下权限：

- `contents: read`：读取代码
- `pages: write`：写入 GitHub Pages
- `id-token: write`：写入 ID token

## 工作流并发控制

工作流使用并发控制，避免多个工作流同时运行：

```yaml
concurrency:
  group: 'pages'
  cancel-in-progress: true
```

这意味着如果新的工作流开始运行，旧的工作流会被取消。

## 工作流环境变量

工作流使用以下环境变量：

- `GITHUB_PAGES`：设置为 `true`，表示正在构建用于 GitHub Pages 的静态页面

## 工作流产物

工作流会生成以下产物：

- `dist` 目录：包含构建的静态页面

## 常见问题

### 1. 部署失败

检查工作流日志，查看具体的错误信息。常见错误包括：

- 依赖安装失败
- 构建失败
- GitHub Pages 配置错误

### 2. 静态页面无法访问

检查以下配置：

- GitHub Pages 是否启用
- base URL 是否正确
- 自定义域名是否正确配置

### 3. 样式或资源加载失败

检查 base URL 是否正确配置。如果 base URL 不正确，样式和资源可能无法加载。

## 参考资源

- [GitHub Actions 文档](https://docs.github.com/en/actions)
- [GitHub Pages 文档](https://docs.github.com/en/pages)
- [Vite 配置文档](https://vitejs.dev/config/)
- [pnpm 文档](https://pnpm.io/)