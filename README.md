# UI SDK Admin

[在线预览](https://ui-sdk-admin.wjjvbn.workers.dev/)

基于 [satnaing/shadcn-admin v2.3.0](https://github.com/satnaing/shadcn-admin) 的 React 管理后台模板。沿用原版的导航、紧凑布局、业务示例和双向排版，使用 **UI SDK** 交互原语、官方控件样式和 Geist 字体。

模板包含确定性多周期 Dashboard（双序列趋势、渠道占比、SLA 配额报表与 CSV 导出）、Tasks（支持 `Table ⇄ Kanban` URL 同步双视图与 `/tasks/$taskId` 主从详情页）、Users、Apps、Chats、顶栏通知中心、设置（含 `Billing & Usage` 与 `API Keys` 权限树管理）、错误页和认证示例。两套登录页分别位于 `/sign-in` 和 `/sign-in-2`。

这是供下游项目复制的前端骨架。Dashboard 按日期跨度切换四组固定快照，CSV 导出当前快照。任务与聊天使用内存数据，批量操作、用户管理、认证、计费、API 密钥和第三方集成包含模拟提交或占位交互。请使用测试数据，真实业务需接入后端并由服务端执行鉴权和授权。

## 本地运行

本项目在 Node.js >= 24（本机 Node.js 26、CI Node.js 24 LTS）和 pnpm 11.25.0 下验证。包管理器版本见 [package.json](./package.json)。

```bash
pnpm install
pnpm dev
```

在终端显示的地址打开应用。界面使用 Geist Sans，中文回退到系统字体，代码使用 Geist Mono。主题默认跟随系统，顶栏和命令面板可即时切换浅色、深色或跟随系统。账户菜单统一放在顶栏头像下。

桌面侧栏初次显示为图标栏，点击展开按钮或按 `Ctrl+B` / `⌘B` 切换，并记住展开状态。移动端使用抽屉导航。默认从左到右，下游需要 RTL 时将 [index.html](./index.html) 的 `<html dir="ltr">` 改为 `dir="rtl"`。

## 验证和构建

首次运行浏览器测试时先安装 Playwright Chromium。

```bash
pnpm test:browser:install
pnpm check
```

`pnpm check` 全核并发运行 Prettier 格式校验、TypeScript、ESLint、组件来源检查、Knip、Vitest 的 Chromium 测试和 Vite 生产构建。全部通过时命令退出码为 `0`，构建产物位于 `dist/`。需要逐项排查时，用 `pnpm check:serial` 按同一清单串行执行，遇到失败即停止。单独运行浏览器测试用 `pnpm test`，查看[配置范围](./vite.config.ts)内的测试覆盖率用 `pnpm test:coverage`，单独构建用 `pnpm build`。

## 技术栈与定制

- React 19、Vite 8、TypeScript 6 和 Tailwind CSS v4 构成前端基线。
- `@ui-sdk/core` 与 `@ui-sdk/react` 提供交互原语、原生 Top Layer 弹层和 Agent 接口。浏览器测试开启 UI SDK 严格校验，并通过 `createAgent` 验证控件名称和操作。
- 路由、表格和状态使用 TanStack Router、Table、Query 与 Zustand，HTTP 请求层采用零依赖原生 `fetch` 封装（[api-client.ts](./src/lib/api-client.ts)）。仅与 `VITE_API_BASE_URL` 同源的请求自动携带会话 Token，未配置时使用页面源。表单使用 React Hook Form 与 Zod，图表与图标使用 Recharts 和 Lucide。
- 本地联调与生产鉴权开关见 [.env.example](./.env.example)：开发服默认将 `/api` 代理至 `VITE_API_PROXY_TARGET`（默认 `http://127.0.0.1:8080`）；设置 `VITE_AUTH_REQUIRED=true` 可开启 `/_authenticated` 路由登录守卫。API Keys 仅在守卫关闭且无会话时提供匿名管理演示，登录后管理操作要求管理员角色。
- 复制模板后，集中修改 [theme.css](./src/styles/theme.css) 的明暗色板、`--radius`、`--radius-action`、标题与间距变量。公共组件用法和 RTL 约定见 [DESIGN.md](./DESIGN.md)，源码入口与开发约束见 [AGENTS.md](./AGENTS.md)。

## 新增基础组件

仅在项目缺少组件时使用。需安装 [shadcn CLI](https://ui.shadcn.com/docs/cli)（实测 4.24.1），以 Slider 为例。

```bash
shadcn add slider --dry-run
pnpm ui:add slider
shadcn add slider --diff
```

[引入脚本](./scripts/ui-add.mjs)用母版配置在临时目录执行官方 `shadcn add`，只复制缺少的 UI 层 TSX，复用项目 `cn` 并格式化。核对预览中的额外依赖、样式和 hooks，按需接入。用主题、变体或参数完成微调，接入业务后运行 `pnpm check`。

[来源清单](./scripts/ui-sources.json)随代码提交。旧版定制保留在 `inherited`，新增官方组件自动写入 `shadcn`，包括条目名、生成时的源码 SHA-256 和结构。确需[例外](./AGENTS.md#组件来源)时，在 `exceptions` 以文件名记录 `reason` 和 `structure`（SDK 子路径和 JSX 标签去重排序，空格分隔）。删除组件时同步删除对应记录。

验收离线检查文件登记和结构，ESLint 拦截业务层原生控件、模拟交互和直接引入控件原语。源码摘要供追溯，微调范围和例外理由仍需评审。

## 已复制旧版的项目如何迁移

- 删除 `ConfigDrawer`、`NavUser` 和 `/settings/appearance` 的引用，旧书签会进入 404 页。移除字体、布局和方向 Provider。旧 `font`、`layout_variant`、`layout_collapsible`、`dir` Cookie 已停用，保留 `vite-ui-theme` 和 `sidebar_state`。
- 一起迁移 [全局样式入口](./src/styles/index.css)、[主题变量](./src/styles/theme.css) 和 [基础组件](./src/components/ui)。保留 `layer.css`、Tailwind、`web.css` 的顺序，避免重复加载官方样式或改写 SDK 的 `data-slot`。原 `buttonVariants` 调用改用 `<Button variant="outline" />`，组合触发器可传 `render={<Button />}`。删除 `Calendar` 的 `buttonVariant`。将 `Progress` 和 `Meter` 的标签、数值、轨道作为同级子元素放入 SDK 网格。
- `DialogContent`、`SheetContent`、`AlertDialogContent` 移除 `onCloseAutoFocus`。默认交给 SDK 恢复焦点，指定目标用 `finalFocus={() => target.current}`，要保留当前焦点用 `finalFocus="none"`。
- `SelectDropdown` 用 `value={field.value}` 和 `onValueChange={field.onChange}` 受控，删除 `defaultValue`。原 `SelectFieldLabel` 改为 `SelectLabel`，选项组标题用 `SelectGroupLabel`。
- 导航项使用 `link: { to: '/tasks/$taskId', params: { taskId } }` 等类型化目标。设置页入口在 [settings-links.ts](./src/components/layout/data/settings-links.ts) 维护。裁剪页面后先运行 `pnpm exec vite build` 重生成路由树，再用 `pnpm check` 排查遗留链接。
- `useTableUrlState` 从第 1 页开始，使用单列排序，移除 `defaultPage` 和 `defaultSort`。列筛选明确填写 `type: 'array'` 或 `type: 'string'`。批删使用 `DataTableMultiDeleteDialog` 并传入 `entityName`。
- 任务编辑组件改名为 `TasksMutateDialog`。弹窗状态改用 `useState<DialogType | null>(null)`，关闭时显式传 `null`。CSV 下载函数从 `@/lib/download-csv` 导入。
- 登录时调用 `auth.setSession(user, token)` 一次更新身份。会话变化会清空 Query 缓存并中断继承该会话的请求。Query 或 Mutation 收到当前会话的 401 时会回到登录页。显式指定凭证的请求由调用方处理。

## 致谢与许可

原版界面设计与业务示例源自 [@satnaing/shadcn-admin](https://github.com/satnaing/shadcn-admin)，遵循 [MIT License](./LICENSE)。
