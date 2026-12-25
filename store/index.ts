import userState from './modules/user'
import { themeState } from './modules/theme'

/**
 * 兼容旧版 store.getters 语义的轻量只读聚合
 */
export const getters = {
	get token() {
		return userState.token
	},
	get avatar() {
		return userState.avatar
	},
	get id() {
		return userState.id
	},
	get name() {
		return userState.name
	},
	get roles() {
		return userState.roles
	},
	get permissions() {
		return userState.permissions
	}
}

const store = {
	userState,
	themeState,
	getters
}

export default store
