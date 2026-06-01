# AI 饮食规划与营养记录网页

一个面向减脂、平衡饮食、增肌和碳循环场景的 React + TypeScript + Tailwind CSS 前端应用。项目支持用户填写身体数据、生成个性化饮食目标、记录每日饮食、分析热量与宏量营养素，并根据当前缺口推荐下一餐。

线上项目：

- 自定义域名: https://solonutfit.com

## 核心功能

- 仪表盘
  - 展示今日热量目标、已摄入热量、剩余热量和饮食评分。
  - 展示蛋白质、碳水、脂肪、水分和钠摄入进度。
  - 根据当天记录动态更新下一餐推荐。

- 资料与饮食目标
  - 支持填写身高、体重、年龄、性别、运动次数、活动量等基础信息。
  - 支持不同饮食方式：生活化减脂、碳循环、平衡膳食、地中海饮食、生酮饮食、抗炎饮食、16+8 轻断食、增肌饮食等。
  - 对减脂类饮食显示目标体重和目标速度；对增肌饮食、平衡膳食隐藏不必要的减脂字段。
  - 根据用户数据生成热量、蛋白质、碳水、脂肪、水分和钠目标。

- 饮食记录
  - 支持自然语言输入，例如：
    - `早餐吃了一个200g肉包和一杯250ml豆浆`
    - `午餐吃了100g卤牛肉`
    - `吃了15块肯德基热辣香骨鸡`
  - 优先调用服务端 AI 分析接口 `/api/analyze-meal`。
  - 配置豆包/火山方舟 API Key 后，可使用大模型识别品牌餐品、连锁餐厅和包装食品。
  - AI 不可用时，前端会使用本地规则继续完成基础营养估算。
  - 支持图片识别入口：拍摄图片、上传图片、上传营养成分表，并预留手动校正能力。

- 下一餐推荐
  - 未记录饮食时优先推荐早餐。
  - 有饮食记录后，根据当天摄入和目标缺口推荐下一餐。
  - 根据蛋白质、碳水、脂肪、钠和水分差异生成更贴近目标的建议。

- 每日计划
  - 根据饮食方式生成差异化的每日安排。
  - 对碳循环饮食生成高碳日、中碳日、低碳日。
  - 对增肌饮食使用小幅热量盈余；对减脂类方式使用热量缺口；对平衡膳食接近维持热量。

- 食材库
  - 按碳水、蛋白质、脂肪、维生素、矿物质、抗氧化等维度分类。
  - 展示食材营养价值、适合人群、推荐吃法和搭配建议。
  - 包含推荐菜品模块，方便从食材过渡到实际餐食。

- 登录原型
  - 右上角支持手机号注册和登录。
  - 密码规则要求至少包含一个大写字母。
  - 登录后同一浏览器内可自动保存资料和饮食记录。
  - 未登录也可以使用，但不会跨会话持久化。

## 技术栈

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Lucide React
- Vercel Serverless Functions
- 豆包/火山方舟 Chat Completions API

## 本地运行

环境要求：

- Node.js `>=20.19.0`
- npm

安装依赖：

```bash
npm install
```

启动开发服务器：

```bash
npm run dev
```

默认访问：

```text
http://localhost:5173
```

如果端口被占用，可以指定新端口：

```bash
npm run dev -- --port 5174
```

生产构建：

```bash
npm run build
```

本地预览生产包：

```bash
npm run preview
```

类型检查：

```bash
npm run typecheck
```

## 环境变量

项目支持以下环境变量。真实密钥只放在本地 `.env.local` 或 Vercel Environment Variables，不要提交到 GitHub。

```text
DOUBAO_API_KEY=
DOUBAO_MODEL=doubao-seed-1-6-250615
DOUBAO_BASE_URL=https://ark.cn-beijing.volces.com/api/v3/chat/completions
ARK_API_KEY=
ARK_MODEL=
```

当前饮食记录 AI 接口主要使用豆包/火山方舟：

```text
DOUBAO_API_KEY
DOUBAO_MODEL
DOUBAO_BASE_URL
```

Vercel 配置路径：

```text
Project Settings -> Environment Variables
```

本地开发可创建 `.env.local`：

```text
DOUBAO_API_KEY=你的豆包或火山方舟 API Key
DOUBAO_MODEL=你的方舟模型或推理接入点 ID
DOUBAO_BASE_URL=https://ark.cn-beijing.volces.com/api/v3/chat/completions
```

安全原则：

- 不要把 API Key 写进 `src` 目录。
- 不要把 API Key 写进 README、截图或前端页面。
- 不要提交 `.env.local`。
- 浏览器端只请求自己的 `/api/analyze-meal`，由服务端读取环境变量。
- 前端不直接请求豆包或任何第三方大模型接口。

## AI 饮食分析接口

服务端入口：

```text
api/analyze-meal.ts
```

请求方式：

```http
POST /api/analyze-meal
Content-Type: application/json
```

请求示例：

```json
{
  "text": "早餐吃了一个200g肉包和一杯250ml豆浆",
  "targets": {
    "calories": 2200,
    "protein": 130,
    "carbs": 260,
    "fat": 65
  }
}
```

返回结构包含：

- 餐次
- 食物明细
- 克重或毫升估算
- 热量
- 蛋白质
- 碳水
- 脂肪
- 钠
- 水分
- 膳食纤维
- 维生素提示
- 营养评价
- 置信度
- 估算假设
- 营养数据来源

前端调用封装：

```text
src/services/ai/aiNutritionService.ts
```

本地规则兜底：

```text
src/lib/nutrition/nutrition.ts
src/data/mock/mockFoods.ts
```

## 项目结构

```text
.
├── api
│   └── analyze-meal.ts
├── src
│   ├── app
│   │   ├── App.tsx
│   │   └── AppProvider.tsx
│   ├── components
│   │   ├── layout
│   │   └── ui
│   ├── data
│   │   └── mock
│   ├── features
│   │   ├── carb-cycle
│   │   ├── dashboard
│   │   ├── food-log
│   │   ├── ingredient-library
│   │   ├── profile
│   │   └── recommendation
│   ├── lib
│   │   └── nutrition
│   ├── services
│   │   └── ai
│   ├── types
│   │   └── nutrition.ts
│   ├── index.css
│   └── main.tsx
├── .env.example
├── DEPLOYMENT_GUIDE.md
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
├── vercel.json
└── vite.config.ts
```

## 关键模块说明

```text
src/app/AppProvider.tsx
```

负责全局状态，包括用户资料、饮食记录、营养目标、推荐内容和登录状态。

```text
src/features/profile/ProfilePage.tsx
```

资料填写、饮食方式选择和计划生成页面。

```text
src/features/food-log/FoodLogPage.tsx
```

饮食记录输入、图片上传入口、AI 分析结果和今日记录展示页面。

```text
src/features/recommendation/RecommendationPage.tsx
```

下一餐推荐页面。无记录时推荐早餐，有记录后推荐下一餐。

```text
src/features/carb-cycle/CarbCyclePage.tsx
```

每日计划页面，展示不同饮食方式下的每日热量和宏量营养安排。

```text
src/features/ingredient-library/IngredientLibraryPage.tsx
```

食材库和推荐菜品页面。

```text
src/lib/nutrition/nutrition.ts
```

本地营养算法，包括目标计算、饮食记录估算、推荐生成和计划生成。

## 部署到 Vercel

首次部署：

```bash
npm run build
vercel deploy --prod
```

常规更新：

```bash
git add .
git commit -m "Update app"
git push
```

如果项目已连接 GitHub，推送到主分支后 Vercel 会自动重新部署。

SPA 刷新配置位于：

```text
vercel.json
```

内容：

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

## 自定义域名

当前自定义域名：

```text
solonutfit.com
www.solonutfit.com
```

Vercel 项目中需要添加这两个域名：

```text
Project Settings -> Domains
```

域名服务商 DNS 推荐配置：

```text
Type: A
Name: @
Value: 76.76.21.21
```

```text
Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

DNS 生效后访问：

```text
https://solonutfit.com
https://www.solonutfit.com
```

DNS 通常 10 分钟到 2 小时生效，少数服务商可能需要 24 到 48 小时。

## 未来产品化建议

当前登录是前端本地原型，适合演示和单浏览器保存。若要支持真实公网用户、跨设备登录和长期存档，建议接入：

- Supabase Auth + Postgres
- Firebase Authentication + Firestore
- Neon Postgres + 自建认证
- Vercel Postgres + Serverless API

建议后端数据表：

- `users`
- `profiles`
- `nutrition_targets`
- `food_logs`
- `meal_analysis_results`
- `favorite_ingredients`
- `diet_plans`

建议保留前端 service 层，让页面不直接关心后端供应商：

```text
src/services/ai
src/services/storage
src/services/auth
```

## 注意事项

- 本项目提供营养估算和饮食规划辅助，不替代医生、注册营养师或临床诊断。
- 生酮饮食、轻断食、糖尿病、肾病、孕期、哺乳期、正在用药等情况，应先咨询医生或注册营养师。
- 品牌餐品和外卖数据可能存在地区、规格和做法差异，AI 结果应结合包装营养成分表或官方数据校正。
