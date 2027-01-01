# UI SDK Admin 设计规范

沿用 `satnaing/shadcn-admin` (v2.3.0) 的导航、页面结构与信息密度，视觉采用 Geist 字体、中性色表面、1px 细边框与标准线性圆角阶梯。保留品牌图标原色，后台页面不增加营销区或装饰性渐变。工程约束见 [AGENTS.md](./AGENTS.md)，快速上手见 [README.md](./README.md)。

## 主题与色板 SSOT

- **唯一色值与阴影来源**：明暗主题表面色、语义色（`link`、`ring`、`control`、`selection`）、状态色（`success`、`warning`、`destructive` 及其 `-soft` / `-strong` 变体，另有 `inactive` 背景搭配 `muted-foreground` 文字）与浮层阴影（`--shadow-floating`）统一定义在 [src/styles/theme.css](./src/styles/theme.css)，文档不重复抄录具体色号。
- **语义化引用与对比度护栏**：组件一律通过 `bg-card`、`bg-background`、`text-muted-foreground`、`bg-success-soft text-success-strong` 等语义类消费主题变量，禁止散写裸色值。状态标签保留文字说明，明暗模式渲染后文字与底色对比度须 `>= 4.5:1`（由 [src/styles/theme.test.tsx](./src/styles/theme.test.tsx) 实测守护）。
- **首屏主题** 由 [index.html](./index.html) 在绘制前同步明暗模式与 `<meta name="theme-color">`。[ThemeProvider](./src/context/theme-provider.tsx) 负责运行时切换和跟随系统。
- **全局层序与状态变体**：[src/styles/index.css](./src/styles/index.css) 首行保持 `@import '@ui-sdk/core/layer.css';`，统一维护 UI SDK `data-*` 状态变体、文字选区、禁用态默认光标保护、移动端输入框 `16px` 防缩放保护及折叠高度过渡。

## 字体与信息密度

- **字体** 在 [theme.css](./src/styles/theme.css) 的 `--font-sans` 统一指定 Geist Sans。可变字体随应用打包，中文回退到系统字体。Geist Mono 仅用于代码与技术标识。
- **排版与行高密度**：页标题 `24px / 600` 并略收字距；正文与表格 `14px / 400`；按钮与标签 `14px / 500`；辅助说明与状态徽标 `12px`。常规操作控件高 `36px`（`h-9`），紧凑筛选与分页高 `32px`（`h-8`），默认每页 10 行表格常规行高约 `49px`。

## 圆角与表面层次

全站圆角由 [src/styles/theme.css](./src/styles/theme.css) 单一基准 `--radius: 0.5rem`（`8px`）标准派生，不设页面级胶囊 Tabs 特例：

| 层级             | 类名与尺寸              | 适用元素                                                                                                     |
| ---------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------ |
| 内嵌细项         | `rounded-sm`（`4px`）   | 下拉菜单项、选择器选项                                                                                       |
| 基础交互控件     | `rounded-md`（`6px`）   | 按钮（含常规 `size="icon*"`）、输入框、筛选、分页、OTP 组两端、日历日期格                                    |
| 紧凑浮层与分段器 | `rounded-lg`（`8px`）   | `DropdownMenu`、`SelectContent`、`Popover`、`TabsList`、`SegmentedControl`、`ChartTooltip`、`Toast`、`Alert` |
| 内容卡片容器     | `rounded-xl`（`12px`）  | `Card`、数据表格外框、Apps 集成卡、通知设置行卡片                                                            |
| 独立大面板       | `rounded-2xl`（`16px`） | `Dialog`、`AlertDialog`、`Sheet`（贴边单侧圆角）、`SidebarInset`、悬浮批量操作栏                             |
| 胶囊与独立圆钮   | `rounded-full`          | 状态 `Badge`、顶栏独立图标（主题切换、通知、用户头像）与弹窗关闭钮                                           |

- **边框与阴影**：普通卡片、输入框、按钮与表格容器默认无阴影，依靠 `1px` 细边框区分 `bg-card` 卡片与 `bg-background` 页面及表头画布；仅浮层、菜单、弹窗与 Toast 使用 `shadow-floating`，模态遮罩保持 `bg-black/50`。
- **禁用与连选反馈**：禁用控件（含保留键盘方向键聚焦发现的 `TabsTrigger`）统一呈现 `50%` 不透明度与默认非手型光标；日历连续选区首尾保持 `6px` 圆角、中间无圆角（由 [src/styles/theme.test.tsx](./src/styles/theme.test.tsx) 覆盖 LTR/RTL 验证）。

## 交互与双向布局约定

- **导航** 使用标准侧栏，桌面默认折叠为图标栏，移动端使用 `Sheet`。账户操作集中于顶栏头像，主题切换即时生效。站点方向由 `<html dir>` 决定，默认 LTR。
- **弹窗与回焦** 新建、编辑、导入与邀请使用居中的 `Dialog`。确认操作使用 `ConfirmDialog`，加载时锁定关闭，破坏性操作保留 `data-agent-confirm` 人工确认。短视口内弹窗内容可滚动。行数据在 `onOpenChangeComplete` 退场后清理。焦点恢复沿用 SDK 默认行为，必要时通过 `finalFocus` 指定目标。
- **通知与回显脱敏**：全局 [src/components/ui/toast.tsx](./src/components/ui/toast.tsx) 在桌面与移动端均默认置于底部末端（`side="bottom"`、`align="end"`），支持显式传参覆盖；演示表单提交反馈与 API 密钥创建提示不回显密码、确认密码、一次性验证码或完整密钥明文（一次性密钥揭示区域挂载 `data-agent-hidden` 避免被 Agent 读取）。
- **空状态、面包屑与中后台扩展原语**：表格与列表无匹配结果统一使用 [src/components/empty-state.tsx](./src/components/empty-state.tsx)（筛选态下提供一键重置入口，异步加载态使用 `Skeleton` 占位）；层级导航使用 [src/components/ui/breadcrumb.tsx](./src/components/ui/breadcrumb.tsx)；周期/视图分段切换、进度与配额量计、审计时间线、多步向导、悬停预览卡、异步检索、数值步进、拖拽上传与权限树统一使用 `src/components/ui/{segmented-control,progress,meter,timeline,stepper,hover-card,combobox,number-input,file-input,tree,chart}.tsx`。
- **全量 RTL 双向排版**：边距、定位、边框与圆角统一使用逻辑属性（`ms/me`、`ps/pe`、`inset-s/e`、`border-s/e`、`rounded-s/e`、`text-start/end`），侧向浮层优先采用 `side="start|end"`，方向性箭头添加 `rtl:rotate-180`。
