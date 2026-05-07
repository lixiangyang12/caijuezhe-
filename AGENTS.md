# 裁决者 · 创业真相 — 项目上下文

### 版本技术栈

- **Framework**: Next.js 16 (App Router)
- **Core**: React 19
- **Language**: TypeScript 5
- **UI 组件**: shadcn/ui (基于 Radix UI)
- **Styling**: Tailwind CSS 4
- **可视化**: ECharts (echarts-for-react)
- **AI模型**: coze-coding-dev-sdk (LLMClient)
- **数据库**: Supabase (PostgreSQL)

## 项目概述

"裁决者·创业真相"是一个AI驱动的创业项目十维度评估SaaS平台。用户提交创业项目信息后，系统通过大模型对项目进行十维度铁血评估，生成裁决报告。

十维度评估体系：
1. 市场规模与时机 (15%)
2. 创始团队 (15%)
3. 产品与技术壁垒 (12%)
4. 商业模式 (12%)
5. 竞争格局 (10%)
6. 财务健康度 (10%)
7. 用户与增长 (8%)
8. 法律与合规风险 (8%)
9. 致命风险变量 (5%)
10. 心理韧性指数 (5%)

裁决等级：S级(天选之子 85-100) / A级(值得下注 70-84) / B级(谨慎乐观 55-69) / C级(前路凶险 40-54) / D级(死刑宣判 0-39)

## 目录结构

```
├── public/                 # 静态资源
├── scripts/                # 构建与启动脚本
├── src/
│   ├── app/
│   │   ├── layout.tsx      # 全局布局（暗黑裁决者主题）
│   │   ├── page.tsx        # 首页 Landing Page
│   │   ├── globals.css     # 主题样式（暗黑金色风格）
│   │   ├── projects/
│   │   │   ├── page.tsx            # 项目列表页
│   │   │   ├── new/page.tsx        # 创建项目页
│   │   │   └── [id]/
│   │   │       ├── page.tsx        # 项目详情+发起评估
│   │   │       ├── edit/page.tsx   # 编辑项目页
│   │   │       └── report/page.tsx # 评估报告（雷达图+判决）
│   │   └── api/
│   │       ├── models/route.ts                     # 可用模型列表
│   │       ├── projects/route.ts                   # 项目CRUD
│   │       ├── projects/[id]/route.ts              # 单项目操作
│   │       ├── projects/[id]/evaluations/route.ts  # 项目评估列表
│   │       ├── evaluate/route.ts                   # 评估API（非流式）
│   │       ├── evaluate/stream/route.ts            # 评估API（SSE流式）
│   │       └── evaluations/[id]/route.ts           # 单评估查询
│   ├── components/ui/      # Shadcn UI 组件库
│   ├── hooks/              # 自定义 Hooks
│   ├── lib/
│   │   └── utils.ts        # 通用工具函数 (cn)
│   ├── storage/database/
│   │   ├── supabase-client.ts  # Supabase客户端
│   │   └── shared/
│   │       └── schema.ts       # Drizzle表结构定义
│   └── server.ts           # 自定义服务端入口
├── next.config.ts          # Next.js 配置
├── package.json            # 项目依赖管理
└── tsconfig.json           # TypeScript 配置
```

## 数据库表

- **projects**: 项目表（id, name, description, industry, stage, team_info, business_model, competitive_advantage, financial_info, target_market, current_status, created_at, updated_at）
- **evaluations**: 评估表（id, project_id, model_used, dimension_scores(JSONB), overall_score, verdict_level, verdict_text, detailed_report, created_at）

## 可用AI模型

| 模型ID | 名称 | 推荐场景 |
|--------|------|---------|
| glm-5-0-260211 | GLM-5 旗舰版 | 推荐，复杂推理 |
| glm-4-7-251222 | GLM-4.7 | 编程/Agent任务 |
| deepseek-r1-250528 | DeepSeek R1 | 推荐，深度推理 |
| deepseek-v3-2-251201 | DeepSeek V3.2 | 日常分析 |
| doubao-seed-2-0-pro-260215 | 豆包 Seed 2.0 Pro | 推荐，全能型 |
| doubao-seed-2-0-lite-260215 | 豆包 Seed 2.0 Lite | 快速评估 |
| kimi-k2-5-260127 | Kimi K2.5 | 多模态/Agent |
| qwen-3-5-plus-260215 | Qwen3.5 Plus | 高效推理 |
| minimax-m2-5-260212 | MiniMax M2.5 | Agent场景 |

## 包管理规范

**仅允许使用 pnpm** 作为包管理器，**严禁使用 npm 或 yarn**。

## 开发规范

### 编码规范

- 默认按 TypeScript `strict` 心智写代码
- 禁止隐式 `any` 和 `as any`
- 所有 Supabase 操作必须检查 `{ data, error }` 并 throw
- 字段名使用 snake_case
- API 路由参数通过 `params: Promise<{ id: string }>` 获取（Next.js 16）

### UI 风格

- 暗黑金色主题，`className="dark"` 在 html 元素上
- 主色：金色 (oklch 0.75 0.15 50)，警告色：暗红
- 使用 `.text-gradient-gold` 和 `.glow-gold` 做视觉强调

### LLM 集成

- 使用 `coze-coding-dev-sdk` 的 `LLMClient`
- 必须使用 `HeaderUtils.extractForwardHeaders(request.headers)` 传递请求头
- 默认使用流式输出（stream），通过 SSE 返回给前端
