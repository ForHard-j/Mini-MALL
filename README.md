# Mini Mall 迷你商城

一个全栈微型电商项目：商品浏览、搜索与分类筛选、用户注册登录、Cookie 购物车、下单与模拟支付、管理后台的商品/订单/分类管理。

## 技术栈

- Next.js 16（App Router）+ TypeScript
- Tailwind CSS + shadcn/ui
- Prisma 7 + SQLite
- Auth.js v5（Credentials + JWT）
- Zod + React Hook Form
- Vitest
- pnpm

## 快速开始

```bash
pnpm install
cp .env.example .env
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

访问 `http://localhost:3000`。

## 演示账号

- 管理员：`admin@minimall.dev` / `admin123456`
- 普通用户：`demo@minimall.dev` / `demo123456`

## 常用命令

```bash
pnpm dev          # 启动开发服务器
pnpm build        # 生成 Prisma Client 并构建
pnpm lint         # ESLint
pnpm typecheck    # TypeScript 检查
pnpm test         # Vitest 单元测试
pnpm test:e2e     # 需要开发服务器运行时，跑登录→加购→下单→支付冒烟
pnpm db:reset     # 重置数据库并应用迁移
pnpm db:seed      # 重新填充演示数据
pnpm db:studio    # 打开 Prisma Studio
```

开发与构建使用 webpack 模式，避免受限环境下 Turbopack 的本地端口占用问题。

## 目录结构

```text
src/
  app/               # 路由：商城、认证、管理后台
  features/          # 业务模块：catalog、cart、orders、admin 等
  components/        # 跨业务复用组件
  lib/               # db、auth、permissions、format 等基础能力
  generated/prisma/  # 生成的 Prisma Client（不提交）
prisma/
  schema.prisma
  seed.ts
```

## 业务约定

- 购物车存放在签名 Cookie 中，游客与登录用户共用；下单时把商品快照写入订单。
- 订单状态机：`PENDING → PAID → SHIPPED → COMPLETED`，`PENDING/PAID` 可取消，取消后回补库存。
- 下单即扣减库存；取消待支付或已支付订单时回补库存。
- 后台权限由 `src/proxy.ts` 和 `src/lib/permissions.ts` 双重校验。
- 支付为模拟流程，不接入真实支付平台。
