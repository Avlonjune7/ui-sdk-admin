# UI SDK Admin

[在线预览](https://ui-sdk-admin.wjjvbn.workers.dev/)

基于 [satnaing/shadcn-admin v2.3.0](https://github.com/satnaing/shadcn-admin) 的 React 管理后台模板。沿用原版的导航、紧凑布局、业务示例和双向排版，使用 **UI SDK** 交互原语与 Vercel Geist 风格的明暗主题。

模板包含确定性多周期 Dashboard（双序列趋势、渠道占比、SLA 配额报表与 CSV 导出）、Tasks（支持 `Table ⇄ Kanban` URL 同步双视图与 `/tasks/$taskId` 主从详情页）、Users、Apps、Chats、顶栏通知中心、设置（含 `Billing & Usage` 与 `API Keys` 权限树管理）、错误页和认证示例。两套登录页分别位于 `/sign-in` 和 `/sign-in-2`。

这是供下游项目复制的前端骨架。Dashboard 按日期跨度切换四组固定快照，CSV 导出当前快照。任务与聊天使用内存数据，批量操作、用户管理、认证、计费、API 密钥和第三方集成包含模拟提交或占位交互。请使用测试数据，真实业务需接入后端并由服务端执行鉴权和授权。

## 本地运行

本项目在 Node.js >= 24（本机 Node.js 26、CI Node.js 24 LTS）和 pnpm 11.25.0 下验证。包管理器版本见 [package.json](./package.json)。

```bash
pnpm install
pnpm dev
```

在终端显示的本地地址打开应用。顶栏可以切换明暗主题、跟随系统，或打开外观抽屉调整侧栏、布局和文字方向。

在 **Settings → Appearance** 选择 Geist Sans、Manrope 或 System，点击 **Update preferences** 保存。默认使用 Geist Sans，原有的 `inter` 偏好自动回退到它。可变字体随应用打包，由浏览器按需加载。中文使用系统回退字体，代码块使用 Geist Mono。

## 验证和构建

首次运行浏览器测试时先安装 Playwright Chromium。

```bash
pnpm test:browser:install
pnpm check
```

`pnpm check` 全核并发运行 Prettier 格式校验、TypeScript、ESLint、Knip、Vitest 的 Chromium 测试和 Vite 生产构建。全部通过时命令退出码为 `0`，构建产物位于 `dist/`。需要逐项排查时，用 `pnpm check:serial` 按同一清单串行执行，遇到失败即停止。单独运行浏览器测试用 `pnpm test`，查看[配置范围](./vite.config.ts)内的测试覆盖率用 `pnpm test:coverage`，单独构建用 `pnpm build`。

## 技术栈与定制

- React 19、Vite 8、TypeScript 6 和 Tailwind CSS v4 构成前端基线。
- `@ui-sdk/core` 与 `@ui-sdk/react` 提供交互原语、原生 Top Layer 弹层和 Agent 接口。浏览器测试开启 UI SDK 严格校验，并通过 `createAgent` 验证控件名称和操作。
- 路由、表格和状态使用 TanStack Router、Table、Query 与 Zustand，HTTP 请求层采用零依赖原生 `fetch` 封装（[api-client.ts](./src/lib/api-client.ts)）。仅与 `VITE_API_BASE_URL` 同源的请求自动携带会话 Token，未配置时使用页面源。表单使用 React Hook Form 与 Zod，图表与图标使用 Recharts 和 Lucide。
- 本地联调与生产鉴权开关见 [.env.example](./.env.example)：开发服默认将 `/api` 代理至 `VITE_API_PROXY_TARGET`（默认 `http://127.0.0.1:8080`）；设置 `VITE_AUTH_REQUIRED=true` 可开启 `/_authenticated` 路由登录守卫。API Keys 仅在守卫关闭且无会话时提供匿名管理演示，登录后管理操作要求管理员角色。
- 换色从 [主题变量](./src/styles/theme.css) 开始。字体、圆角、状态色和 RTL 约定见 [DESIGN.md](./DESIGN.md)，源码入口与开发约束见 [AGENTS.md](./AGENTS.md)。

## 致谢与许可

原版界面设计与业务示例源自 [@satnaing/shadcn-admin](https://github.com/satnaing/shadcn-admin)，遵循 [MIT License](./LICENSE)。
