# AGENTS.md

面向后续开发与维护会话的工程入口与不变量说明。视觉与主题约定见 [DESIGN.md](./DESIGN.md)，使用说明见 [README.md](./README.md)。

## 项目定位与评审边界

本仓库是供下游项目复制的 **React 管理后台前端黄金骨架**。交付目标是可复用的工程基线、统一的 UI SDK 交互和可信的示例写法。

- **先判断影响**。删掉演示业务后，缺陷是否仍存在？下游照着示例实现，是否会复制具体错误？任一成立，或违反明确的需求与文档契约，才列为缺陷。给出触发条件、可观察结果和证据，按实际影响定级。
- **重点检查**公共组件与 Hooks、主题与响应式布局、RTL、键盘和焦点、弹窗生命周期、表单重置、稳定行 ID 与 URL 状态、请求凭证与回跳、路由及角色展示、构建和回归测试。沿真实数据流验证结果，涉及交互时优先使用 Chromium，避免仅凭 Toast 或 mock 调用判定功能生效。
- **允许演示简化**。`src/features/` 可以使用固定快照、内存状态、模拟提交和占位动作。未明确委托时，不把缺少后端、跨刷新持久化、真实计费与密钥生命周期、完整 CRUD 或第三方集成列为缺陷或补建任务。演示中的凭证误发、错选行、草稿串用、无障碍或人工确认门禁失效仍须处理。

## 关键源码入口

- [src/main.tsx](./src/main.tsx) 挂载应用和路由。[src/lib/session-query.ts](./src/lib/session-query.ts) 处理会话到期、缓存隔离和当前会话的 Query / Mutation 401。
- **原生 `fetch` 请求客户端与错误归一化**：[src/lib/api-client.ts](./src/lib/api-client.ts)、[src/lib/handle-server-error.ts](./src/lib/handle-server-error.ts)（仅 API 同源请求自动继承会话 Bearer Token，`token: null` 移除 Authorization，透传 `AbortSignal`，兼容 RFC 7807 与 Go JSON 错误体）
- **认证状态、安全回跳、路由守卫与最小 RBAC**：[src/stores/auth-store.ts](./src/stores/auth-store.ts)（Cookie 会话与角色持久化及损坏自愈）、[src/lib/redirect.ts](./src/lib/redirect.ts)（站内单斜杠/同源回跳白名单及 Query/Hash 结构化解析）、[src/routes/\_authenticated/route.tsx](./src/routes/_authenticated/route.tsx)（`VITE_AUTH_REQUIRED=true` 启用未登录重定向）、[src/components/can.tsx](./src/components/can.tsx)（`<Can roles={...}>`、侧栏与 `⌘K` 命令面板共用角色判断，受限项需要 Token 和匹配的用户角色）
- **根路由与全局 `<Toaster />`**：[src/routes/\_\_root.tsx](./src/routes/__root.tsx)
- **全局样式与 `@layer ui-sdk` 置顶声明**：[src/styles/index.css](./src/styles/index.css)
- **主题色板 SSOT**：[src/styles/theme.css](./src/styles/theme.css)
- **UI SDK 基础组件层**：`src/components/ui/*` 与 [src/components/password-input.tsx](./src/components/password-input.tsx)（交互原语从 `@ui-sdk/react/*` 子路径导入，含 `Label`、`PasswordInput`、`Combobox`、`NumberInput`、`FileInput`、`Tree`、`Breadcrumb`、`SegmentedControl`、`Progress`、`Meter`、`Timeline`、`Stepper`、`HoverCard`、`Toolbar`、`useShortcut` 等原语及基于 Recharts 的 [src/components/ui/chart.tsx](./src/components/ui/chart.tsx) 语义容器）
- 主题与搜索使用 `src/context/{theme,search}-provider.tsx`。字体由主题 CSS 指定，方向由 `<html dir>` 指定。
- **核心共享业务组件**：
  - 顶栏：[src/components/layout/header.tsx](./src/components/layout/header.tsx) 负责布局，[src/components/layout/app-header.tsx](./src/components/layout/app-header.tsx) 组合可选导航、搜索、主题、[通知中心](./src/components/notification-bell.tsx) 和账户操作。
  - 导航目标由 [types.ts](./src/components/layout/types.ts) 约束。侧栏、设置页和头像菜单共用 [settings-links.ts](./src/components/layout/data/settings-links.ts)。新增动态链接同时传入路由模板和 `params`。
  - 弹窗关闭回焦使用 UI SDK 原生 `finalFocus`。旧接口迁移见 [README.md](./README.md)。
  - 全局命令面板：[src/components/command-menu.tsx](./src/components/command-menu.tsx)
  - 日期与日期范围选择器（`Date` ↔ ISO `"YYYY-MM-DD"` 桥接，按业务场域传 `min` / `max` 及快捷预设区间）：[src/components/date-picker.tsx](./src/components/date-picker.tsx)、[src/components/date-range-picker.tsx](./src/components/date-range-picker.tsx)
  - 破坏性操作确认框（`AlertDialog` + `data-agent-confirm` 人工确认门禁）：[src/components/confirm-dialog.tsx](./src/components/confirm-dialog.tsx)
  - 表单下拉封装（自适应 `<FormField>` 内外上下文）：[src/components/select-dropdown.tsx](./src/components/select-dropdown.tsx)
  - 数据表格套件与 URL 状态同步：`src/components/data-table/*`（悬浮批量操作栏基于 `@ui-sdk/react/toolbar` 单 Tab 停靠构建）、[src/hooks/use-table-url-state.ts](./src/hooks/use-table-url-state.ts)（分页、筛选、排序同步，Tasks 列表与详情共用 [查询参数定义](./src/features/tasks/task-search.ts)）、[src/components/empty-state.tsx](./src/components/empty-state.tsx)（空状态与一键重置筛选）
- **业务页面模块**：`src/features/{dashboard,tasks,users,apps,chats,settings,auth,errors}/*`（含确定性周期联动 Dashboard 与 CSV 导出、`Tasks` 的 `Table ⇄ Kanban` URL 同步双视图与 `/tasks/$taskId` 主从详情页、`Settings` 下的 `Billing & Usage` 与 `API Keys` 权限密钥管理）
- **浏览器测试严格模式初始化**：[src/test-utils/setup.ts](./src/test-utils/setup.ts)

## 组件来源

- **必须复用**。先查 `src/components/ui/`、共享业务组件及其变体。业务层组合它们，禁止手写同类控件、仿制样式或直接封装同类 SDK 原语。
- **缺少时先引入官方源码**。按下文查 SDK 文档，再按[新增基础组件](./README.md#新增基础组件)用 `pnpm ui:add <name>` 引入匹配当前底座的 shadcn/ui 组件。只做必要调整，不覆盖既有定制。
- **例外**。只有核实官方组件和组合都不能满足时才在公共层补缺。按文件记录查过的组件、缺口与适用范围。查询失败或配色不同都不算缺失。禁止把新文件列入历史基线或手填官方记录。

## UI SDK 核心不变量（严禁破坏）

1. **禁止回退旧原语包**：严禁引入 `radix-ui`、`@radix-ui/*`、`cmdk`、`input-otp`、`react-day-picker`、`sonner`。新增或查阅组件 API 时，**必须先读** `node_modules/@ui-sdk/react/docs/llms.txt` 与对应的 `node_modules/@ui-sdk/react/docs/components/<name>.md`。
2. **子路径导入**：所有 UI SDK 组件必须从独立子路径导入（如 `@ui-sdk/react/dialog`、`@ui-sdk/react/select`），严禁从包根或 `@ui-sdk/core/internal/*` 导入。
3. **样式层序** 保持 [src/styles/index.css](./src/styles/index.css) 前三行依次为 `@import '@ui-sdk/core/layer.css';`、`@import 'tailwindcss';`、`@import '@ui-sdk/core/web.css' layer(components);`，让工具类可以覆盖 SDK 默认样式。保留原语的 `data-slot`，主题统一在 [theme.css](./src/styles/theme.css) 映射 `--ui-*`。浏览器测试通过 [setup.ts](./src/test-utils/setup.ts) 加载同一份样式。
4. **`render` 替代 `asChild`**：自定义触发器或元素替换统一使用 `render={<Button />}`（无 `asChild`、无 `nativeButton` prop）；非原语封装组件使用 `@ui-sdk/react/primitive` 的 `renderElement` 与 `mergeProps`（参见 [src/components/ui/form.tsx](./src/components/ui/form.tsx) 与 [src/components/ui/sidebar.tsx](./src/components/ui/sidebar.tsx)）。
5. **无 Provider 与原地 Top Layer 渲染**：
   - 不使用 `TooltipProvider` 或 `DirectionProvider` 原语包裹（方向直接同步于 `<html dir="ltr|rtl">`）。
   - 弹窗、菜单、Popover、Select、Tooltip 均在 DOM 原地渲染并通过原生 `[popover]` / `<dialog>` 进入 Top Layer，父容器切勿编写会误伤 `[popover]` 的宽泛子选择器（如未排除 `[popover]` 的 `*:w-full` 或 `querySelectorAll('button')`）。
6. **状态属性与无障碍命名**：
   - 使用 `data-open`、`data-closed`、`data-checked`、`data-unchecked`、`data-disabled`、`data-pending`、`data-active`、`data-highlighted`、`data-[selected]`、`data-[indeterminate]`（[src/styles/index.css](./src/styles/index.css) 仅匹配 UI SDK 状态属性并保留 `:not([data-*='false'])` 排除，不使用 Radix 遗留 `data-[state=open|closed|checked|active]`；仅 `Sidebar` 布局保留 `data-state="expanded|collapsed"`、TanStack Table 选中行保留 `data-state="selected"`）。
   - base 层按钮手型光标统一排除 `:disabled`、`[aria-disabled='true']` 与有效 `[data-disabled]`，确保禁用控件保持普通光标。
   - 所有交互控件必须有明确可访问名称（`FormLabel` / `DialogTitle` / `aria-label`）；测试环境默认开启 `globalThis.__UI_SDK_STRICT__ = true`，任何可访问性或组合违规均直接阻断测试。

## 启动、构建与单一总验收命令

- 开发服：`pnpm dev`
- 生产构建：`pnpm build`
- 仅跑真实浏览器测试：`pnpm test`
- **单一总验收入口（提交/交付前必跑）**：

```bash
pnpm check
```

`pnpm check` 全核并发执行 `prettier --check .`、`tsc -b`、`eslint .`、`pnpm check:ui`、`knip`、`vitest run --browser.headless` 与 `vite build`（[scripts/check.mjs](./scripts/check.mjs)），必须全部退出码为 `0`。
