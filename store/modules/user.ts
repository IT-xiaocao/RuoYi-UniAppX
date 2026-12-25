import config from '@/config'
import storage from '@/utils/storage'
import constant from '@/utils/constant'
import { isEmpty, isHttp } from '@/utils/validate'
import { login, logout, getInfo, LoginParams } from '@/api/login'
import { getToken, setToken, removeToken } from '@/utils/auth'
import { AUTH_EXPIRED_EVENT } from '@/utils/session'

export type UserState = {
	token: string
	id: string | number
	name: string
	avatar: string
	roles: string[]
	permissions: string[]
}

function readStoredString(key: string): string {
	const value = storage.get(key)
	if (typeof value === 'string') {
		return value
	}
	if (value !== undefined && value !== null) {
		return String(value)
	}
	return ''
}

function readStoredArray(key: string): string[] {
	const value = storage.get(key)
	if (Array.isArray(value)) {
		return value as string[]
	}
	if (typeof value === 'string' && value !== '') {
		try {
			const parsed = JSON.parse(value)
			if (Array.isArray(parsed)) {
				return parsed as string[]
			}
		} catch (e) {
			// 忽略非 JSON 字符串
		}
	}
	return []
}

const baseUrl = config.baseUrl

export const userState = reactive({
	token: getToken(),
	id: readStoredString(constant.id),
	name: readStoredString(constant.name),
	avatar: readStoredString(constant.avatar),
	roles: readStoredArray(constant.roles),
	permissions: readStoredArray(constant.permissions)
} as UserState)

function resetUserState() {
	userState.token = ''
	userState.id = ''
	userState.name = ''
	userState.avatar = ''
	userState.roles = []
	userState.permissions = []
}

uni.$on(AUTH_EXPIRED_EVENT, () => {
	resetUserState()
})

// 登录
export async function loginAction(userInfo: LoginParams): Promise<void> {
	const username = userInfo.username.trim()
	const res = await login(username, userInfo.password, userInfo.code, userInfo.uuid)
	if (!res.token) {
		throw new Error('登录响应缺少 token')
	}
	setToken(res.token)
	userState.token = res.token
}

// 获取用户信息
export async function getInfoAction() {
	const res = await getInfo()
	const user = (res.user != null && typeof res.user === 'object' ? res.user : {}) as Record<string, any>
	let avatar = typeof user.avatar === 'string' ? user.avatar : ''
	if (!isHttp(avatar)) {
		avatar = isEmpty(avatar) ? '/static/images/profile.jpg' : `${baseUrl}${avatar}`
	}
	const userid = user.userId != null ? (user.userId as string | number) : ''
	const username = typeof user.userName === 'string' ? user.userName : ''

	if (res.roles && res.roles.length > 0) {
		userState.roles = res.roles
		userState.permissions = res.permissions || []
	} else {
		userState.roles = ['ROLE_DEFAULT']
		userState.permissions = []
	}
	userState.id = userid
	userState.name = username
	userState.avatar = avatar

	storage.set(constant.id, userid)
	storage.set(constant.name, username)
	storage.set(constant.avatar, avatar)
	storage.set(constant.roles, userState.roles)
	storage.set(constant.permissions, userState.permissions)
	return res
}

export function setAvatarAction(avatar: string) {
	userState.avatar = avatar
	storage.set(constant.avatar, avatar)
}

// 退出系统：无论服务端退出接口是否成功，都清理本地登录态
export async function logoutAction(): Promise<void> {
	try {
		await logout()
	} catch (e) {
		// 忽略退出接口异常，确保本地可以退出
	}
	removeToken()
	storage.clean()
	resetUserState()
}

// 清理本地登录态并跳转登录页由 permission / 页面逻辑调用
export { resetUserState }

export default userState
