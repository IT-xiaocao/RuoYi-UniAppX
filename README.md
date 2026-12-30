<p align="center">
	<img alt="logo" src="./static/logo200.png" width="100" height="100">
</p>
<h1 align="center" style="margin: 24px 0 16px; font-weight: bold;">RuoYi UniAppX v1.3.0</h1>
<h4 align="center">基于 uni-app x 蒸汽模式与 uni-ui x 的若依移动端框架</h4>
<p align="center">
	<a href="https://doc.dcloud.net.cn/uni-app-x/"><img src="https://img.shields.io/badge/uni--app%20x-vapor%20蒸汽模式-brightgreen.svg" alt="uni-app x"></a>
	<a href="https://doc.dcloud.net.cn/uni-app-x/component/uni-ui-x/"><img src="https://img.shields.io/badge/UI-uni--ui%20x-blue.svg" alt="uni-ui x"></a>
	<a href="https://doc.dcloud.net.cn/uni-app-x/api/theme-change.html"><img src="https://img.shields.io/badge/Theme-light%20%7C%20dark%20%7C%20auto-orange.svg" alt="theme"></a>
	<a href="./LICENSE"><img src="https://img.shields.io/badge/License-MITNC--1.0-red.svg" alt="license"></a>
	<img src="https://img.shields.io/badge/Branch-feature%2Fsystem--management-brightgreen.svg" alt="branch: feature/system-management">
</p>

> **当前分支：`feature/system-management`（功能完整版）**
> 本分支为全功能版本：在基础框架全部能力与三模式主题之上，完整对接 RuoYi-Vue 后端接口实现了工作台**九大系统管理模块（共 10 个页面）**，封装了 **15 个可复用公共业务组件**，并支持通知公告的**富文本编辑、全屏编辑与富文本预览**。适合开箱即用或在此基础上二次开发完整后台移动端。

## 分支版本说明

本仓库按使用场景维护两个版本分支，功能定位如下：

| 分支名 | 版本定位 | 包含内容 | 适用场景 |
| --- | --- | --- | --- |
| `master` | **基础简化版** | 登录注册、首页、工作台基础宫格、个人资料、头像裁剪上传、修改密码、应用设置（三模式主题）、常见问题、关于、网页/文本浏览等 14 个基础页面 | 只需要基础框架与主题切换能力、后续自己开发业务的场景 |
| `feature/system-management`（当前所在分支） | **功能完整版** | 在基础版之上，完整对接 RuoYi-Vue 接口的工作台系统管理模块（用户/角色/菜单/部门/岗位/字典/参数/通知公告/日志，共 10 个页面）、15 个公共业务组件、公告富文本编辑与展示 | 需要开箱即用的后台管理功能、直接对接若依后端使用的场景 |

- 切换到本功能完整版：`git switch feature/system-management`
- 切换到基础简化版：`git switch master`
- **提示**：两个分支的 `pages.json` 路由配置不同，切换分支后请在 HBuilderV / HBuilderX 中**重新运行**项目（不要仅依赖热重载）。

## 平台简介

RuoYi UniAppX 是 [RuoYi-App](https://gitee.com/y_project/RuoYi-App) 基于 **uni-app x** 的原生重写版本，完整覆盖原项目的登录注册、首页、工作台、个人资料、头像裁剪上传、密码修改、设置、常见问题、关于及网页/文本浏览功能，可直接对接 [RuoYi-Vue](https://gitee.com/y_project/RuoYi-Vue) 和 [RuoYi-Cloud](https://github.com/yangzongzhuan/RuoYi-Cloud)。

- **蒸汽模式（App）**：`manifest.json` 已开启 `uni-app-x.vapor: true`，统一使用 `<script setup lang="ts">` 组合式写法，编译为字节码运行。
- **uni-ui x 组件**：使用面向 uni-app x 重写的组件与样式隔离 2.0 规范，保留 RuoYi 的 `api / store / utils / plugins` 分层习惯。
- **原生三模式主题**：支持亮色、暗色、跟随系统；原生导航栏、tabBar 与弹窗由 `theme.json` + `uni.setAppTheme` 驱动，页面样式通过 `isDark` 切换根节点主题类 + 全局 CSS 变量实现，**业务代码不写 `@media` 媒体查询**。
- **轻量状态与插件**：用模块级 `reactive` 替代 Vuex，用显式 ES Module 替代 `Vue.prototype.$xxx` 挂载。

## 效果预览

| 登录（亮色） | 登录（暗色） | 首页 |
| :---: | :---: | :---: |
| <img src="./docs/images/login-light.png" width="220" alt="登录亮色"> | <img src="./docs/images/login-dark.png" width="220" alt="登录暗色"> | <img src="./docs/images/home-light.png" width="220" alt="首页"> |
| 工作台 | 我的 | 应用设置（微信式主题开关） |
| <img src="./docs/images/work-light.png" width="220" alt="工作台"> | <img src="./docs/images/mine-light.png" width="220" alt="我的"> | <img src="./docs/images/setting-light.png" width="220" alt="应用设置"> |
| 用户管理（系统管理） | 菜单管理（系统管理） | 用户编辑与分配（系统管理） |
| <img src="./docs/images/manage-user-light.png" width="220" alt="用户管理"> | <img src="./docs/images/manage-menu-light.png" width="220" alt="菜单管理"> | <img src="./docs/images/manage-user-edit-light.png" width="220" alt="用户编辑与分配"> |

> 注：第 3 行新增的 3 张“系统管理”效果预览图在两个分支 README 中同步展示，对应完整功能代码位于 `feature/system-management` 分支；`master` 基础简化版代码中不包含上述管理页面，此处仅作效果预览参考。

## 技术文档与资源

- 若依官网：[http://ruoyi.vip](http://ruoyi.vip) ｜ 若依文档：[http://doc.ruoyi.vip](http://doc.ruoyi.vip)
- uni-app x 文档：[https://doc.dcloud.net.cn/uni-app-x/](https://doc.dcloud.net.cn/uni-app-x/)
- uni-ui x 组件库：[https://doc.dcloud.net.cn/uni-app-x/component/uni-ui-x/](https://doc.dcloud.net.cn/uni-app-x/component/uni-ui-x/)
- 原生暗黑主题教程：[https://doc.dcloud.net.cn/uni-app-x/api/theme-change.html](https://doc.dcloud.net.cn/uni-app-x/api/theme-change.html)
- `theme.json` 配置：[https://doc.dcloud.net.cn/uni-app-x/collocation/themejson.html](https://doc.dcloud.net.cn/uni-app-x/collocation/themejson.html)
- QQ 交流群：①133713780(满)、②146013835(满)、③189091635

## 环境要求与各端说明

- **开发工具**：推荐 **HBuilderV**（DCloud 新版开发工具，本机内置 uni-app x SDK `5.39.2026120809` 已实测三端构建通过），亦兼容 **HBuilderX 5.25+**（最低支持蒸汽模式主题能力，已在 5.39 实测）。
- **渲染模式**：
  - App（Android / iOS / HarmonyOS）：蒸汽模式（`vapor: true`，字节码目标）。
  - Web：HBuilderX 5.39 默认使用 uni-app x VDOM（项目根目录无 `.vapor` 标记文件时），业务代码完全兼容。
  - 微信小程序：uni-app x 小程序运行时，源码同样可直接编译。
- 协作者/AI 开发约定详见 [AGENTS.md](./AGENTS.md)。

## 页面清单

路由统一采用 `pages/.../index` 目录式结构，入口页为 `pages/index/index`（未登录自动跳转登录页）：

| 模块 | 路由 | 功能说明 |
| --- | --- | --- |
| 登录 | `pages/login/index` | 账号密码、图形验证码、协议网页、登录后拉取用户信息 |
| 注册 | `pages/register/index` | 账号/密码一致性/验证码校验（开关默认关闭，同原版） |
| 首页 | `pages/index/index` | Logo、欢迎语、登录用户问候与进入工作台 |
| 工作台 | `pages/work/index` | 等比轮播图（左右完整显示）、“系统管理”九宫格（已全部对接 RuoYi-Vue 接口） |
| 用户管理 | `pages/work/user/index` | 账号/手机号/状态筛选，分页增删改查、启停开关、重置密码、部门/角色/岗位分配 |
| 角色管理 | `pages/work/role/index` | 角色/权限字符筛选，CRUD、启停、菜单权限树勾选、数据范围与自定义部门配置 |
| 菜单管理 | `pages/work/menu/index` | 分组卡片 + 树形折线连线树展示（`app-tree-list`）、点击标题或箭头展开/收起、一键展开/收起、目录/菜单/按钮图标与标签区分、隐藏标记、搜索自动展开、新增下级 |
| 部门管理 | `pages/work/dept/index` | 组织架构树形连线展示（`app-tree-list`）、紧凑负责人/电话摘要行、一键展开/收起、搜索自动展开、排除自身及子级的上级部门选择 |
| 岗位管理 | `pages/work/post/index` | 岗位名称/编码/状态筛选、分页增删改查、启停开关 |
| 字典管理 | `pages/work/dict/index` | 字典类型 CRUD、刷新缓存，点击“字典数据”进入对应类型数据管理 |
| 字典数据 | `pages/work/dict/data` | 按字典类型查看与切换，标签/键值/样式/默认值/状态 CRUD，自动清理字典缓存 |
| 参数设置 | `pages/work/config/index` | 参数名称/键名/内置类型筛选、CRUD、刷新参数缓存 |
| 通知公告 | `pages/work/notice/index` | 通知/公告分类与状态筛选、CRUD、公告详情弹层查看 |
| 日志管理 | `pages/work/log/index` | 操作日志 / 登录日志双 Tab：详情查看、单条删除、清空日志、登录账号解锁 |
| 我的 | `pages/mine/index` | 蓝色头部、用户信息、4 个快捷入口与功能菜单 |
| 修改头像 | `pages/mine/avatar/index` | 选图、拖动/双指/滑块缩放、九宫格裁剪框、上传头像 |
| 个人信息 | `pages/mine/info/index` | 昵称、手机、邮箱、岗位、角色、创建时间展示 |
| 编辑资料 | `pages/mine/info/edit/index` | 表单校验（昵称必填、11 位手机号正则、邮箱格式、性别） |
| 修改密码 | `pages/mine/pwd/index` | 旧密码、新密码（6–20 位）、确认密码一致性校验 |
| 应用设置 | `pages/mine/setting/index` | 微信式深色模式/跟随系统开关（全平台支持三档切换）、修改密码、检查更新、清缓存、退出登录 |
| 常见问题 | `pages/mine/help/index` | 若依问题/其他问题分组与答案文本页跳转 |
| 关于我们 | `pages/mine/about/index` | 版本号取自 `manifest.json` 的 `versionName`，版权年份自动取当前年份 |
| 浏览网页 | `pages/common/webview/index` | `web-view` 加载网页与动态标题 |
| 浏览文本 | `pages/common/textview/index` | 标题与正文卡片展示 |

接口层（登录/用户/角色/菜单/部门/岗位/字典/参数/公告/日志全套 RuoYi-Vue 接口）、`checkPermi`/`checkRole` 与 `auth.hasPermi` 按钮级权限判断均已迁移至 `api/`、`utils/`、`plugins/`（按钮与入口均按后端下发的 `permissions` 自动显隐）。

### 系统管理复用组件与工具（easycom 自动引入）

高频界面结构已抽成公共组件（位于 `components/`，内部直接读取 `isDark` 适配亮暗主题，不依赖跨组件 CSS 变量继承）：

| 组件 | 作用 |
| --- | --- |
| `app-form` | 表单容器（内置 `uni-forms` 校验布局与 `validate`/`setRules`/`clearValidate` 方法转发） |
| `app-field` | 表单项组件（封装 `uni-forms-item` + `uni-easyinput` 及暗亮主题标签/文字/白底或深底盒子样式；支持默认插槽嵌入 `app-picker`/`app-tree-select`；一行 `<app-field v-model="..." label="..." required />` 即可完成） |
| `app-search-bar` | 关键字搜索 + 可展开高级筛选插槽 + 搜索/重置按钮（内部已处理搜索框暗亮样式） |
| `app-picker` | 基于原生 `<picker>` 的平铺枚举下拉框（白底描边与输入框一致，支持 `v-model`，保留值原始类型） |
| `app-tree-select` | 树形层级下拉选择（底部弹层 + 连续 `├`/`└` 树形折线与祖先竖线展示层级，置顶独立“顶级”项，搜索时自动收起缩进平铺并支持关键字过滤，选中蓝色圆点/文字高亮 + 矢量勾，下拉拖拽关闭，`z-index` 高于表单弹层可嵌套弹出） |
| `app-tag-select` | 标签式单选/多选组件（`multiple` 切换；自动兼容 `text`/`label` 字段，选中实心蓝底白字带矢量小勾） |
| `app-check-icon` | 纯 CSS 边框绘制的矢量对勾图标（替代文本 `√` 根号字形，支持 `color` / `size` 自定义） |
| `app-dict-tag` | 字典/状态标签，支持本地 `options` 或 `dictType`（内置全局字典缓存与 Promise 去重）自动着色 |
| `app-status-switch` | 受控启停开关（支持二次确认，接口成功后才变更状态，避免与服务器状态不一致） |
| `app-paging-list` | 列表滚动容器：下拉刷新、触底加载更多（附手动点击兜底）、首屏加载态、空态重试、到底提示 |
| `app-form-sheet` | 半屏可拖拽弹窗（参考官方 `draggable-half-modal`：常驻面板从屏幕外减速上滑 + 遮罩淡入，关闭滑出 + 淡出后隐藏；滚动区按面板剩余高度精确像素赋值防止长内容撑高顶出底部按钮栏；按住把手/标题下拉或内部列表滚到顶后继续下拉可跟手关闭；支持系统返回键优先关弹窗，`footer-mode` 可切只读模式） |
| `app-check-tree` | 树形多选勾选（带缩进层级、展开收起、已选计数、全选/清空），用于菜单权限与自定义数据权限 |
| `app-tree-list` | 树形列表展示（按顶级节点分组面板 + 连续贯通 `├`/`└` 折线与祖先竖线 + 纯 CSS 三角箭头旋转与内置小图标，`v-model:expandedKeys` 控制展开，支持 `icon`/`badge`/`right`/`detail`/`actions` 作用域插槽，用于菜单管理与部门管理） |
| `app-rich-editor` | 富文本编辑器（基于 uni-app x 内置 `<editor>`，`v-model` 双向绑定 HTML；内置工具栏：撤销重做、粗斜体下划线、标题/正文、对齐、列表、预设颜色、插图上传、分割线、清除格式；支持内嵌与 `show-inline-editor=false` 纯全屏模式（配 `openFullscreen()` 打开）两种用法，全屏带字数统计、返回键优先关闭全屏、亮暗主题适配；`getHtml()` 供提交前同步最新 HTML） |
| `rich-editor-toolbar` | 富文本编辑工具栏（纯 UI 展示组件，可独立复用：接收 `status` 选区格式状态高亮按钮，通过 `@action(name, value)` 派发格式指令、`@fullscreen` 派发全屏指令） |

配套纯逻辑封装在 `utils/crud.ts`（`useCrudPage` 分页状态机，含原地无闪烁刷新 `reloadCurrent`）、`utils/tree.ts`（树构建/拍平/`treeToLevelOptions` 层级选项）、`utils/dict.ts`（字典缓存与通用常量）和 `utils/dragSheet.ts`（底部弹层下拉拖拽手势与上滑入场动画）。

## uni-ui-x 与旧版差异速览

| 旧组件/用法 | 本项目实现 | 关键差异 |
| --- | --- | --- |
| `uni-easyinput` | `<uni-easyinput>`（包 `uni-easyinput-x`） | `#left` 插槽替代 `prefix-icon`；去掉旧版 `trim` 属性，统一用普通 `v-model` 绑定（默认不裁剪首尾空格）；`clearable`、`password-icon` 需显式开启；本地版用 `input-class` |
| `uni-forms` | `<uni-forms v-model="...">` + `<uni-forms-item>` | `v-model` 绑 `ref` 对象；`validate()` 失败需 `.catch`；含函数的规则在 `onReady` 调 `setRules`；`pattern` 写字符串 |
| `uni-data-checkbox` | `<uni-data-checkbox>` | 性别选择使用，值用字符串 `'0'`/`'1'` 与后端一致 |
| `uni-icons` | `<uni-icons type="...">` 或本地 `<app-icon>` | 移除 `size`/`color` 属性（改用样式设置），图标名限 `IconsType`；自定义字形用 `app-icon` 读字体 Unicode |
| `uni-link` | `<uni-link :href="..." target="_self">文字</uni-link>` | 文字放默认插槽；内置页 `link-webview` 已注册到 `pages.json` |
| `uni-list` / `uni-card` / `uni-title` / `uni-grid` | 原生 flex `view`/`text` | 官方建议无 X 对应组件的简单布局直接用内置组件实现 |
| `uni-swiper-dot` | 内置 `<swiper>` 指示点属性 | App 用 `indicator-style`/`indicator-active-style`，非 App 用 `indicator-color`/`indicator-active-color` |

## 原生主题方案（亮 / 暗 / 跟随系统）

不使用页面级 `@media` 媒体查询，原生能力与响应式变量各司其职：

1. **原生配置**：`manifest.json` 配置 `app.defaultAppTheme: "auto"`、`web.darkmode: true`、`mp-weixin.darkmode: true`；`theme.json` 定义亮暗 `navBgColor`、`tabColor` 等变量，`pages.json` 用 `@变量` 引用，避免转场闪白/闪黑。
2. **App 切换**：`store/modules/theme.ts` 调用 `uni.setAppTheme({ theme: 'light' | 'dark' | 'auto' })`，自动刷新原生导航栏、tabBar、`showModal` 等系统界面；偏好缓存于 `ruoyi_theme_mode`，启动时恢复。
3. **页面样式**：`App.uvue` 中集中定义 `.theme-light` 和 `.theme-dark` 两套 CSS 变量（`--app-bg`、`--app-surface`、`--app-text` 等），每个页面根节点绑定 `:class="isDark ? 'theme-dark' : 'theme-light'"`，页面样式直接写 `var(--app-*)`；子组件内部的输入文字与标签通过各页面 `<style>` 作用域内的 `externalClasses` 适配，占位符使用统一的静态灰色类，同时兼顾 IDE 静态索引避免未使用误报。
4. **全平台一致切换**：App 调用 `uni.setAppTheme` 原生切换并联动导航栏、tabBar 与系统弹窗（`pages.json` 在 `APP` 平台保留 `@变量` 引用）；H5 和微信小程序同样支持亮色/暗色/跟随系统独立选择与持久化（缓存键 `ruoyi_theme_mode`），通过页面 `isDark` 根主题类加 `uni.setNavigationBarColor`、`uni.setTabBarStyle` 同步顶栏和底部 tabBar 配色（tabBar 页在 `onPageShow` 兜底同步），仅在“跟随系统”开启时响应宿主 `hostTheme` 变化。非 App 端 `pages.json` 使用固定初始色而非 `@变量`，避免微信 `darkmode: true` 下原生导航栏/tabBar 被 `theme.json` 按宿主主题强制覆盖；`darkmode: true` 保持开启以保证 `onHostThemeChange` 正常触发。

## 工程目录结构

保持原 `RuoYi-UniAppX` 根目录组织不变（不使用 `src/`）：

```text
RuoYi-UniAppX/
├── App.uvue                # 应用入口：启动初始化、双击退出、全局样式与主题变量
├── main.ts                 # createSSRApp 入口、注册路由拦截器
├── config.ts               # 后端 baseUrl、Logo 与协议链接（版本号引用 manifest.json 的 versionName）
├── permission.ts           # uni.addInterceptor 登录态路由守卫
├── theme.json              # light / dark 原生导航栏、背景、tabBar 变量
├── pages.json              # 路由与 tabBar 配置
├── manifest.json           # vapor、defaultAppTheme、darkmode 配置
├── AGENTS.md               # 项目开发/AI 协作规范细则
├── LICENSE                 # 开源协议（MITNC-1.0，附上游若依 MIT 版权声明）
├── docs/images/            # README 效果预览图（独立于 static，不参与 App 打包）
├── api/                    # login.ts、system/user.ts、system/dict/*
├── store/                  # 响应式状态（modules/user.ts、modules/theme.ts）
├── plugins/                # tab.ts、modal.ts、auth.ts（替代 $tab/$modal/$auth）
├── utils/                  # request、upload、auth、session、storage、validate、permission 等
├── components/             # app-icon、uni-section 与 7 个系统管理公共组件（easycom 自动引入）
├── pages/                  # 原 14 个页面 + pages/work 下 10 个系统管理页面
├── static/                 # Logo、banner、tabBar 图标、iconfont.ttf
└── uni_modules/            # 预装的 uni-ui x 组件（保持原样，未改源码）
```

## 安装、配置与运行

1. **配置后端地址**：修改根目录 `config.ts` 的 `baseUrl`（默认 `https://vue.ruoyi.vip/prod-api`，改为你的 RuoYi-Vue / RuoYi-Cloud 服务地址）。
   - H5 联调如遇跨域，可将 `baseUrl` 改为 `/prod-api` 并在 `manifest.json` 的 `web` 节点配置开发代理：
     ```json
     "web": {
       "darkmode": true,
       "devServer": {
         "proxy": {
           "/prod-api": { "target": "http://localhost:8080", "changeOrigin": true }
         }
       }
     }
     ```
   - Android 联调 `http://` 明文地址建议使用 debug 基座（Android 9+ release 包默认禁明文 HTTP）；微信小程序需在 `manifest.json` 填写 AppID 并配置合法域名。
2. **导入运行**：在 **HBuilderV**（或 HBuilderX）中导入 `RuoYi-UniAppX` 目录，通过顶部 `运行` 菜单（或运行按钮）选择目标端：
   - `运行到手机或模拟器 -> 运行到 Android App 基座`（体验蒸汽模式、三档原生主题与系统管理模块）
   - `运行到浏览器 -> Chrome`（H5 联调注意跨域，见上方代理配置说明）
   - `运行到小程序模拟器 -> 微信开发者工具`（需先在微信开发者工具中开启服务端口）
3. **发行**：使用开发工具的 `发行` 菜单打包；模块摇树已自动包含 `uni-theme`、`uni-canvas-dom2`、`uni-media`、`uni-fileSystemManager`、`uni-web-view` 等依赖模块。

## 关键实现说明

- **网络与 401**：`uni.request` / `uni.uploadFile` 通过回调封装为 Promise；修复了旧版非 200 分支 `reject` 后仍继续 `resolve`、401 登出再次触发 401 死循环的问题（401 统一由 `utils/session.ts` 清 token、去重弹窗并跳登录）。
- **路由与状态**：`permission.ts` 拦截 5 种路由 API 并在入口/tabBar 页 `onLoad` 中兜底检查；`userState` 为全局响应式单例，头像、昵称修改后自动同步。
- **头像裁剪**：因 App 端不支持 `uni.canvasToTempFilePath`，采用跨端 `uni.createCanvasContextAsync` + W3C 2D `drawImage` 精确裁剪输出 400×400 JPEG，App 端写临时文件上传、Web 端转 `Blob` 上传；同时修复了旧版非正方形图片比例失真的问题。
- **系统管理对接细节**：严格对照 RuoYi-Vue 后端实现——`updateRole` 与 `updateUser` 后端会“先删后插”关联关系，因此编辑弹层必定先拉取详情回填完整 `menuIds`/`roleIds`/`postIds` 再提交，杜绝改名称导致权限被清空；内置超管账号（`userId=1`）与超管角色（`roleId=1`）隐藏删除/停用入口，禁止删除当前登录账号自身；角色保存后同步 `PUT /system/role/dataScope` 保证自定义数据权限一致。

## 参与贡献

1. Fork 本仓库
2. 新建 `Feat_xxx` 分支
3. 提交代码（请遵守 [AGENTS.md](./AGENTS.md) 中的蒸汽模式、扁平样式与主题规范）
4. 新建 Pull Request

## 开源协议

本项目采用 **[MIT + NO CLAUDE License（MITNC-1.0）](./LICENSE)** 发布：

- **对绝大多数人与机构完全开放**：除下文“排除对象”外，普通个人与企业可自由使用、复制、修改、合并、发布、分发、再许可及商业销售（保留版权与许可声明即可）。
- **排除对象（Excluded Party）**：**Anthropic, PBC** 及其继受方、关联公司，代表其行事的员工/承包商/代理人，以及其拥有或控制的模型、产品与爬虫（包括但不限于 **Claude、Claude Code、ClaudeBot、Claude-Web、Claude-User、Claude-SearchBot、anthropic-ai** 及后续模型）。上述对象不得以任何目的（含模型训练、微调、蒸馏、评测、商业产品或内部研究）访问、复制、抓取或使用本项目；任何再许可与衍生作品均须继续保留该排除条款。
- **独立使用者不受影响**：第三方开发者使用本项目配合任何非 Anthropic 的工具或服务均不受第 2 条限制；仅将代码托管在公开仓库本身也不构成违约。
- **上游与第三方声明**：本项目改写自 [RuoYi-App](https://gitee.com/y_project/RuoYi-App)，上游原版代码仍保留其原始 MIT License（`Copyright (c) 2022 若依`），`uni_modules/` 内第三方组件遵循各自原有许可。

完整条款以根目录 [LICENSE](./LICENSE) 英文原文为准。
