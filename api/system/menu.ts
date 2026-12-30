import request, { ApiResult } from '@/utils/request'

// 查询菜单列表（返回扁平数组 res.data）
export function listMenu(query?: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/menu/list',
		method: 'GET',
		params: query
	})
}

// 查询菜单详情
export function getMenu(menuId: string | number): Promise<ApiResult> {
	return request({
		url: `/system/menu/${menuId}`,
		method: 'GET'
	})
}

// 新增菜单
export function addMenu(data: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/menu',
		method: 'POST',
		data
	})
}

// 修改菜单
export function updateMenu(data: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/menu',
		method: 'PUT',
		data
	})
}

// 删除菜单
export function delMenu(menuId: string | number): Promise<ApiResult> {
	return request({
		url: `/system/menu/${menuId}`,
		method: 'DELETE'
	})
}
