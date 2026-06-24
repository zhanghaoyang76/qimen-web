# 奇门极简网站 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 从零构建一个电脑端优先、手机端完整适配，包含定问、起局动画、九宫结果和智谱 AI 详解的极简奇门娱乐网站。

**Architecture:** 使用 npm workspaces 管理 `apps/web`、`apps/api` 和 `packages/qimen-core`。浏览器调用纯 TypeScript 核心包完成娱乐级排盘与基础解读，Fastify API 只负责校验、限流和调用智谱；生产环境由 Nginx 提供前端静态文件并将同域 `/api` 转发到 Node 服务。

**Tech Stack:** React 19、Vite、TypeScript、React Router、Framer Motion、Fastify、Zod、Vitest、Testing Library、npm workspaces、Nginx、systemd。

---

## 文件结构

```text
qimen-web/
├─ package.json                         # workspace 脚本和统一命令
├─ tsconfig.base.json                   # 全仓 TypeScript 基础配置
├─ .env.example                        # API 环境变量示例
├─ apps/
│  ├─ web/
│  │  ├─ index.html
│  │  ├─ package.json
│  │  ├─ vite.config.ts
│  │  ├─ tsconfig.json
│  │  └─ src/
│  │     ├─ main.tsx                   # React 入口
│  │     ├─ app/App.tsx                # 路由与会话 Provider
│  │     ├─ app/session.tsx            # sessionStorage 会话状态
│  │     ├─ app/session.test.tsx
│  │     ├─ pages/HomePage.tsx
│  │     ├─ pages/CastingPage.tsx
│  │     ├─ pages/ResultPage.tsx
│  │     ├─ pages/flow.test.tsx
│  │     ├─ components/QimenInstrument.tsx
│  │     ├─ components/QimenInstrument.test.tsx
│  │     ├─ components/DeepReading.tsx
│  │     ├─ lib/api.ts
│  │     ├─ styles/global.css
│  │     ├─ styles/layout.css
│  │     └─ test/setup.ts
│  └─ api/
│     ├─ package.json
│     ├─ tsconfig.json
│     └─ src/
│        ├─ app.ts                      # Fastify 应用工厂
│        ├─ server.ts                   # 进程入口
│        ├─ config.ts                   # 环境变量读取
│        ├─ routes/readings.ts          # AI 详解接口
│        ├─ services/zhipu.ts           # 智谱客户端与提示词
│        └─ app.test.ts
├─ packages/
│  └─ qimen-core/
│     ├─ package.json
│     ├─ tsconfig.json
│     └─ src/
│        ├─ index.ts
│        ├─ types.ts
│        ├─ calendar.ts
│        ├─ chart.ts
│        ├─ interpretation.ts
│        └─ chart.test.ts
└─ deploy/
   ├─ nginx.conf                        # 同域静态站与 API 反代
   ├─ qimen-api.service                 # systemd 服务
   └─ README.md                         # 阿里云部署步骤
```

### Task 1: 初始化 monorepo 与测试工具

**Files:**
- Create: `package.json`
- Create: `tsconfig.base.json`
- Create: `.env.example`
- Create: `apps/web/package.json`
- Create: `apps/web/tsconfig.json`
- Create: `apps/web/vite.config.ts`
- Create: `apps/web/index.html`
- Create: `apps/web/src/test/setup.ts`
- Create: `apps/api/package.json`
- Create: `apps/api/tsconfig.json`
- Create: `packages/qimen-core/package.json`
- Create: `packages/qimen-core/tsconfig.json`

- [ ] **Step 1: 写 workspace 根配置**

```json
{
  "name": "qimen-web",
  "private": true,
  "workspaces": ["apps/*", "packages/*"],
  "scripts": {
    "dev": "npm run dev -w @qimen/web",
    "dev:api": "npm run dev -w @qimen/api",
    "build": "npm run build -w @qimen/core && npm run build -w @qimen/web && npm run build -w @qimen/api",
    "test": "npm run test -ws --if-present",
    "typecheck": "npm run typecheck -ws --if-present"
  },
  "devDependencies": {
    "typescript": "^5.8.3",
    "vitest": "^3.2.4"
  }
}
```

- [ ] **Step 2: 写三个 workspace 的依赖和 TypeScript 配置**

Web 依赖必须包含 `react`、`react-dom`、`react-router-dom`、`framer-motion`、`@vitejs/plugin-react`、`vite`、`jsdom`、`@testing-library/react` 和 `@testing-library/jest-dom`。API 依赖必须包含 `fastify`、`@fastify/rate-limit`、`zod` 和 `tsx`。核心包只依赖 TypeScript 和 Vitest。

- [ ] **Step 3: 安装依赖**

Run: `npm install`

Expected: 根目录生成 `node_modules` 和 `package-lock.json`，命令退出码为 0。

- [ ] **Step 4: 验证空工作区脚本可解析**

Run: `npm run typecheck`

Expected: 三个 workspace 均能找到 TypeScript 配置；尚无源码时不出现依赖解析错误。

- [ ] **Step 5: 提交初始化**

```bash
git add package.json package-lock.json tsconfig.base.json .env.example apps packages
git commit -m "chore: initialize qimen web monorepo"
```

### Task 2: 以测试驱动实现娱乐级排盘核心

**Files:**
- Create: `packages/qimen-core/src/types.ts`
- Create: `packages/qimen-core/src/calendar.ts`
- Create: `packages/qimen-core/src/chart.ts`
- Create: `packages/qimen-core/src/interpretation.ts`
- Create: `packages/qimen-core/src/index.ts`
- Create: `packages/qimen-core/src/chart.test.ts`

- [ ] **Step 1: 写固定时间的失败测试**

```ts
import { describe, expect, it } from 'vitest'
import { createReading } from './index'

describe('createReading', () => {
  it('creates a stable nine-palace reading for a fixed time', () => {
    const result = createReading({
      question: '近期工作是否适合推进',
      castAt: '2026-06-19T15:30:00+08:00'
    })

    expect(result.chart.solarTerm).toBe('芒种')
    expect(result.chart.yuan).toBe('下元')
    expect(result.chart.dun).toBe('阳遁')
    expect(result.chart.palaces).toHaveLength(9)
    expect(result.chart.palaces.filter(palace => palace.isKey)).toHaveLength(1)
    expect(result.basicReading.summary.length).toBeGreaterThan(20)
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -w @qimen/core`

Expected: FAIL，提示无法解析 `./index` 或 `createReading` 不存在。

- [ ] **Step 3: 定义稳定的数据类型**

```ts
export type Palace = {
  id: number
  name: string
  direction: string
  door: string
  star: string
  god: string
  heavenlyStem: string
  earthlyStem: string
  score: number
  isKey: boolean
}

export type QimenChart = {
  castAt: string
  timeText: string
  solarTerm: string
  yuan: '上元' | '中元' | '下元'
  dun: '阳遁' | '阴遁'
  juNumber: number
  dayGanzhi: string
  hourGanzhi: string
  palaces: Palace[]
  keyPalace: Palace
  valueSymbol: { palace: string; star: string; god: string }
  valueEnvoy: { palace: string; door: string }
}

export type BasicReading = {
  level: '吉' | '平' | '凶'
  summary: string
  suitable: string
  avoid: string
  advice: string
  riskNotice?: string
}
```

- [ ] **Step 4: 实现纯函数排盘与基础解读**

将小程序的固定节气表、干支循环、宫位顺序和门星神轮转规则重新写成 TypeScript 纯函数。导出唯一业务入口：

```ts
export function createReading(input: {
  question: string
  castAt: string
}): { chart: QimenChart; basicReading: BasicReading } {
  const chart = makeChart(new Date(input.castAt), input.question)
  return {
    chart,
    basicReading: interpret(input.question, chart)
  }
}
```

禁止引入 `wx`、DOM、React 或服务器对象。

- [ ] **Step 5: 增加输入稳定性和风险提示测试**

```ts
it('adds a professional reminder for financial questions', () => {
  const result = createReading({
    question: '现在是否应该投入全部资金买股票',
    castAt: '2026-06-19T15:30:00+08:00'
  })
  expect(result.basicReading.riskNotice).toContain('专业人士')
})

it('returns identical output for identical input', () => {
  const input = { question: '是否适合出行', castAt: '2026-06-19T15:30:00+08:00' }
  expect(createReading(input)).toEqual(createReading(input))
})
```

- [ ] **Step 6: 运行核心测试和类型检查**

Run: `npm test -w @qimen/core && npm run typecheck -w @qimen/core`

Expected: 所有测试 PASS，TypeScript 无错误。

- [ ] **Step 7: 提交核心包**

```bash
git add packages/qimen-core
git commit -m "feat: add entertainment qimen reading core"
```

### Task 3: 实现会话状态与三阶段路由

**Files:**
- Create: `apps/web/src/main.tsx`
- Create: `apps/web/src/app/App.tsx`
- Create: `apps/web/src/app/session.tsx`
- Create: `apps/web/src/app/session.test.tsx`
- Create: `apps/web/src/pages/HomePage.tsx`
- Create: `apps/web/src/pages/CastingPage.tsx`
- Create: `apps/web/src/pages/ResultPage.tsx`
- Create: `apps/web/src/pages/flow.test.tsx`

- [ ] **Step 1: 写会话持久化失败测试**

```tsx
it('restores the current reading from sessionStorage', () => {
  sessionStorage.setItem('qimen.current-reading', JSON.stringify({
    id: 'reading-1',
    question: '是否适合推进项目',
    castAt: '2026-06-19T15:30:00+08:00',
    chart: { palaces: [] },
    basicReading: { summary: '测试断语' },
    aiStatus: 'idle'
  }))

  render(<SessionProvider><SessionProbe /></SessionProvider>)
  expect(screen.getByText('是否适合推进项目')).toBeInTheDocument()
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -w @qimen/web -- session.test.tsx`

Expected: FAIL，提示 `SessionProvider` 不存在。

- [ ] **Step 3: 实现 `ReadingSessionProvider`**

会话类型：

```ts
export type ReadingSession = {
  id: string
  question: string
  castAt: string
  chart: QimenChart
  basicReading: BasicReading
  aiReading?: string
  aiStatus: 'idle' | 'loading' | 'success' | 'error'
}
```

Provider 提供 `session`、`beginReading(question)`、`setAiState()` 和 `clearSession()`；初始化时读取 `qimen.current-reading`，每次变化时写回 `sessionStorage`。

- [ ] **Step 4: 写三阶段流程失败测试**

```tsx
it('moves from question to casting and then result', async () => {
  render(<App />, { wrapper: MemoryRouter })
  await userEvent.type(screen.getByLabelText('所问之事'), '近期工作是否适合推进')
  await userEvent.click(screen.getByRole('button', { name: '依时起局' }))
  expect(await screen.findByText('校准时空')).toBeInTheDocument()
})
```

- [ ] **Step 5: 实现路由和页面最小骨架**

`App.tsx` 使用：

```tsx
<Routes>
  <Route path="/" element={<HomePage />} />
  <Route path="/casting" element={<CastingPage />} />
  <Route path="/result" element={<ResultPage />} />
  <Route path="*" element={<Navigate to="/" replace />} />
</Routes>
```

首页提交时调用 `beginReading` 并导航到 `/casting`。起局页显示五个必须由用户点击完成的步骤；每步执行“放大进入九宫 → 短交互 → 缩回墨阵 → 完成标记”，第五步完成后进入 `/result`。结果页在缺少会话时导航回首页并显示重新起局提示。

- [ ] **Step 6: 运行流程测试**

Run: `npm test -w @qimen/web -- session.test.tsx flow.test.tsx`

Expected: 所有测试 PASS。

- [ ] **Step 7: 提交状态与流程**

```bash
git add apps/web/src/main.tsx apps/web/src/app apps/web/src/pages
git commit -m "feat: add three-stage reading flow"
```

### Task 4: 实现完全重构的极简响应式界面

**Files:**
- Create: `apps/web/src/components/QimenInstrument.tsx`
- Create: `apps/web/src/components/QimenInstrument.test.tsx`
- Create: `apps/web/src/styles/global.css`
- Create: `apps/web/src/styles/layout.css`
- Modify: `apps/web/src/pages/HomePage.tsx`
- Modify: `apps/web/src/pages/CastingPage.tsx`
- Modify: `apps/web/src/pages/ResultPage.tsx`

- [ ] **Step 1: 写九宫盘语义测试**

```tsx
it('renders all nine palaces and identifies the key palace', () => {
  render(<QimenInstrument chart={fixtureChart} />)
  expect(screen.getAllByRole('group', { name: /宫/ })).toHaveLength(9)
  expect(screen.getByText('关键宫')).toBeInTheDocument()
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -w @qimen/web -- QimenInstrument.test.tsx`

Expected: FAIL，提示组件不存在。

- [ ] **Step 3: 实现九宫盘组件**

每宫使用真实 HTML 文本展示宫名、方位、门、星、神和天地盘干；关键宫通过 `data-key-palace="true"` 和视觉强调标记。外围使用纯 CSS/SVG 绘制环形刻度，禁止图片截图。

- [ ] **Step 4: 建立设计 token 和全局基础样式**

```css
:root {
  color-scheme: dark;
  --color-bg: #0b0c0b;
  --color-surface: #111311;
  --color-text: #e7e8df;
  --color-muted: #858c83;
  --color-jade: #91b8a0;
  --color-copper: #9c8463;
  --color-line: #30352f;
  --content-max: 1440px;
  font-family: "Noto Serif SC", "Source Han Serif SC", serif;
}
```

正文和控件使用系统无衬线字体，标题使用中文衬线字体；所有按钮和输入提供清晰焦点态。

- [ ] **Step 5: 实现电脑端首页布局**

宽屏为 42/58 非对称双栏；输入区只包含标题、说明、100 字文本框、计数、主按钮和免责声明。右侧只展示空态仪器，不加入导航、文化卡片或虚假数据。

- [ ] **Step 6: 实现起局动画**

用 Framer Motion 驱动首页墨色进入、问笺展开、玉印按下、悬浮墨阵透视、五步镜头缩放、篆文归宫、九宫墨迹显现和朱印落定。使用：

```ts
const reduceMotion = useReducedMotion()
```

减少动态效果时取消镜头缩放、轨迹位移和透视旋转，只保留 150ms 淡入、状态文字与即时完成反馈。

- [ ] **Step 7: 实现结果页双栏和移动端重排**

桌面使用 58/42 双栏，移动端按“时局信息 → 九宫盘 → 基础解读 → AI 详解”排列。`@media (max-width: 900px)` 切换单列，`min-width: 0` 防止网格溢出，九宫盘最小视觉宽度保持 340px，在更窄屏幕使用整体缩放。

- [ ] **Step 8: 运行组件测试、类型检查和构建**

Run: `npm test -w @qimen/web && npm run typecheck -w @qimen/web && npm run build -w @qimen/web`

Expected: 测试 PASS，TypeScript 无错误，生成 `apps/web/dist`。

- [ ] **Step 9: 提交视觉实现**

```bash
git add apps/web
git commit -m "feat: build minimal responsive qimen interface"
```

### Task 5: 以测试驱动实现智谱 AI API

**Files:**
- Create: `apps/api/src/config.ts`
- Create: `apps/api/src/services/zhipu.ts`
- Create: `apps/api/src/routes/readings.ts`
- Create: `apps/api/src/app.ts`
- Create: `apps/api/src/server.ts`
- Create: `apps/api/src/app.test.ts`

- [ ] **Step 1: 写健康检查和输入校验失败测试**

```ts
it('returns health status', async () => {
  const app = buildApp({ generateReading: vi.fn() })
  const response = await app.inject({ method: 'GET', url: '/api/health' })
  expect(response.statusCode).toBe(200)
  expect(response.json()).toEqual({ ok: true })
})

it('rejects an empty question', async () => {
  const app = buildApp({ generateReading: vi.fn() })
  const response = await app.inject({
    method: 'POST',
    url: '/api/readings',
    payload: { question: '', chart: {}, basicReading: {} }
  })
  expect(response.statusCode).toBe(400)
})
```

- [ ] **Step 2: 运行 API 测试确认失败**

Run: `npm test -w @qimen/api`

Expected: FAIL，提示 `buildApp` 不存在。

- [ ] **Step 3: 实现配置与请求 Schema**

环境变量：

```ts
export const config = {
  port: Number(process.env.PORT ?? 8787),
  zhipuApiKey: process.env.ZHIPU_API_KEY ?? '',
  zhipuModel: process.env.ZHIPU_MODEL ?? 'glm-4-flash',
  zhipuBaseUrl: process.env.ZHIPU_BASE_URL ?? 'https://open.bigmodel.cn/api/paas/v4',
  zhipuTimeoutMs: Number(process.env.ZHIPU_TIMEOUT_MS ?? 30000)
}
```

Zod Schema 将问题限制为 1–100 字，只接受已定义的盘面和基础解读字段，拒绝额外的 prompt 或 system 字段。

- [ ] **Step 4: 实现可注入的 Fastify 应用**

```ts
export function buildApp(deps: {
  generateReading: (input: ReadingRequest) => Promise<string>
}) {
  const app = Fastify({ logger: true, bodyLimit: 64 * 1024 })
  app.register(rateLimit, { max: 10, timeWindow: '1 minute' })
  app.get('/api/health', async () => ({ ok: true }))
  app.register(readingsRoute, { deps })
  return app
}
```

错误响应统一为 `{ error: { code, message } }`，不得返回智谱原始响应、堆栈或密钥信息。

- [ ] **Step 5: 实现智谱客户端**

固定系统提示词要求：中文白话、4–6 段、娱乐参考、避免恐吓和绝对承诺。使用 `AbortController` 超时，读取 `choices[0].message.content`，空内容视为失败。

- [ ] **Step 6: 增加成功和第三方失败测试**

```ts
it('returns a generated reading', async () => {
  const app = buildApp({ generateReading: vi.fn().mockResolvedValue('详解内容') })
  const response = await app.inject({
    method: 'POST',
    url: '/api/readings',
    payload: validReadingRequest
  })
  expect(response.statusCode).toBe(200)
  expect(response.json()).toEqual({ reading: '详解内容' })
})

it('hides provider errors', async () => {
  const app = buildApp({
    generateReading: vi.fn().mockRejectedValue(new Error('provider secret error'))
  })
  const response = await app.inject({
    method: 'POST',
    url: '/api/readings',
    payload: validReadingRequest
  })
  expect(response.statusCode).toBe(502)
  expect(response.body).not.toContain('provider secret error')
})
```

- [ ] **Step 7: 运行 API 测试与类型检查**

Run: `npm test -w @qimen/api && npm run typecheck -w @qimen/api`

Expected: 所有测试 PASS，TypeScript 无错误。

- [ ] **Step 8: 提交 API**

```bash
git add apps/api .env.example
git commit -m "feat: add secured zhipu reading api"
```

### Task 6: 接通前端 AI 详解状态

**Files:**
- Create: `apps/web/src/lib/api.ts`
- Create: `apps/web/src/components/DeepReading.tsx`
- Modify: `apps/web/src/pages/ResultPage.tsx`
- Modify: `apps/web/src/pages/flow.test.tsx`

- [ ] **Step 1: 写 AI 成功与失败流程测试**

```tsx
it('shows generated deep reading below the basic result', async () => {
  server.use(http.post('/api/readings', () => HttpResponse.json({ reading: '完整详解' })))
  renderResultPageWithSession()
  await userEvent.click(screen.getByRole('button', { name: '生成奇门详解' }))
  expect(await screen.findByText('完整详解')).toBeInTheDocument()
})

it('keeps the chart visible when deep reading fails', async () => {
  server.use(http.post('/api/readings', () => new HttpResponse(null, { status: 502 })))
  renderResultPageWithSession()
  await userEvent.click(screen.getByRole('button', { name: '生成奇门详解' }))
  expect(await screen.findByRole('button', { name: '重新尝试' })).toBeInTheDocument()
  expect(screen.getByLabelText('九宫盘')).toBeInTheDocument()
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -w @qimen/web -- flow.test.tsx`

Expected: FAIL，找不到生成按钮行为或 API 客户端。

- [ ] **Step 3: 实现受控 API 客户端**

```ts
export async function requestDeepReading(input: ReadingRequest): Promise<string> {
  const response = await fetch('/api/readings', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input)
  })
  const data = await response.json()
  if (!response.ok || typeof data.reading !== 'string') {
    throw new Error(data?.error?.message ?? '奇门详解暂时无法生成')
  }
  return data.reading
}
```

- [ ] **Step 4: 实现 `DeepReading` 状态**

按钮状态为 idle、loading、success、error。加载期间玉印禁用但盘面保持可操作，并显示篆字落纸状态；成功后朱印裂开墨线，以“启封墨卷”形式在当前阅读流下方展开“局势、关键、应对、提醒”四段内容和玉色旁批；失败显示友好提示与“重新尝试”；成功后提供“重新生成”。

- [ ] **Step 5: 运行前端测试和构建**

Run: `npm test -w @qimen/web && npm run build -w @qimen/web`

Expected: 所有测试 PASS，构建成功。

- [ ] **Step 6: 提交前后端联通**

```bash
git add apps/web
git commit -m "feat: connect deep reading experience"
```

### Task 7: 添加阿里云生产部署配置

**Files:**
- Create: `deploy/nginx.conf`
- Create: `deploy/qimen-api.service`
- Create: `deploy/README.md`
- Modify: `.env.example`

- [ ] **Step 1: 写同域 Nginx 配置**

```nginx
server {
    listen 80;
    server_name example.com www.example.com;
    root /var/www/qimen/apps/web/dist;
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:8787;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

部署文档明确要求将示例域名替换为已备案域名，并通过 Certbot 或阿里云证书配置 HTTPS。

- [ ] **Step 2: 写 systemd 服务**

```ini
[Unit]
Description=Qimen Reading API
After=network.target

[Service]
Type=simple
WorkingDirectory=/var/www/qimen
EnvironmentFile=/var/www/qimen/.env
ExecStart=/usr/bin/node /var/www/qimen/apps/api/dist/server.js
Restart=always
RestartSec=5
User=www-data
Group=www-data

[Install]
WantedBy=multi-user.target
```

- [ ] **Step 3: 写完整部署和回滚步骤**

文档包含：安装 Node 20+ 与 Nginx、上传代码、`npm ci`、`npm run build`、创建 `.env`、安装服务、检查 `/api/health`、配置 HTTPS、防火墙只开放 80/443，以及保留上一版构建目录用于回滚。

- [ ] **Step 4: 验证配置文本**

Run: `rg -n "example.com|ZHIPU_API_KEY|127.0.0.1:8787|try_files" deploy .env.example`

Expected: 示例域名、密钥说明、本地 API 端口和 SPA fallback 均存在。

- [ ] **Step 5: 提交部署配置**

```bash
git add deploy .env.example
git commit -m "ops: add aliyun deployment configuration"
```

### Task 8: 全量验证与浏览器验收

**Files:**
- Modify only if verification reveals a defect.

- [ ] **Step 1: 运行全仓测试**

Run: `npm test`

Expected: 核心、Web 和 API 测试全部 PASS。

- [ ] **Step 2: 运行全仓类型检查**

Run: `npm run typecheck`

Expected: 所有 workspace 无 TypeScript 错误。

- [ ] **Step 3: 运行生产构建**

Run: `npm run build`

Expected: 生成 `packages/qimen-core/dist`、`apps/web/dist` 和 `apps/api/dist`。

- [ ] **Step 4: 本地启动前后端**

Run API: `npm run dev:api`

Run Web: `npm run dev -- --host 127.0.0.1`

Expected: API 健康检查返回 `{ "ok": true }`，Web 页面可访问。

- [ ] **Step 5: 使用浏览器验证桌面流程**

依次验证：首页输入 1–100 字问题、起局动画完整播放、自动进入结果页、九宫九格可读、AI 失败不遮挡基础结果、重新起局返回首页。

- [ ] **Step 6: 使用浏览器验证响应式和可访问性**

在 1440×900、1024×768、390×844 和 360×800 下检查无横向滚动。启用减少动态效果后确认旋转动画停止；使用 Tab 确认输入框、按钮和重试操作均有焦点态。

- [ ] **Step 7: 检查密钥泄漏**

Run: `rg -n "ZHIPU_API_KEY|Bearer " apps/web/dist apps/web/src`

Expected: 前端源码和产物中不包含密钥值或服务端 Authorization 头。

- [ ] **Step 8: 提交验证中必要的修复**

```bash
git add .
git commit -m "fix: complete end-to-end verification"
```

若没有产生修复，不创建空提交。
