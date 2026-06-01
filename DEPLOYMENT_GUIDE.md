# AI 减脂饮食网页上线指南

这份文档按“完全从零开始”的节奏写。目标是把当前 React + Tailwind + Vite 项目部署到 Vercel，并获得一个任何人都能访问的公网网址。

项目文件夹：

```bash
/Users/aiden/Documents/运动健康
```

## 1. 安装开发环境

### 1.1 安装 Node.js

1. 打开 Node.js 官网：<https://nodejs.org/en/download>
2. 选择 LTS 版本。
3. Mac 用户下载 macOS Installer，双击 `.pkg` 文件安装。
4. Windows 用户下载 Windows Installer，双击 `.msi` 文件安装。

为什么要安装：Node.js 用来运行 React 项目的开发服务器，`npm` 用来安装项目依赖。Node.js 安装器会一起安装 `npm`。

做完后应该看到：安装完成提示。

### 1.2 安装 Git

Mac 用户先打开“终端”，输入：

```bash
git --version
```

如果系统弹出“安装命令行开发者工具”，点击安装即可。也可以打开 Git 官网下载安装：<https://git-scm.com/downloads>

Windows 用户安装 Git for Windows：<https://git-scm.com/downloads>。安装完成后可使用 Git Bash 或 VS Code 终端。

为什么要安装：Git 用来把代码保存版本，并上传到 GitHub。

### 1.3 检查安装是否成功

重新打开一个终端，逐行输入：

```bash
node -v
npm -v
git --version
```

做完后应该看到类似：

```text
v24.x.x
11.x.x
git version 2.x.x
```

如果出错：

- 出现 `command not found`：关闭终端，重新打开后再试。
- 仍然失败：重新安装 Node.js 或 Git。
- Windows 用户确认使用的是 PowerShell、CMD、Git Bash 或 VS Code Terminal。

### 1.4 安装 VS Code

1. 打开 VS Code 官网：<https://code.visualstudio.com/>
2. 下载并安装。
3. Mac 用户打开 `.dmg` 后，把 `Visual Studio Code.app` 拖进 Applications。

安装 `code` 命令：

1. 打开 VS Code。
2. 按 `Cmd + Shift + P`。
3. 输入 `shell command`。
4. 选择 `Shell Command: Install 'code' command in PATH`。

做完后在终端输入：

```bash
code --version
```

应该看到 VS Code 版本号。

### 1.5 安装 VS Code 插件

打开 VS Code 左侧 Extensions，安装：

- ESLint
- Prettier - Code formatter
- Tailwind CSS IntelliSense
- GitHub Pull Requests
- Error Lens

为什么要安装：这些插件会帮你提示代码错误、格式化代码、补全 Tailwind 类名，并更方便地使用 GitHub。

## 2. 本地运行项目

### 2.1 打开项目文件夹

方式一：VS Code 中点击 File → Open Folder，选择：

```text
/Users/aiden/Documents/运动健康
```

方式二：终端执行：

```bash
cd "/Users/aiden/Documents/运动健康"
code .
```

做完后应该看到：VS Code 左侧文件树里有 `package.json`、`src`、`index.html`。

### 2.2 打开终端

在 VS Code 顶部菜单点击 Terminal → New Terminal。

检查当前路径：

```bash
pwd
```

应该看到：

```text
/Users/aiden/Documents/运动健康
```

Windows 用户可用：

```bat
cd
```

### 2.3 安装依赖

在项目目录执行：

```bash
npm install
```

为什么要做：项目代码依赖 React、Vite、Tailwind 等包，`npm install` 会根据 `package.json` 下载它们。

做完后应该看到：项目里出现 `node_modules` 文件夹和 `package-lock.json` 文件。

### 2.4 启动本地网站

执行：

```bash
npm run dev
```

做完后应该看到类似：

```text
Local: http://localhost:5173/
```

打开浏览器访问：

```text
http://localhost:5173/
```

成功标准：

- 能看到 AI 减脂饮食规划网页。
- 能点击“仪表盘 / 资料 / 记录 / 推荐 / 碳循环”。
- 在“记录”页输入饮食后，点击分析，仪表盘数据会更新。

### 2.5 端口占用

如果看到：

```text
Port 5173 is already in use
```

换一个端口启动：

```bash
npm run dev -- --port 5174
```

然后访问：

```text
http://localhost:5174/
```

Mac 强制释放端口：

```bash
lsof -i :5173
kill -9 <PID>
```

Windows：

```bat
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

### 2.6 依赖报错

Mac 常用修复：

```bash
rm -rf node_modules package-lock.json
npm cache verify
npm install
```

Windows PowerShell：

```powershell
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm cache verify
npm install
```

如果网络慢：

```bash
npm config set registry https://registry.npmmirror.com
npm install
```

## 3. 创建 GitHub 账号和仓库

### 3.1 注册 GitHub

打开：<https://github.com>

点击 Sign up，按提示创建账号并验证邮箱。

### 3.2 创建 Repository

打开：<https://github.com/new>

推荐填写：

```text
Repository name: ai-fat-loss-planner
Visibility: Public
```

不要勾选：

- Add a README file
- Add .gitignore
- Choose a license

为什么：本地项目里已经有这些文件，避免和 GitHub 生成的初始文件冲突。

做完后应该看到：GitHub 给出一个仓库地址，例如：

```text
https://github.com/你的用户名/ai-fat-loss-planner.git
```

## 4. 上传代码到 GitHub

第一次使用 Git，先设置身份：

```bash
git config --global user.name "你的名字"
git config --global user.email "你的邮箱@example.com"
```

进入项目目录：

```bash
cd "/Users/aiden/Documents/运动健康"
```

执行上传命令：

```bash
git init
git add .
git commit -m "Initial AI fat loss planner"
git branch -M main
git remote add origin https://github.com/你的用户名/ai-fat-loss-planner.git
git push -u origin main
```

每一行的意思：

- `git init`：让当前文件夹开始被 Git 管理。
- `git add .`：把所有项目文件加入本次提交。
- `git commit -m "Initial AI fat loss planner"`：保存一个版本快照。
- `git branch -M main`：把当前主分支命名为 `main`。
- `git remote add origin ...`：把本地项目连接到 GitHub 仓库。
- `git push -u origin main`：把代码上传到 GitHub。

做完后应该看到：刷新 GitHub 仓库页面，能看到 `src`、`package.json`、`vercel.json` 等文件。

如果 GitHub 要密码：使用 Personal Access Token。

路径：

```text
GitHub 头像 → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token
```

推荐设置：

- 只授权 `ai-fat-loss-planner` 仓库。
- 权限给 `Contents: Read and write`。
- 有效期选 30 或 90 天。

推送时：

```text
Username: 你的 GitHub 用户名
Password: 粘贴 token
```

不要把 token 写进代码、截图或聊天消息里。

## 5. 创建 Vercel 账号

1. 打开：<https://vercel.com>
2. 点击 Sign Up。
3. 选择 Continue with GitHub。
4. 按提示授权 Vercel 访问 GitHub。

为什么：Vercel 会读取 GitHub 仓库，并自动构建部署。

做完后应该看到：进入 Vercel Dashboard。

## 6. 部署到公网

### 6.1 导入 GitHub 项目

1. Vercel Dashboard 点击 Add New。
2. 选择 Project。
3. 找到 `ai-fat-loss-planner`。
4. 点击 Import。

### 6.2 确认部署配置

Vercel 通常会自动识别 Vite。确认配置如下：

```text
Framework Preset: Vite
Install Command: npm install
Build Command: npm run build
Output Directory: dist
Root Directory: ./
```

然后点击 Deploy。

### 6.3 查看 Build Logs

部署页面会显示 Build Logs。

成功时应该看到：

```text
Ready
```

并获得类似：

```text
https://solonutfit.com
```

这就是公网网址。

### 6.4 部署失败排查

先在本地执行：

```bash
npm run build
```

常见问题：

- `vite: command not found`：没有执行 `npm install`。
- TypeScript 报错：看终端具体文件和行号。
- 路径大小写错误：Vercel 是 Linux，文件名大小写必须完全一致。
- Build Command 错：Vercel 设置里改成 `npm run build`。
- Output Directory 错：改成 `dist`。

## 7. 刷新页面 404 修复

本项目已经在根目录添加：

```text
vercel.json
```

内容是：

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

为什么：以后如果项目接入 React Router，访问 `/dashboard`、`/profile` 这类路径并刷新页面，Vercel 会把请求交回 `index.html`，避免 404。

## 8. 上线后继续开发

修改网页后，本地检查：

```bash
npm run dev
npm run build
```

上传更新：

```bash
git status
git add .
git commit -m "Update planner UI"
git push
```

做完后应该看到：Vercel 自动生成一个新 deployment。进入 Vercel Project → Deployments 查看进度。

绑定域名：

1. Vercel Project → Settings → Domains。
2. 输入你的域名。
3. 根据 Vercel 提示去域名服务商添加 DNS。

常见记录：

```text
根域名 example.com: A 记录
www.example.com: CNAME 记录
```

DNS 可能需要几分钟到数小时生效。

## 9. AI API 与国内访问

核心原则：API Key 只能放服务器端，不能写在前端代码里。

本项目已经添加 `.env.example`：

```text
DOUBAO_API_KEY=
DOUBAO_MODEL=doubao-seed-1-6-250615
DOUBAO_BASE_URL=https://ark.cn-beijing.volces.com/api/v3/chat/completions
ARK_API_KEY=
ARK_MODEL=
```

本地真实密钥放 `.env.local`：

```text
DOUBAO_API_KEY=你的豆包或火山方舟 API Key
DOUBAO_MODEL=你的方舟模型或推理接入点 ID
DOUBAO_BASE_URL=https://ark.cn-beijing.volces.com/api/v3/chat/completions
```

`.env.local` 已被 `.gitignore` 忽略，不应该上传到 GitHub。

Vercel 线上密钥位置：

```text
Project → Settings → Environment Variables
```

推荐做法：

1. 新增 Vercel Serverless API，例如 `api/analyze-meal.ts`。
2. 前端只请求自己的接口：
   ```ts
   fetch("/api/analyze-meal", {
     method: "POST",
     headers: { "Content-Type": "application/json" },
     body: JSON.stringify(data)
   });
   ```
3. 服务器端再用环境变量调用豆包/火山方舟。浏览器端不直接请求任何第三方大模型接口。
4. 面向中国大陆访问时，不在前端使用 Google Fonts、Google Analytics、国外图片 CDN 或国外静态资源 CDN。

防泄露检查：

```bash
git status
git diff
```

确认没有 `.env.local`，也没有真实 API Key。

## 10. 项目结构

当前结构已经调整为更适合正式产品开发的分层：

```text
src/
  app/
  components/
    layout/
    ui/
  features/
    dashboard/
    profile/
    food-log/
    recommendation/
    carb-cycle/
  services/
    ai/
  data/
    mock/
  lib/
    nutrition/
  types/
```

配置文件：

- `package.json`：包含 `dev`、`build`、`preview`、`typecheck`。
- `vite.config.ts`：配置 React 和 `@/` 路径别名。
- `tailwind.config.ts`：扫描 `index.html` 和 `src`。
- `tsconfig.json`：使用 `Bundler` 模块解析、`vite/client` 类型和 `@/` 路径别名。
- `vercel.json`：配置 Vercel SPA rewrite。

上线前最终验收：

```bash
npm install
npm run dev
npm run build
git status
```

成功标准：

- 本地能打开网页。
- `npm run build` 生成 `dist`。
- GitHub 能看到全部代码。
- Vercel 状态是 Ready。
- 公网 URL 能用手机流量访问。
- `.env.local` 和 API Key 没有出现在 GitHub。
