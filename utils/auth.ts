const TokenKey = 'App-Token'

export function getToken(): string {
	const value = uni.getStorageSync(TokenKey)
	return typeof value === 'string' ? value : ''
}

export function setToken(token: string) {
	uni.setStorageSync(TokenKey, token)
}

export function removeToken() {
	uni.removeStorageSync(TokenKey)
}
