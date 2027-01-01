# UI SDK Admin 设计规范

沿用 `satnaing/shadcn-admin` (v2.3.0) 的导航、页面结构与信息密度，视觉采用 Geist 字体、中性色表面、细边框与 UI SDK 默认控件样式。保留品牌图标原色，后台页面不增加营销区或装饰性渐变。工程约束见 [AGENTS.md](./AGENTS.md)，快速上手见 [README.md](./README.md)。

## 主题与色板 SSOT

- **唯一色值与阴影来源**：明暗主题表面色、语义色（`link`、`ring`、`control`、`selection`）、状态色（`success`、`warning`、`destructive` 及其 `-soft` / `-strong` 变体，另有 `inactive` 背景搭配 `muted-foreground` 文字）与浮层阴影（`--shadow-floating`）统一定义在 [src/styles/theme.css](./src/styles/theme.css)，文档不重复抄录具体色号。
- **语义化引用与对比度护栏**：组件一律通过 `bg-card`、`bg-background`、`text-muted-foreground`、`bg-success-soft text-success-strong` 等语义类消费主题变量，禁止散写裸色值。状态标签保留文字说明，明暗模式渲染后文字与底色对比度须 `>= 4.5:1`（由 [src/styles/theme.test.tsx](./src/styles/theme.test.tsx) 实测守护）。
- **首屏主题** 由 [index.html](./index.html) 在绘制前同步明暗模式与 `<meta name="theme-color">`。[ThemeProvider](./src/context/theme-provider.tsx) 负责运行时切换和跟随系统。
- **组件样式** 由 [全局入口](./src/styles/index.css) 按 [UI SDK 官方层序](https://ui-sdk.dev/docs/react/installation) 加载 `@ui-sdk/core/web.css`。在 [theme.css](./src/styles/theme.css) 内将 `--ui-*` 映射到项目色板、字体、圆角和浮层阴影。普通控件沿用 SDK 的字号、间距、状态和图标，局部覆盖限于布局、业务语义和实测缺口。

## 字体与信息密度

- **字体** 在 [theme.css](./src/styles/theme.css) 的 `--font-sans` 统一指定 Geist Sans。可变字体随应用打包，中文回退到系统字体。Geist Mono 仅用于代码与技术标识。
- **排版** 页标题使用 `24px / 600`，正文与表格使用 `14px / 400`，辅助说明与状态徽标常用 `12px`。触屏上的输入框由 SDK 提供至少 `1rem` 字号，带图标或按钮的输入框使用 `InputGroup` 共享边框和焦点反馈。

## 圆角与表面层次

- **圆角** 由 `--radius` 提供基准。日历区间只给两端的外侧加圆角，日期中间连续铺色。卡片和表格外框使用 `rounded-xl`，顶栏头像与状态徽标使用 `rounded-full`。
- **表面** 常规卡片用细边框区分页面底色。菜单、弹窗和 Toast 使用浮层阴影。按钮、快捷键和分段选项的细描边使用 `--border`。输入框、复选框、单选框和开关保留对比度更高的 `--control`。
- **开关** 保留官方轨道、圆点和逻辑方向定位。轨道只覆盖 `h-auto`，让分数缩放下取整后的边框参与高度计算，避免 150% 时圆点上下相差一个物理像素。

## 交互与双向布局约定

- **焦点与危险操作** 焦点框统一为 `2px`，表单控件的同色边框计入宽度，复合输入框由 SDK 决定描边位置。危险操作使用 `Button` 的 `destructive` 变体，明暗模式均为红底白字。错误提示、菜单项和徽标继续按主题配色。
- **导航** 使用标准侧栏，桌面默认折叠为图标栏，移动端使用 `Sheet`。账户操作集中于顶栏头像，主题切换即时生效。站点方向由 `<html dir>` 决定，默认 LTR。
- **弹窗与回焦** 新建、编辑、导入与邀请使用居中的 `Dialog`。确认操作使用 `ConfirmDialog`，加载时锁定关闭，破坏性操作保留 `data-agent-confirm` 人工确认。短视口内弹窗内容可滚动。行数据在 `onOpenChangeComplete` 退场后清理。焦点恢复沿用 SDK 默认行为，必要时通过 `finalFocus` 指定目标。
- **通知与回显脱敏**：全局 [src/components/ui/toast.tsx](./src/components/ui/toast.tsx) 在桌面与移动端均默认置于底部末端（`side="bottom"`、`align="end"`），支持显式传参覆盖；演示表单提交反馈与 API 密钥创建提示不回显密码、确认密码、一次性验证码或完整密钥明文（一次性密钥揭示区域挂载 `data-agent-hidden` 避免被 Agent 读取）。
- **空状态、面包屑与中后台扩展原语**：表格与列表无匹配结果统一使用 [src/components/empty-state.tsx](./src/components/empty-state.tsx)（筛选态下提供一键重置入口，异步加载态使用 `Skeleton` 占位）；层级导航使用 [src/components/ui/breadcrumb.tsx](./src/components/ui/breadcrumb.tsx)；周期/视图分段切换、进度与配额量计、审计时间线、多步向导、悬停预览卡、异步检索、数值步进、拖拽上传与权限树统一使用 `src/components/ui/{segmented-control,progress,meter,timeline,stepper,hover-card,combobox,number-input,file-input,tree,chart}.tsx`。
- **全量 RTL 双向排版**：边距、定位、边框与圆角统一使用逻辑属性（`ms/me`、`ps/pe`、`inset-s/e`、`border-s/e`、`rounded-s/e`、`text-start/end`），侧向浮层优先采用 `side="start|end"`，方向性箭头添加 `rtl:rotate-180`。
