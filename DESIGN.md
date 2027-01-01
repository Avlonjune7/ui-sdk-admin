# UI SDK Admin 设计规范

## 视觉定位

面向日常管理操作，优先让人扫读数据、辨认状态、找到主操作。沿用 `satnaing/shadcn-admin` v2.3.0 的紧凑布局。使用中性色表面和细边框，保留品牌图标原色，避免营销区和装饰性渐变。

## 主题与视觉层级

- 在 [theme.css](./src/styles/theme.css) 统一调整明暗配色、字体、圆角、间距和阴影。页面使用语义类，公共组件共享 SDK 与 Tailwind 映射。
- 正文用 Geist Sans，中文回退到系统字体，代码与技术标识用 Geist Mono。页面标题用 `text-page-title`，辅助说明用 `text-muted-foreground`。
- `--radius` 控制基础圆角。标签比输入框紧凑，卡片和表格外框更圆，阴影用于浮层。主次操作和危险按钮共用 `--radius-action`，默认胶囊形。
- 状态同时用颜色和文字表达。明暗模式下状态文字对比度均须达到 [4.5:1](./src/styles/theme.test.tsx)，表单边界与键盘焦点清晰可见。

## 布局与响应式

- [AppHeader](./src/components/layout/app-header.tsx) 统一搜索、主题、通知与账户操作。桌面侧栏默认折叠为图标栏，移动端用抽屉。
- [Main](./src/components/layout/main.tsx) 控制内容宽度。[PageHeader](./src/components/layout/page-header.tsx) 组合标题、说明和操作，窄屏自动换行。
- 同组控件用 `gap-2`，卡片网格用 `gap-cards`，模块之间用 `gap-section` 或 `space-y-section`。短屏用 `short:` 调整布局，确保操作可达。
- 默认 LTR，边距、定位、边框和圆角使用逻辑方向。RTL 下镜像方向性箭头，侧向浮层按起始端或末端对齐。

## 组件与交互

- 页面组合[公共组件](./src/components/ui/)及其变体。跨页复用的样式归入主题，交互归入公共组件。筛选用 `Button` 或 `SelectTrigger` 的 `filter` 变体，状态用 `Badge` 的语义变体，计数用 `count`。
- [Table](./src/components/ui/table.tsx) 自带外框与横向滚动。加载时用 `Skeleton`，无结果用 [EmptyState](./src/components/empty-state.tsx)，有筛选时提供一键重置。
- 编辑用居中弹窗，短屏内容可滚动，关闭后恢复焦点。危险操作用红底白字的 `destructive` 按钮和 [ConfirmDialog](./src/components/confirm-dialog.tsx) 人工确认，提交中锁定关闭。
- 通知默认位于底部末端。操作反馈不回显密码、验证码或完整密钥。工程约束与验收见 [AGENTS.md](./AGENTS.md)。

## 项目差异与例外

本仓为母版。下游项目沿用以上约定，按业务更新定位和示例，记录母版来源、完整提交 SHA 和验收依据。仅列出实际裁剪、定制或交互例外，说明适用范围与原因。具体参数以主题文件为准。
