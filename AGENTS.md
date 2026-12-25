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
- 最低支持 HBuilderX 5.25+，已在 5.39 实测。不要依赖 5.41+ 才有的 `uni.css`、`:root` 或内置 `--uni-*` 主题变量。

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
   - Web / 小程序不支持 `uni.setAppTheme`，但同样支持手动 `light`/`dark`/`auto`：通过 `applyChromeTheme` 调用 `uni.setNavigationBarColor`、`uni.setTabBarStyle`（及 Web 页面底色）同步配色，并在路由跳转拦截后延时复同步，3 个 tabBar 页还在 `onPageShow` 调 `syncChromeTheme()`（包住 `// #ifndef APP`，App 端无此代码）。**注意**：非 App 端 `pages.json` 的 `tabBar`/`globalStyle` 必须用固定十六进制色值（不要改成 `@变量`），因为微信 `darkmode: true` 下 `@变量` 会被微信原生按宿主主题强制覆盖手动 API 设置；`darkmode: true` 本身必须保持 `true`（否则微信不触发 `onThemeChange`）。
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
   - **样式规则位置**：`input-class`、`label-class` 等子组件内部节点外部样式类规则写在**当前页面的 `<style>`** 中（已实测各端稳定生效）；`<uni-easyinput>` 根节点背景/边框类（`app-pill-input-*`、`app-easyinput-box-*`）定义在 `App.uvue` 即可生效。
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

## 验证清单（改完代码请自检）

1. 检查业务源码无媒体查询、无原生 `<button>`：
   ```bash
   grep -rn "@media\|<button" pages components App.uvue store
   ```
   （应无输出）
2. 核对 `pages.json` 路由、`PAGE_PATHS` 与磁盘文件一一对应；根节点有 `:class="isDark ? 'theme-dark' : 'theme-light'"` 且脚本有 `isDark` import；无未使用 CSS 选择器黄警。
3. 三端构建：HBuilderX 内运行到 Android 基座（蒸汽模式）、浏览器、微信开发者工具，或发行构建，确认无编译错误。
4. 若本机 HBuilderX GUI 卡死导致 `cli.exe` 无响应，不要强杀用户进程；可用 HBuilderX 安装目录 `plugins/node/node.exe` 调用 `plugins/uniapp-cli-vite/node_modules/@dcloudio/vite-plugin-uni/bin/uni.js build -p <app-android|h5|mp-weixin>`（设置 `UNI_HBUILDERX_PLUGINS`、`UNI_CLI_CONTEXT`、`UNI_INPUT_DIR`、`UNI_OUTPUT_DIR`、`UNI_APP_X=true`，Android 另设 `UNI_APP_X_DOM2=true`）做独立编译验证。
