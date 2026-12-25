import request, { ApiResult } from '@/utils/request'

// 查询字典类型列表
export function listType(query?: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/dict/type/list',
		method: 'GET',
		params: query
	})
}

// 查询字典类型详细
export function getType(dictId: string | number): Promise<ApiResult> {
	return request({
		url: `/system/dict/type/${dictId}`,
		method: 'GET'
	})
}

// 新增字典类型
export function addType(data: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/dict/type',
		method: 'POST',
		data
	})
}

// 修改字典类型
export function updateType(data: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/dict/type',
		method: 'PUT',
		data
	})
}

// 删除字典类型
export function delType(dictId: string | number): Promise<ApiResult> {
	return request({
		url: `/system/dict/type/${dictId}`,
		method: 'DELETE'
	})
}

// 刷新字典缓存
export function refreshCache(): Promise<ApiResult> {
	return request({
		url: '/system/dict/type/refreshCache',
		method: 'DELETE'
	})
}

// 获取字典选择框列表
export function optionselect(): Promise<ApiResult> {
	return request({
		url: '/system/dict/type/optionselect',
		method: 'GET'
	})
}
