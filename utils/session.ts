import { removeToken } from './auth'
import storage from './storage'
import { showConfirm } from './common'
import { PAGE_PATHS } from './constant'

export const AUTH_EXPIRED_EVENT = 'app:auth-expired'

let prompting = false

/**
 * 会话失效统一处理：先清理本地凭据避免退出接口再次 401 死循环，再询问是否去登录
 */
export function handleAuthExpired() {
	removeToken()
	storage.clean()
	uni.$emit(AUTH_EXPIRED_EVENT)
	if (prompting) {
		return
	}
	prompting = true
	showConfirm('登录状态已过期，您可以继续留在该页面，或者重新登录?').then((confirmed) => {
		prompting = false
		if (confirmed) {
			uni.reLaunch({
				url: PAGE_PATHS.LOGIN
			})
		}
	})
}
