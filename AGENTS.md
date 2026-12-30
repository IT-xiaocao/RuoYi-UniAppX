# AGENTS.md

本文件为 AI 编码助手与协作者在本仓库工作的约束与约定。修改代码前请先阅读本文件。

## 项目定位与边界

- 本仓库 `RuoYi-UniAppX` 是若依移动端 `RuoYi-App`（同级目录 `../RuoYi-App`，旧版 uni-app + Vue2）基于 **uni-app x（App 蒸汽模式）** 的重写实现。
- **禁止修改 `../RuoYi-App` 旧项目**，也**禁止修改 `uni_modules/` 下第三方组件源码**（含 uni-ui-x 包）；需要适配时通过属性、插槽、`externalClasses` 或本地封装组件完成。
- 后端接口兼容 RuoYi-Vue / RuoYi-Cloud（`/login`、`/captchaImage`、`/getInfo`、`/system/user/profile` 等）。

## 运行与构建环境

- 根目录即源码入口（**不使用 `src/`**）：`main.ts`（`createSSRApp`）、`App.uvue`、`manifest.json`、`pages.json`、`theme.json`。
- `manifest.json`：`uni-app-x.vapor: true`、`vapor-default-script-lang: "ts"`、`app.defaultAppTheme: "auto"`、`web.darkmode: true`、`mp-weixin.darkmode: true`。
- 各端实际渲染模式：
  - App（Android/iOS/Harmony）：蒸汽模式（字节码目标）。
  - Web：HBuilderX 5.39 默认走 uni-app x VDOM（无根目录 `.vapor` 文件时）；5.39 的实验性 Web Vapor 有内置样式漏发缺陷，不要为此改业务代码或修改 HBuilderX 安装目录文件。
  - 微信小程序：uni-app x 小程序运行时（非蒸汽模式）。
- **用户日常开发使用 HBuilderV**（DCloud 新版开发工具），编译与语言服务由扩展包 `C:\Users\CFQ\.hbuilderv\extensions\dcloud.hbuilderx-uniapp-sdk-5.39.2026120809` 提供（基于 5.39 内核），同时兼容 HBuilderX 5.25+（已在 5.39 实测）。不要依赖 5.41+ 才有的 `uni.css`、`:root` 或内置 `--uni-*` 主题变量。
- 文档中提到的 `AGENTS.md` / IDE 黄警规则在 HBuilderV 的 uni-app x 语言服务中同样适用，继续遵守。若需命令行独立构建，可直接调用该 SDK 扩展目录下的 `plugins/node/node.exe` 与 `plugins/uniapp-cli-vite`（或 HBuilderX 安装目录同名文件），输出目录不要指向 HBuilderV 正在运行使用的 `unpackage/dist/dev/...`。

## 代码硬性规范（蒸汽模式 + uvue）

1. **脚本**：
   - 一律使用 `<script setup lang="ts">`，禁止选项式 `export default { data() {} }`、`mixins`、`app.config.globalProperties`、`Vuex`。
   - `ref`、`reactive`、`computed`、`onLoad`、`onPageShow` 等由框架自动导入，**不要手动 `import { ref } from 'vue'`**。
   - 禁止动态 `import()`；插件用显式静态导入（如 `import { modal } from '@/plugins/modal'`），不用 `this.$modal`。
   - 页面显示/隐藏用 `onPageShow` / `onPageHide`（不用选项式的 `onShow`/`onHide`）。
   - `uni.request` / `uni.uploadFile` 在 App 端不返回 Promise，必须沿用 `utils/request.ts`、`utils/upload.ts` 的 `success`/`fail` 回调包装。
2. **样式（ucss）**：
   - 只用扁平单 class（或并列 class），**禁止**后代/子代/标签选择器、`:before`/`:after` 伪元素。
   - `view` 默认纵向 flex；需要横排写 `flex-direction: row;`；文字必须放在 `<text>` 内，不能裸放在 `<view>` 里。
   - 单位用 `px` / `rpx`；`var()` 只用于具体颜色/单值长写属性（如 `background-color`、`color`、`border-bottom-color`），App 端不支持 `var()` 嵌套 `var()`，也不要把 `var()` 放进 `padding`/`margin` 简写中（小程序与 VDOM 兼容考虑）。
3. **目录与路由**：
   - 页面统一 `pages/<模块>/index.uvue`（子目录如 `pages/mine/info/edit/index.uvue`），在 `pages.json` 注册路径（无 `.uvue` 后缀）。
   - 新页面路径同步维护 `utils/constant.ts` 的 `PAGE_PATHS`，跳转优先使用 `PAGE_PATHS` 或 `plugins/tab.ts`。
   - 非 tabBar 业务页面 `onLoad` 中调用 `ensureAuthenticatedPage()` 兜底；tabBar 与入口页同样已加该兜底。
   - 自定义组件放 `components/<name>/<name>.uvue`（easycom 自动识别），全局公共样式集中在 `App.uvue`。

## 主题约定：不写 `@media`（重要）

**业务代码（`pages/`、`components/`、`App.uvue`、`store/`）严禁新增 `@media (prefers-color-scheme: ...)` 媒体查询。** `uni_modules` 组件自带的内部适配不在此限，也不要去改它。

当前采用官方 `theme-change` 文档第 4 节“监听主题并动态切换 class”方案 + 原生主题配置：

1. **原生部分与跨端三档切换（全平台支持 light / dark / auto 手动选择）**：
   - 偏好持久化在缓存 `ruoyi_theme_mode`（退出登录不清除），模块加载即读取保证首帧主题正确；`theme.json` + `pages.json` 的 `@变量` 负责初始默认外观。
   - App 端在 `store/modules/theme.ts` 调用 `uni.setAppTheme` 原生联动导航栏、tabBar 与系统弹窗。
   - Web / 小程序不支持 `uni.setAppTheme`，但同样支持手动 `light`/`dark`/`auto`：通过 `applyChromeTheme` 调用 `uni.setNavigationBarColor`、`uni.setTabBarStyle`（及 Web 页面底色）同步配色，并在路由跳转拦截后延时复同步，3 个 tabBar 页还在 `onPageShow` 调 `syncChromeTheme()`（包住 `// #ifndef APP`，App 端无此代码）。**注意**：非 App 端 `pages.json` 的 `tabBar`/`globalStyle` 必须用固定十六进制色值（不要改成 `@变量`），因为微信 `darkmode: true` 下 `@变量` 会被微信原生按宿主主题强制覆盖手动 API 设置；`darkmode: true` 本身必须保持 `true`（否则微信不触发 `onThemeChange`）。H5 端内置 `<switch>`、`<radio>`、`<checkbox>`（含 `uni-data-checkbox` 内部控件与文字）只认系统 `@media (prefers-color-scheme: dark)`、不认 App 手动主题，已由 `applyChromeTheme` 中的全局 `<style id="ruoyi-switch-track-theme">` 按当前生效主题注入覆盖规则（`!important`），修改 `applyChromeTheme` 时须保留这段防串色逻辑；H5 弹窗类自动化测试需用 CDP 真实鼠标坐标点击以覆盖遮挡检测。
   - 仅当 `mode === 'auto'`（开启“跟随系统”）时响应 `onHostThemeChange` / `onOsThemeChange`；手动模式下宿主主题变化不得覆盖用户选择。设置页按微信“深色模式”交互用 `<switch>` 双开关实现。
2. **页面与组件样式**：
   - `store/modules/theme.ts` 导出响应式 `themeState` 和 `isDark`（`computed<boolean>`），内部通过 `uni.onAppThemeChange` / `onOsThemeChange` / `onHostThemeChange` 与 `setAppTheme` 回调同步。
   - `.theme-light` 和 `.theme-dark` 两套 CSS 变量（`--app-bg`、`--app-plain-bg`、`--app-surface`、`--app-surface-secondary`、`--app-text`、`--app-text-secondary`、`--app-text-muted`、`--app-primary`、`--app-border`）只在 `App.uvue` 定义一次。
   - 每个页面根节点写法固定（直接内联三元，让 IDE 索引器能在 `:class` 中直接扫描到 `'theme-dark'` / `'theme-light'`）：
     ```vue
     <scroll-view direction="vertical" class="app-page xxx-page" :class="isDark ? 'theme-dark' : 'theme-light'">
     ```
     并在 `<script setup lang="ts">` 中 `import { isDark } from '@/store/modules/theme'`。
   - 页面 `<style>` 里直接写 `color: var(--app-text);`、`background-color: var(--app-surface);`。
3. **子组件内部样式（`uni-easyinput`、`uni-forms-item` 等）**：
   - App 端跨组件 CSS 变量继承不稳定，且官方明确 `placeholder-class` 不支持 `var()`，因此：
     - 输入文字、表单标签、单选文字用动态外部类切换具体色值；**占位符统一用固定灰度单色静态传入**（`#909399` 在亮暗背景下均清晰）：
       ```vue
       :input-class="isDark ? 'app-form-input-dark' : 'app-form-input-light'"
       placeholder-class="app-form-placeholder"
       :label-class="isDark ? 'app-form-label-dark' : 'app-form-label-light'"
       ```
   - **IDE 静态索引防误报规则（重要）**：HBuilderX 的 `TagIndex`（`vueservice/VueHandler`）只索引 `class` / `:class` 以及**静态** `externalClasses` 属性（如 `input-class="..."`），**不索引 `:input-class`、`:label-class` 等动态绑定**。若类名只写在 `:input-class` 里，会被误报黄警“选择器存在定义但是未使用”。因此：
     - 动态外部类（`:input-class` / `:label-class` / `:text-class`）必须把同样的类名同步写进该组件自身的 `:class` 中（ucss 文字样式不继承且内部节点有自己的颜色规则，根节点带 color 类不影响视觉），例如：
       ```vue
       :class="isDark ? 'app-easyinput-box-dark app-form-input-dark' : 'app-easyinput-box-light app-form-input-light'"
       :input-class="isDark ? 'app-form-input-dark' : 'app-form-input-light'"
       ```
     - 静态外部类（`placeholder-class="app-form-placeholder"`）直接写静态属性即可被原生索引，无需放进 `:class`。
     - 任何定义在页面 `<style>` 或 `App.uvue` 中的 class 都必须真实被引用，不要保留无人使用的工具类（会被判未使用）。
   - **样式规则位置**：`input-class`、`label-class` 等子组件内部节点外部样式类规则写在**当前页面的 `<style>`** 中（已实测各端稳定生效）；`<uni-easyinput>` 根节点背景/边框类在页面直用时可用 `App.uvue` 的 `app-easyinput-box-*`。
   - **注意（样式隔离 2.0 嵌套组件坑）**：若 `<uni-easyinput>` 被封装在自定义组件内部（如 `<app-field>`、`<app-search-bar>`），`App.uvue` 的全局 `app-easyinput-box-*` **不会命中嵌套组件内的根节点**，导致暗色下退化为默认白底白字！因此 `<app-field>` / `<app-search-bar>` 内部盒子背景边框类（`af-box-*`、`asb-box-*`）必须定义在各自组件自己的 `<style>` 中。
   - **官方组件是否自动支持手动暗亮主题**：实测源码——`uni-easyinput` 无内置主题脚本（仅用 `var(--text-color, #333)`、`var(--list-background-color, #fff)` 亮色兜底），`uni-forms-item` label 无默认颜色，`uni-data-checkbox` 仅按系统 `@media` 适配。所以项目统一通过 `<app-form>` + `<app-field>` 在组件内部读取 `isDark` 做适配，业务页面禁止再直接写 `app-form-label-*` 等外部类。
   - 本地组件 `app-icon`、`uni-section` 直接读取 `isDark` 计算颜色/根 class，不依赖跨组件变量继承。

## 按钮与布局细节约定

- **不要用原生 `<button>` 写主操作按钮**：uni-app x 内置 `<button>` 默认 `size="default"` 会附加 `.uni-button-text-size-default`（自带 `padding-top: 12px; padding-bottom: 12px; font-size: 18px`），在固定高度下挤压行盒导致文字明显偏下。
- 统一用 `view + text` flex 居中：
  ```vue
  <view class="btn-primary xxx-btn" :class="submitting ? 'btn-disabled' : ''" @click="submit">
    <text class="btn-primary-text">{{ submitting ? '提交中...' : '提交' }}</text>
  </view>
  ```
  次级按钮用 `btn-secondary` + `btn-secondary-text`。
- `.btn-primary` / `.btn-secondary` 在 `App.uvue` 中已定义 `height: 45px; align-items: center; justify-content: center;`，文字类含 `line-height: 20px; transform: translateY(-1px);`（补偿中文字体基线使墨迹上下对称，修改按钮样式时不要删掉这个位移补偿）。
- 所有提交/登录处理函数入口保留 `if (submitting.value) return` 防重守卫（因为 `view` 没有原生 `disabled` 属性）。
- Toast 与跳转顺序：上传/保存成功后先 `navigateBack`（或 `reLaunch`）成功再在回调里 `showToast`，不要在同一次同步流程里先 `showToast` 再立即 `navigateBack`（Web 端页面销毁会泄漏 toast 隐藏计时器，残留提示层会挡住后续 `showModal`）。`plugins/modal.ts` 弹窗前已做 `uni.hideToast()` 防御。

## uni-ui-x 已核实用法要点（以本地安装源码为准）

- **`uni-easyinput`**（包 `uni-easyinput-x`）：`prefix-icon` 已删除，用 `<template #left>` 插槽（注意该写法在 HBuilderX 5.39 下可能被 IDE 误报“组件template不支持属性”，属已知 IDE 误报可忽略）；去掉旧版 `trim` 属性，统一使用普通 `v-model` 绑定（本地 `uni-easyinput` 默认不裁剪输入内容，不要使用 `v-model.trim` 以免输入过程中吞掉首尾空格；如需去空格在提交逻辑中按需处理）；`clearable`、`password-icon` 需要显式传；`input-class` 作用于 `<input>` 容器、`placeholder-class` 作用于 `.uni-input-placeholder`、根背景用 `class`/`:class`（不要依赖本地未实现的 `value-class`）。
- **`uni-forms` / `uni-forms-item`**：`v-model` 绑定 `ref({...})` 对象；`validate()` 成功 resolve、失败 reject（必须 `.catch`）；`pattern` 用字符串兼容小程序；含 `validateFunction` 的规则放 `onReady` 里 `formRef.value?.setRules(rules)`；`err-show-type` 用 `undertext` 或 `toast`。
- **`uni-data-checkbox`**：性别值用字符串 `'0'`/`'1'` 与后端一致；单选值类型须与 `localdata` 的 `value` 类型一致（设置页主题选择按微信“深色模式”交互用内置 `<switch>` 的“深色模式 + 跟随系统”双开关实现，不要改回分段按钮）。
- **`uni-icons`**：只有 `type` 属性（移除 `size`/`color`），用 class 或 `:style` 设字号颜色；`type` 受限于本地 `IconsType` 集合（如 `person-filled`、`gear` 等）。自定义 iconfont 字形统一用本地 `<app-icon name="user" size="18px" color="#...">`（读取 `iconfont.ttf` Unicode，无伪元素）。
- **`uni-link`**：文字放默认插槽 `<uni-link :href="..." target="_self">...</uni-link>`（不用旧 `text` 属性）；`target="_self"` 依赖的 `uni_modules/uni-link-x/pages/link-webview` 已在 `pages.json` 注册，删路由会导致内置网页打不开。
- **内置组件平台属性限制（避免 HBuilderX 模板黄警）**：
  - `<image>` **不要写 `draggable` 属性**（官方标注仅 H5 支持、App/小程序均为 `x`，且默认值本来就是 `false`，显式写 `:draggable="false"` 在 App 编译时必报黄警）。
  - `<slider>` 在 App 蒸汽模式**不要写 `block-size` 或 `block-color`**（`unixVaporVer` 均为 `x`），保持默认滑块尺寸或用官方推荐的 `thumb-class`；轨道颜色用 `active-color` / `background-color`。
- **短列表/卡片/标题/宫格**：直接写扁平 flex `view`/`text`，不要引入旧版 `uni-list`/`uni-card`/`uni-title`/`uni-grid`（它们没有对应 X 版）。分组标题用本地重写的 `<uni-section title="系统管理" type="line">`。
- **轮播图**：用内置 `<swiper>` + `:indicator-dots="true"`；指示点颜色 App 蒸汽模式用 `indicator-style`/`indicator-active-style`，非 App 用 `indicator-color`/`indicator-active-color`（条件编译区分），不要使用仅 App 蒸汽模式支持的 `#indicator` 插槽。工作台 banner 原图 `690×270`，容器高度按可用宽度等比计算，`image` 用 `mode="aspectFit"`，避免 `aspectFill` 裁切左右画面。

## 系统管理模块约定（v1.3.0 新增）

- **表单统一封装**：管理模块表单统一用 `<app-form ref="formRef" v-model="formModel" :rules="rules">` 包裹 `<app-field v-model="..." name="..." label="..." required />`（picker/tree-select 放 `<app-field label="..."><app-picker .../></app-field>` 插槽里）。所有标签/输入框/背景暗亮样式都在 `app-field` 内部处理，**业务页面禁止再写 `:input-class` / `:label-class` / `app-form-*`**；调用 `formRef.value.validate()` / `setRules()` 与原生一致。多行文本（`type="textarea"`）自动标签置顶整行宽；`type="password"` 自动带显隐图标。
- **公共组件（优先复用，勿重复造轮子）**：`app-search-bar`（关键字 + 筛选插槽 + 搜索/重置）、`app-picker`（原生 selector 平铺枚举下拉，白底 `#ffffff` 与输入框一致）、`app-tree-select`（树形层级选择，弹层列表带缩进/拐角线与搜索过滤，用于归属部门/上级菜单/上级部门等层级数据，不要用空格缩进塞原生滚轮）、`app-tag-select`（标签单选/多选，兼容 `label`/`text` 字段）、`app-dict-tag`（字典标签，支持 `options` 或 `dictType` 缓存加载）、`app-status-switch`（受控启停，二次确认后由父组件调接口成功再改值）、`app-paging-list`（滚动容器：下拉刷新 + 触底加载 + 空态重试 + 底部状态）、`app-form-sheet`（可下拉拖拽关闭的底部弹层表单/详情，`footer-mode` 为 `'confirm' | 'close' | 'none'`）、`app-check-tree`（树形多选）、`app-tree-list`（菜单/部门等树形列表展示：顶级分组卡 + 连续 `├`/`└` 折线竖线，`v-model:expandedKeys` 驼峰写法绑定，插槽 `badge`/`right`/`detail`/`actions` 配 `show-badge`/`show-right`/`show-detail`/`show-actions` 开关）。均在 `components/<name>/<name>.uvue`，easycom 自动注册。
- **树形展示规范**：菜单/部门列表统一用 `<app-tree-list>`，不要再用零散独立 `m-card` 配文字 `＋`/`－`/`·`（看不出层级）；树线导轨采用绝对定位 `top:0; bottom:0` 贯穿整行（含详情与操作区）保证相邻行竖线不断开；箭头与图标优先纯 CSS 绘制（`uni-icons` 在部分端依赖字体易空白）；`utils/tree.ts` 的 `flattenVisibleTree` 返回 `_key`/`_level`/`_hasChildren`/`_expanded`/`_isLast`/`_guides` 供树线绘制；搜索/筛选时自动展开全部返回节点防止子节点被折叠隐藏。
- **H5 遮罩显隐铁律（防“第二次打不开弹窗”）**：任何用 `visibility` 控制常驻弹层的实现，关闭时**必须对遮罩节点自身也显式设置 `visibility: hidden` 和 `pointer-events: none`（打开时恢复 `visible`/`auto`）**，绝不能只把遮罩 `opacity` 设为 0 或只隐藏外层父容器！CSS 中子元素 `visibility: visible` 会覆盖父级 `visibility: hidden`，残留的 `opacity: 0` 全屏遮罩会像“隐形玻璃”拦截 H5 后续所有鼠标点击。验证弹窗交互测试时禁止用 `el.dispatchEvent(click)`（绕过命中检测），必须用 CDP `Input.dispatchMouseEvent` 真实坐标点击。
- **弹窗滚动区高度铁律**：`app-form-sheet` 内 `<scroll-view>` 必须绑定**明确像素高度** `height = panelHeight - 64(头部) - 80(底部按钮栏)`（CSS `flex-shrink: 0`），**禁止只写 `flex: 1`**——ucss 下长内容会把 scroll-view 撑高并把底部按钮挤出面板 `overflow: hidden` 裁剪区，导致按钮贴边被裁一半且列表/正文滑不动！同理嵌在弹窗里的富文本编辑推荐“表单内 `<rich-text>` 预览卡 + `app-rich-editor :show-inline-editor="false"` 调 `openFullscreen()` 全屏编辑”，避免双层滚动冲突与二次 `setContents` 跳到文中。
- **富文本编辑与展示**：统一复用 `<app-rich-editor v-model="html" />`（内置 `rich-editor-toolbar`），详情展示用 `<rich-text :nodes="..." />`。注意：①编辑与展示前必须用 `utils/richText.ts` 的 `normalizeRichHtml` / `sanitizeRichForDisplay` 把历史 `<font color>` 转为 `<span style="color:...">`（否则 Quill html2delta 会整段吞掉 `<font>` 内容导致保存丢字），非空校验用 `hasRichContent`（防止 `<p><br></p>` 绕过）；②组件内通过 `getCurrentInstance().proxy` 传 `component` 调 `uni.createEditorContextAsync` 获取上下文（`fail` 降级页面级唯一 id 查找），`v-model` 只在 `innerHtml` 与外部值不一致时才 `setContents` 防光标重置，保存前调用 `await editorRef.getHtml()` 兜底同步；③H5 端 `format('bold'/'italic'/'underline')` 内部已自动 toggle 直接 `format(name)` 不传布尔值，`align` 左对齐 WEB 传 `''` 非 WEB 传 `'left'`；④App 端用到 `<editor>`/`<rich-text>` 后编译自动摇树纳入 `uni-editor`、`uni-rich-text` 模块，若使用自打包旧自定义基座需重新打基座（标准基座直接重新运行即可）。
- **弹层打开性能与安全**：打开 `app-form-sheet` 必须**同步先弹出**（先用列表已有数据填充表单），下拉候选/权限树在后台静默请求并用序号 `seq` 防连续点击串台；禁止在打开弹窗前 `uni.showLoading` 阻塞或 `await` 接口后才 `sheetVisible = true`。后台加载未完成或加载失败时必须拦截表单保存，防止空 `roleIds`/`menuIds` 提交清空后端关联关系。拖拽与开关动画统一复用 `utils/dragSheet.ts` 的 `useDragClose`（参考官方 `hello-uni-app-x` `draggable-half-modal`）：**外层 `.afs-layer` / 面板 `.afs-panel` 必须常驻挂载、绝不用 `v-if` 重建**，通过 `visibility` 显隐；平时关闭面板停在屏外 `top = windowHeight`，打开/关闭直接对 `ref` 调 `style.setProperty` 改 `top` 和遮罩 `opacity`（保证 100% 每次都有过渡动画不闪屏）；`top`/`transform`/`visibility`/`transition-*` **禁止放进 Vue `:style` 绑定对象**（避免重渲染覆盖原生 transition 状态），Vue 只绑定 `height` 和背景色；内部表单内容用 `contentRender` 在关闭动画播完后卸载释放状态；拖拽回弹结束后需把 `transform` 清空回 `''` 避免影响嵌套子弹层 `fixed` 定位。返回键处理：组件内通过 `// #ifndef MP` 注册 `onBackPress` 并统一调用 `handleSheetBackPress()`（全局弹层栈 LIFO + 300ms 同次按键去重，因为运行时会把所有监听器执行完再 `.some`），按一次只关最上层弹窗并 `return true`，全部关闭后再按才返回上一页；代码主动 `uni.navigateBack`（`from === 'navigateBack'`）不拦截。勾选标记统一用 `<app-check-icon>`（CSS 矢量对勾），不要用文本 `√`。多行标签/树控件不要用默认垂直居中的 `uni-forms-item` 包，改用 `App.uvue` 的 `m-form-top-row` / `m-form-top-label` / `m-form-top-body` 顶对齐行。
- **逻辑复用**：分页页用 `utils/crud.ts` 的 `useCrudPage`（提供 `rows/loading/refreshing/...`、`refresh(false)` 条件查询、`refresh(true)` 下拉刷新、`loadMore()`、`reloadCurrent()` 保存后原地静默刷新）；树形用 `utils/tree.ts`；字典与通用状态常量用 `utils/dict.ts`。
- **全局布局类**：管理模块通用卡片、信息行、操作按钮、底部新增栏、筛选行、分段切换类等 `m-*` 类集中在 `App.uvue`（颜色用 `var(--app-*)`）；页面 `<style>` 只保留该页面真实引用的 `app-form-*` / `app-checkbox-text-*` 外部样式类。
- **防未使用选择器黄警**：传给子组件的外部样式类（`:input-class`、`:label-class`、`:text-class`）必须在模板中写**内联字符串字面量三元**，不要通过脚本 `computed` 变量间接传类名（IDE 索引器扫描不到 computed 字符串）。
- **后端安全红线**：
  - `updateUser` / `updateRole` 后端先删后插角色/岗位/菜单关联，提交体必须携带完整 `roleIds`/`postIds`/`menuIds`（编辑时先 `getUser` / `roleMenuTreeselect` 回填）。
  - 角色保存后再调 `updateRoleDataScope`（`deptIds` 必须传数组不能为 null）同步 `sys_role_dept`。
  - `userId === 1`、`roleId === 1` 后端禁止修改/停用/删除；禁止删除当前登录用户。
  - 字典数据保存/删除/刷新缓存后调用 `clearDictCache()` 清空前端字典缓存。

## 验证清单（改完代码请自检）

1. 检查业务源码无媒体查询、无原生 `<button>`：
   ```bash
   grep -rn "@media\|<button" pages components App.uvue store
   ```
   （应无输出）
2. 核对 `pages.json` 路由、`PAGE_PATHS` 与磁盘文件一一对应；根节点有 `:class="isDark ? 'theme-dark' : 'theme-light'"` 且脚本有 `isDark` import；无未使用 CSS 选择器黄警。
3. 三端构建：HBuilderX 内运行到 Android 基座（蒸汽模式）、浏览器、微信开发者工具，或发行构建，确认无编译错误。
4. 若本机 HBuilderX GUI 卡死导致 `cli.exe` 无响应，不要强杀用户进程；可用 HBuilderX 安装目录 `plugins/node/node.exe` 调用 `plugins/uniapp-cli-vite/node_modules/@dcloudio/vite-plugin-uni/bin/uni.js build -p <app-android|h5|mp-weixin>`（设置 `UNI_HBUILDERX_PLUGINS`、`UNI_CLI_CONTEXT`、`UNI_INPUT_DIR`、`UNI_OUTPUT_DIR`、`UNI_APP_X=true`，Android 另设 `UNI_APP_X_DOM2=true`）做独立编译验证。
