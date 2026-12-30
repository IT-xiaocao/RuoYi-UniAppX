import request, { ApiResult } from '@/utils/request'

// 查询部门列表（返回扁平数组 res.data）
export function listDept(query?: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/dept/list',
		method: 'GET',
		params: query
	})
}

// 查询部门列表（排除指定部门及其全部子部门，用于修改上级部门）
export function excludeChildDept(deptId: string | number): Promise<ApiResult> {
	return request({
		url: `/system/dept/list/exclude/${deptId}`,
		method: 'GET'
	})
}

// 查询部门详情
export function getDept(deptId: string | number): Promise<ApiResult> {
	return request({
		url: `/system/dept/${deptId}`,
		method: 'GET'
	})
}

// 新增部门
export function addDept(data: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/dept',
		method: 'POST',
		data
	})
}

// 修改部门
export function updateDept(data: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/dept',
		method: 'PUT',
		data
	})
}

// 删除部门
export function delDept(deptId: string | number): Promise<ApiResult> {
	return request({
		url: `/system/dept/${deptId}`,
		method: 'DELETE'
	})
}
