import { getToken } from '@/utils/auth'
import { PAGE_PATHS } from '@/utils/constant'

const loginPage = PAGE_PATHS.LOGIN
const registerPage = PAGE_PATHS.REGISTER
const homePage = PAGE_PATHS.HOME

// 页面白名单（不包含前导 domain，仅匹配 pathname）
const whiteList = [
	loginPage,
	registerPage,
	PAGE_PATHS.WEBVIEW,
	'/uni_modules/uni-link-x/pages/link-webview'
]

function checkWhite(url: string): boolean {
	const path = url.split('?')[0]
	return whiteList.indexOf(path) !== -1
}

let redirectTimer: any = null

function scheduleRelaunch(target: string) {
	if (redirectTimer !== null) {
		return
	}
	redirectTimer = setTimeout(() => {
		redirectTimer = null
		uni.reLaunch({
			url: target
		})
	}, 0)
}

export function ensureAuthenticatedPage() {
	if (!getToken()) {
		scheduleRelaunch(loginPage)
		return false
	}
	return true
}

let interceptorsInstalled = false

/**
 * 页面跳转验证拦截器（uni-app x 蒸汽模式支持 navigateTo/redirectTo/reLaunch/switchTab 拦截）
 */
export function setupPermissionInterceptors() {
	if (interceptorsInstalled) {
		return
	}
	interceptorsInstalled = true

	const methods = ['navigateTo', 'redirectTo', 'reLaunch', 'switchTab']
	methods.forEach((name) => {
		uni.addInterceptor(name, {
			invoke(options: any) {
				const url = typeof options?.url === 'string' ? options.url : ''
				if (getToken()) {
					const path = url.split('?')[0]
					if (path === loginPage || path === registerPage) {
						scheduleRelaunch(homePage)
						return false
					}
					return true
				}
				if (checkWhite(url)) {
					return true
				}
				scheduleRelaunch(loginPage)
				return false
			},
			fail(err: any) {
				console.log('route interceptor error', err)
			}
		} as AddInterceptorOptions)
	})
}

export default setupPermissionInterceptors
