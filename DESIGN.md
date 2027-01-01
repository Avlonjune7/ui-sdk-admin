# UI SDK Admin 设计规范

沿用 `satnaing/shadcn-admin` (v2.3.0) 的导航、页面结构与信息密度，视觉采用 Geist 字体、中性色表面、细边框与 UI SDK 交互原语。保留品牌图标原色，后台页面不增加营销区或装饰性渐变。工程约束见 [AGENTS.md](./AGENTS.md)，快速上手见 [README.md](./README.md)。

## 主题与色板 SSOT

- **复制模板后** 从 [theme.css](./src/styles/theme.css) 调整明暗色板、字体、字重、圆角、间距和浮层阴影。下方的派生变量与 SDK、Tailwind 映射由全站共用。
- **语义色与对比度** 使用 `bg-card`、`text-muted-foreground` 等语义类。状态标签保留文字，明暗模式下文字对比度均须达到 4.5:1，见 [主题测试](./src/styles/theme.test.tsx)。
- **首屏主题** [index.html](./index.html) 先加载样式，再在应用挂载前设置明暗模式。[ThemeProvider](./src/context/theme-provider.tsx) 负责运行时切换。两处均从 `--background` 读取浏览器主题色。
- **组件样式** 由 [全局入口](./src/styles/index.css) 按 [UI SDK 官方层序](https://ui-sdk.dev/docs/react/installation) 加载 `@ui-sdk/core/web.css`。在 [theme.css](./src/styles/theme.css) 内将 `--ui-*` 映射到项目色板、字体、圆角和浮层阴影。控件状态与交互沿用 SDK。项目外观由公共组件按用途提供，页面只组合组件和布局。

## 字体与信息密度

- **字体** 在 [theme.css](./src/styles/theme.css) 的 `--font-sans` 统一指定 Geist Sans。可变字体随应用打包，中文回退到系统字体。Geist Mono 仅用于代码与技术标识。
- **排版** 常规页面使用 [PageHeader](./src/components/layout/page-header.tsx)，操作控件直接作为子元素，窄屏自动换行。标题使用 `text-page-title`，字号和字重由主题控制。触屏输入框保留 SDK 的最小字号，复合输入使用 `InputGroup`。
- **间距** 同组控件用 `gap-2`，卡片网格用 `gap-cards`，模块之间用 `gap-section` 或 `space-y-section`。后两档按视口宽度调整，短屏布局使用 `short:`。

## 圆角与表面层次

- **操作和筛选** [Button](./src/components/ui/button.tsx) 的主操作、`secondary` 和 `destructive` 共用 `--radius-action`，默认胶囊形。设为 `var(--radius)` 即可跟随输入框。工具栏筛选用 `Button` 或 `SelectTrigger` 的 `variant="filter"`。普通表单输入、勾选和开关保留高对比度边界。
- **表面和状态** `--radius` 派生控件、卡片、表格和标签的圆角。[Table](./src/components/ui/table.tsx) 自带外框和横向滚动。[Badge](./src/components/ui/badge.tsx) 通过 `variant` 选择 `success`、`warning`、`inactive` 或 `destructive-soft`，计数用 `count`。日历区间仅给两端外侧加圆角。
- **开关** 保留官方轨道、圆点和逻辑方向定位。轨道只覆盖 `h-auto`，让分数缩放下取整后的边框参与高度计算，避免 150% 时圆点上下相差一个物理像素。

## 交互与双向布局约定

- **焦点与危险操作** 焦点框统一为 `2px`，表单控件的同色边框计入宽度，复合输入框由 SDK 决定描边位置。危险操作使用 `Button` 的 `destructive` 变体，明暗模式均为红底白字。错误提示、菜单项和徽标继续按主题配色。
- **导航** 使用标准侧栏，桌面默认折叠为图标栏，移动端使用 `Sheet`。账户操作集中于顶栏头像，主题切换即时生效。站点方向由 `<html dir>` 决定，默认 LTR。
- **弹窗与回焦** 新建、编辑、导入与邀请使用居中的 `Dialog`。确认操作使用 `ConfirmDialog`，加载时锁定关闭，破坏性操作保留 `data-agent-confirm` 人工确认。短视口内弹窗内容可滚动。行数据在 `onOpenChangeComplete` 退场后清理。焦点恢复沿用 SDK 默认行为，必要时通过 `finalFocus` 指定目标。
- **通知与回显脱敏**：全局 [src/components/ui/toast.tsx](./src/components/ui/toast.tsx) 在桌面与移动端均默认置于底部末端（`side="bottom"`、`align="end"`），支持显式传参覆盖；演示表单提交反馈与 API 密钥创建提示不回显密码、确认密码、一次性验证码或完整密钥明文（一次性密钥揭示区域挂载 `data-agent-hidden` 避免被 Agent 读取）。
- **空状态、面包屑与中后台扩展原语**：表格与列表无匹配结果统一使用 [src/components/empty-state.tsx](./src/components/empty-state.tsx)（筛选态下提供一键重置入口，异步加载态使用 `Skeleton` 占位）；层级导航使用 [src/components/ui/breadcrumb.tsx](./src/components/ui/breadcrumb.tsx)；周期/视图分段切换、进度与配额量计、审计时间线、多步向导、悬停预览卡、异步检索、数值步进、拖拽上传与权限树统一使用 `src/components/ui/{segmented-control,progress,meter,timeline,stepper,hover-card,combobox,number-input,file-input,tree,chart}.tsx`。
- **全量 RTL 双向排版**：边距、定位、边框与圆角统一使用逻辑属性（`ms/me`、`ps/pe`、`inset-s/e`、`border-s/e`、`rounded-s/e`、`text-start/end`），侧向浮层优先采用 `side="start|end"`，方向性箭头添加 `rtl:rotate-180`。
