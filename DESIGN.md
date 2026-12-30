# UI SDK Admin 设计规范

沿用 shadcn-admin v2.3.0 的导航、页面结构与信息密度。视觉采用 Geist 字体、中性色表面、细边框和分层圆角。保留品牌图标原色，后台页面不增加营销区或装饰性渐变。工程约束见 [AGENTS.md](./AGENTS.md)。

## 主题入口

[theme.css](./src/styles/theme.css) 统一定义明暗色值、表面、圆角与浮层阴影。换色优先修改这里，组件通过 `bg-card`、`text-muted-foreground` 等语义类引用。外观预览用 `data-theme-preview` 在当前主题下显示另一套色板。[ThemeProvider](./src/context/theme-provider.tsx) 将生效主题的 `--background` 同步到浏览器主题色，首屏默认值同步维护在 [index.html](./index.html)。

[index.css](./src/styles/index.css) 的第一行保留 `@import '@ui-sdk/core/layer.css';`，随后加载 Tailwind、动画、本地字体与主题。全局状态变体、文字选区、移动端输入字号和折叠过渡也在这里维护。

| 用途                                        | 浅色                  | 深色                  |
| ------------------------------------------- | --------------------- | --------------------- |
| 页面、表头 `background`                     | `#FAFAFA`             | `#0A0A0A`             |
| 卡片、输入、侧栏、浮层 `card` / `popover`   | `#FFFFFF`             | `#171717`             |
| 正文、标题、主按钮 `foreground` / `primary` | `#171717`             | `#EDEDED`             |
| 主按钮文字 `primary-foreground`             | `#FFFFFF`             | `#0A0A0A`             |
| 说明、图表轴字 `muted-foreground`           | `#4D4D4D`             | `#A1A1A1`             |
| 边线 / 弱背景 `border` / `muted`            | `#EBEBEB` / `#F2F2F2` | `#2E2E2E` / `#222222` |
| 选择控件轮廓 `control`                      | `#898989`             | `#777777`             |
| 链接、焦点环 `link` / `ring`                | `#0070F3`             | `#52A8FF`             |
| 成功 `success`                              | `#0070F3`             | `#52A8FF`             |
| 待处理 `warning`                            | `#F5A623`             | `#F5A623`             |
| 错误和危险操作 `destructive`                | `#EE0000`             | `#FF6268`             |

链接和成功状态各用自己的变量。浅灰画布上的小字链接用 `text-link-strong` 并保留下划线。文字选区用 `#171717` 底、`#F2F2F2` 字。低强调色不用于浅底正文。

### 状态色

状态保留文字，图标与颜色辅助识别。下表按文字色、底色排列。小字对比度至少达到 4.5∶1，[浏览器测试](./src/styles/theme.test.tsx) 从渲染后的标签读取颜色。

| 语义       | 应用场景                    | 浅色                  | 深色                  |
| ---------- | --------------------------- | --------------------- | --------------------- |
| 成功蓝     | Active、Connected、Done     | `#0761D1` / `#D3E5FF` | `#52A8FF` / `#0F1C2E` |
| 待处理琥珀 | Invited、Todo、In Progress  | `#AB570A` / `#FFEFCF` | `#F5A623` / `#2B1C07` |
| 中性灰     | Inactive、Backlog、Canceled | `#4D4D4D` / `#F5F5F5` | `#A1A1A1` / `#222222` |
| 危险红     | Suspended、危险菜单高亮     | `#C50000` / `#F7D4D6` | `#FF6268` / `#321316` |

## 字体与密度

- [字体配置](./src/config/fonts.ts) 以 Geist Sans 为默认项，保留 Manrope 和 System。类名写成完整字符串供 Tailwind 扫描。旧 `font=inter` 和未知偏好回退到默认值，读取时保留原 Cookie。
- 可变字体由 Fontsource 本地提供，中文回退到系统字体。Geist Mono 仅用于已有的代码和技术内容。表格数据、快捷键和计数沿用界面字体。
- 页面标题 24px、600 字重、略收字距。普通正文与表格 14px、400，按钮和标签 14px、500，次要注释与状态标签 12px。小于 768px 的输入、选择和多行文本控件保留 16px 字号保护。
- 默认操作高度 36px，紧凑筛选与翻页为 32px。Users 和 Tasks 在默认每页 10 行时，常规行高约 49px。窄屏表格在容器内横向滚动，固定列保留不透明底色。

## 圆角和层次

| 元素                                   | 规则                                                                                          |
| -------------------------------------- | --------------------------------------------------------------------------------------------- |
| 操作按钮、输入、搜索、筛选、登录、分页 | `rounded-md`，6px。同组按钮形状一致，OTP 只圆化每组两端                                       |
| 分类切换、状态标签                     | `rounded-full`。Dashboard 通过 `data-variant="category"` 启用胶囊分类，保留原有键盘和禁用行为 |
| 指标卡、表格外框、菜单                 | `rounded-lg`，12px。卡片和输入框使用 1px 边框，默认无阴影                                     |
| 独立弹窗、大面板                       | `rounded-xl`，16px。贴边抽屉只处理离开屏幕边缘的一侧                                          |
| 独立图标按钮、头像                     | 圆形。日期格保持 6px，连续选区中间无圆角                                                      |

浮层、菜单和提示使用 `shadow-floating`。Dialog、AlertDialog、Sheet 的遮罩保持 `bg-black/50`，内容使用不透明的浮层表面。保留键盘焦点环与现有 `finalFocus` 返回逻辑，覆盖触发器、受控弹窗和表格行菜单。

## 交互与方向

- 共享原语使用 [UI SDK 封装](./src/components/ui)。短表单、邀请和导入用 Dialog，任务编辑和外观配置用 Sheet，破坏性确认用基于 AlertDialog 的 ConfirmDialog。通知统一使用 [Toast](./src/components/ui/toast.tsx)。
- [日期选择器](./src/components/date-picker.tsx) 保留本地日期与 `yyyy-MM-dd` 的转换。年月选择控件放在日期网格外。命令面板的空状态和可聚焦滚动容器位于列表框外。
- [验证码](./src/components/ui/input-otp.tsx) 使用 UI SDK OTP Input，由表单通过 `value` 和 `onValueChange` 控制。
- 双向布局使用 `ms/me`、`ps/pe`、`inset-s/e`、`border-s/e`、`rounded-s/e` 和 `text-start/end`。侧向弹层优先使用 `side="start"` 或 `side="end"`。分页、月份和折叠箭头随 RTL 翻转。
