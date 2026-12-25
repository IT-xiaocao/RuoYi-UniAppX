import request, { ApiResult } from '@/utils/request'

// 查询字典数据列表
export function listData(query?: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/dict/data/list',
		method: 'GET',
		params: query
	})
}

// 查询字典数据详细
export function getData(dictCode: string | number): Promise<ApiResult> {
	return request({
		url: `/system/dict/data/${dictCode}`,
		method: 'GET'
	})
}

// 根据字典类型查询字典数据信息
export function getDicts(dictType: string): Promise<ApiResult> {
	return request({
		url: `/system/dict/data/type/${dictType}`,
		method: 'GET'
	})
}

// 新增字典数据
export function addData(data: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/dict/data',
		method: 'POST',
		data
	})
}

// 修改字典数据
export function updateData(data: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/dict/data',
		method: 'PUT',
		data
	})
}

// 删除字典数据
export function delData(dictCode: string | number): Promise<ApiResult> {
	return request({
		url: `/system/dict/data/${dictCode}`,
		method: 'DELETE'
	})
}
