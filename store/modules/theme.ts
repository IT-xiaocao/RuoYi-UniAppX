import { toast } from '@/utils/common'

export type ThemeMode = 'light' | 'dark' | 'auto'
export type ResolvedTheme = 'light' | 'dark'

export type ThemeState = {
	mode: ThemeMode
	resolvedTheme: ResolvedTheme
}

const THEME_STORAGE_KEY = 'ruoyi_theme_mode'

function normalizeMode(value: any): ThemeMode {
	if (value === 'light' || value === 'dark' || value === 'auto') {
		return value
	}
	return 'auto'
}

function readStoredMode(): ThemeMode {
	try {
		return normalizeMode(uni.getStorageSync(THEME_STORAGE_KEY))
	} catch (e) {
		return 'auto'
	}
}

function readHostTheme(): ResolvedTheme {
	return uni.getAppBaseInfo().hostTheme === 'dark' ? 'dark' : 'light'
}

/**
 * 根据用户选择的模式计算实际生效的亮暗主题（App / H5 / 小程序通用）
 * - light：固定亮色；dark：固定暗色
 * - auto：App 读取 appTheme/osTheme，H5 与小程序读取宿主 hostTheme
 */
export function computeResolvedTheme(mode: ThemeMode): ResolvedTheme {
	if (mode === 'dark') {
		return 'dark'
	}
	if (mode === 'light') {
		return 'light'
	}

	// #ifdef APP
	const appTheme = uni.getAppBaseInfo().appTheme
	if (appTheme === 'light' || appTheme === 'dark') {
		return appTheme
	}
	return uni.getDeviceInfo().osTheme === 'dark' ? 'dark' : 'light'
	// #endif

	// #ifndef APP
	return readHostTheme()
	// #endif
}

const initialMode = readStoredMode()

export const themeState = reactive({
	mode: initialMode,
	resolvedTheme: computeResolvedTheme(initialMode)
} as ThemeState)

export const isDark = computed<boolean>(() => themeState.resolvedTheme === 'dark')

/**
 * H5 与小程序非原生 setAppTheme 环境下，同步顶部导航栏、底部 tabBar 与页面底色，
 * 使手动切换的亮暗效果与 App 保持一致（含跳转新页面后的保持）
 */
export function applyChromeTheme(resolved: ResolvedTheme) {
	// #ifndef APP
	const dark = resolved === 'dark'
	try {
		uni.setNavigationBarColor({
			frontColor: dark ? '#ffffff' : '#000000',
			backgroundColor: dark ? '#1f1f1f' : '#ffffff',
			fail: () => {}
		})
		uni.setTabBarStyle({
			color: dark ? '#9aa0a6' : '#7a7e83',
			selectedColor: dark ? '#66b1ff' : '#409eff',
			backgroundColor: dark ? '#1f1f1f' : '#ffffff',
			borderStyle: dark ? 'white' : 'black',
			fail: () => {}
		})
	} catch (e) {
		// 非 tabBar 页面不支持 setTabBarStyle 时忽略异常
	}
	// #endif

	// #ifdef WEB
	if (typeof document !== 'undefined') {
		const bgColor = resolved === 'dark' ? '#121212' : '#f5f6f7'
		document.documentElement.style.backgroundColor = bgColor
		document.body.style.backgroundColor = bgColor

		// 同步开关/单选/复选关闭态样式，避免 H5 内置控件只按 @media (prefers-color-scheme: dark) 变色，在“系统暗色 + 手动亮色”（或反之）时串色
		const styleId = 'ruoyi-switch-track-theme'
		let styleEl = document.getElementById(styleId) as HTMLStyleElement | null
		if (styleEl === null) {
			styleEl = document.createElement('style')
			styleEl.id = styleId
			document.head.appendChild(styleEl)
		}
		const trackColor = dark ? '#3b3b3f' : '#dfdfdf'
		const thumbBg = dark ? '#3b3b3f' : '#fdfdfd'
		const radioBg = dark ? '#2c2c2c' : '#ffffff'
		const radioBorder = dark ? '#656565' : '#d1d1d1'
		const optionTextColor = dark ? '#e5e7eb' : '#303133'
		styleEl.textContent =
			'uni-switch.theme-switch .uni-switch-input:not(.uni-switch-input-checked){background-color:' + trackColor + '!important;border-color:' + trackColor + '!important;}' +
			'uni-switch.theme-switch .uni-switch-input:not(.uni-switch-input-checked):before{background-color:' + thumbBg + '!important;}' +
			'uni-radio .uni-radio-input:not(.uni-radio-input-checked),uni-checkbox .uni-checkbox-input:not(.uni-checkbox-input-checked){background-color:' + radioBg + '!important;border-color:' + radioBorder + '!important;}' +
			'uni-radio .uni-radio-input.uni-radio-input-checked,uni-checkbox .uni-checkbox-input.uni-checkbox-input-checked{background-color:#007aff!important;border-color:#007aff!important;}' +
			'.uni-data-checkbox__text{color:' + optionTextColor + '!important;}' +
			'.uni-data-checkbox__text.uni-data-checkbox__text--disabled{color:#a8abb2!important;}'
	}
	// #endif
}

let listenersBound = false

function bindThemeListeners() {
	if (listenersBound) {
		return
	}
	listenersBound = true

	// #ifdef APP
	uni.onAppThemeChange((_result: AppThemeChangeResult) => {
		themeState.resolvedTheme = computeResolvedTheme(themeState.mode)
	})
	uni.onOsThemeChange((_result) => {
		if (themeState.mode === 'auto') {
			themeState.resolvedTheme = computeResolvedTheme('auto')
		}
	})
	// #endif

	// #ifndef APP
	// 仅在“跟随系统”模式下响应宿主主题变化，手动亮色/暗色不被宿主主题覆盖
	uni.onHostThemeChange((result) => {
		if (themeState.mode === 'auto' && (result.hostTheme === 'light' || result.hostTheme === 'dark')) {
			themeState.resolvedTheme = result.hostTheme
			applyChromeTheme(themeState.resolvedTheme)
		}
	})

	// 路由跳转与返回后重新同步一次导航栏与 tabBar 配色（非 tabBar 页调用 setTabBarStyle 会被宿主拒绝，待进入 tabBar 页由 onPageShow 兜底）
	const routeApis = ['navigateTo', 'redirectTo', 'reLaunch', 'switchTab', 'navigateBack']
	routeApis.forEach((api) => {
		uni.addInterceptor(api, {
			invoke() {
				setTimeout(() => applyChromeTheme(themeState.resolvedTheme), 80)
				setTimeout(() => applyChromeTheme(themeState.resolvedTheme), 320)
			},
			complete() {
				setTimeout(() => applyChromeTheme(themeState.resolvedTheme), 50)
			}
		} as AddInterceptorOptions)
	})
	// #endif
}

/**
 * 页面显示时同步原生导航栏与 tabBar 配色（仅 H5 / 小程序需要，App 由原生 setAppTheme 驱动）
 */
export function syncChromeTheme() {
	// #ifndef APP
	applyChromeTheme(themeState.resolvedTheme)
	// #endif
}

/**
 * 初始化主题：全平台恢复持久化偏好（默认跟随系统 auto）
 */
export function initTheme() {
	bindThemeListeners()
	const savedMode = readStoredMode()
	themeState.mode = savedMode
	themeState.resolvedTheme = computeResolvedTheme(savedMode)

	// #ifdef APP
	uni.setAppTheme({
		theme: savedMode,
		complete: () => {
			themeState.resolvedTheme = computeResolvedTheme(savedMode)
		}
	})
	// #endif

	// #ifndef APP
	applyChromeTheme(themeState.resolvedTheme)
	// onLaunch 阶段页面栈与 tabBar 实例尚未创建（setTabBarStyle 在空栈时会拒绝），待首页挂载后补同步
	setTimeout(() => applyChromeTheme(themeState.resolvedTheme), 150)
	setTimeout(() => applyChromeTheme(themeState.resolvedTheme), 500)
	// #endif
}

/**
 * 设置主题模式（App / H5 / 小程序均支持 light / dark / auto 独立切换与持久化）
 */
export function setThemeMode(mode: ThemeMode) {
	themeState.mode = mode
	uni.setStorageSync(THEME_STORAGE_KEY, mode)
	themeState.resolvedTheme = computeResolvedTheme(mode)

	// #ifdef APP
	uni.setAppTheme({
		theme: mode,
		complete: () => {
			themeState.resolvedTheme = computeResolvedTheme(themeState.mode)
		},
		fail: () => {
			toast('设置主题失败，请稍后重试')
		}
	})
	// #endif

	// #ifndef APP
	applyChromeTheme(themeState.resolvedTheme)
	// #endif
}
