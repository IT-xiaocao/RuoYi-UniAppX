import request, { ApiResult } from '@/utils/request'

// 分页查询登录日志
export function listLogininfor(query?: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/monitor/logininfor/list',
		method: 'GET',
		params: query
	})
}

// 删除登录日志
export function delLogininfor(infoIds: string | number): Promise<ApiResult> {
	return request({
		url: `/monitor/logininfor/${infoIds}`,
		method: 'DELETE'
	})
}

// 清空登录日志
export function cleanLogininfor(): Promise<ApiResult> {
	return request({
		url: '/monitor/logininfor/clean',
		method: 'DELETE'
	})
}

// 解锁被锁定的登录账号
export function unlockLogininfor(userName: string): Promise<ApiResult> {
	return request({
		url: `/monitor/logininfor/unlock/${encodeURIComponent(userName)}`,
		method: 'GET'
	})
}

// 分页查询操作日志
export function listOperlog(query?: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/monitor/operlog/list',
		method: 'GET',
		params: query
	})
}

// 删除操作日志
export function delOperlog(operIds: string | number): Promise<ApiResult> {
	return request({
		url: `/monitor/operlog/${operIds}`,
		method: 'DELETE'
	})
}

// 清空操作日志
export function cleanOperlog(): Promise<ApiResult> {
	return request({
		url: '/monitor/operlog/clean',
		method: 'DELETE'
	})
}
