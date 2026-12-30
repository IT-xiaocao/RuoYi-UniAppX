import request, { ApiResult } from '@/utils/request'

// 分页查询参数配置列表
export function listConfig(query?: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/config/list',
		method: 'GET',
		params: query
	})
}

// 查询参数详情
export function getConfig(configId: string | number): Promise<ApiResult> {
	return request({
		url: `/system/config/${configId}`,
		method: 'GET'
	})
}

// 新增参数
export function addConfig(data: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/config',
		method: 'POST',
		data
	})
}

// 修改参数
export function updateConfig(data: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/config',
		method: 'PUT',
		data
	})
}

// 删除参数
export function delConfig(configIds: string | number): Promise<ApiResult> {
	return request({
		url: `/system/config/${configIds}`,
		method: 'DELETE'
	})
}

// 刷新参数缓存
export function refreshConfigCache(): Promise<ApiResult> {
	return request({
		url: '/system/config/refreshCache',
		method: 'DELETE'
	})
}
