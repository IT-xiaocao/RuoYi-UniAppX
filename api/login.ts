import request, { ApiResult } from '@/utils/request'

export type LoginParams = {
	username: string
	password: string
	code: string
	uuid: string
}

export type RegisterParams = {
	username: string
	password: string
	confirmPassword?: string
	code: string
	uuid: string
}

// 登录方法
export function login(username: string, password: string, code: string, uuid: string): Promise<ApiResult> {
	const data = {
		username,
		password,
		code,
		uuid
	}
	return request({
		url: '/login',
		headers: {
			isToken: false
		},
		method: 'POST',
		data
	})
}

// 注册方法
export function register(data: RegisterParams): Promise<ApiResult> {
	const payload: Record<string, any> = {
		username: data.username,
		password: data.password,
		confirmPassword: data.confirmPassword || '',
		code: data.code,
		uuid: data.uuid
	}
	return request({
		url: '/register',
		headers: {
			isToken: false
		},
		method: 'POST',
		data: payload
	})
}

// 获取用户详细信息
export function getInfo(): Promise<ApiResult> {
	return request({
		url: '/getInfo',
		method: 'GET'
	})
}

// 退出方法
export function logout(): Promise<ApiResult> {
	return request({
		url: '/logout',
		method: 'POST',
		silent: true
	})
}

// 获取验证码
export function getCodeImg(): Promise<ApiResult> {
	return request({
		url: '/captchaImage',
		headers: {
			isToken: false
		},
		method: 'GET',
		timeout: 20000,
		silent: true
	})
}
