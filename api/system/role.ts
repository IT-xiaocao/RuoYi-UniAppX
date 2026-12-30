import request, { ApiResult } from '@/utils/request'

// 分页查询角色列表
export function listRole(query?: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/role/list',
		method: 'GET',
		params: query
	})
}

// 查询角色详细
export function getRole(roleId: string | number): Promise<ApiResult> {
	return request({
		url: `/system/role/${roleId}`,
		method: 'GET'
	})
}

// 新增角色（body 需含 menuIds 数组）
export function addRole(data: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/role',
		method: 'POST',
		data
	})
}

// 修改角色（后端先删后插角色菜单，必须携带完整 menuIds）
export function updateRole(data: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/role',
		method: 'PUT',
		data
	})
}

// 删除角色
export function delRole(roleIds: string | number): Promise<ApiResult> {
	return request({
		url: `/system/role/${roleIds}`,
		method: 'DELETE'
	})
}

// 角色状态修改（body: { roleId, status }）
export function changeRoleStatus(roleId: string | number, status: string): Promise<ApiResult> {
	return request({
		url: '/system/role/changeStatus',
		method: 'PUT',
		data: { roleId, status }
	})
}

// 修改角色数据权限（body: { roleId, dataScope, deptIds }）
export function updateRoleDataScope(data: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/role/dataScope',
		method: 'PUT',
		data
	})
}

// 加载角色菜单下拉树（返回 { checkedKeys, menus }）
export function roleMenuTreeselect(roleId: string | number): Promise<ApiResult> {
	return request({
		url: `/system/menu/roleMenuTreeselect/${roleId}`,
		method: 'GET'
	})
}

// 加载全部菜单下拉树（新增角色时使用）
export function menuTreeselect(): Promise<ApiResult> {
	return request({
		url: '/system/menu/treeselect',
		method: 'GET'
	})
}

// 加载角色部门下拉树（返回 { checkedKeys, depts }）
export function roleDeptTreeselect(roleId: string | number): Promise<ApiResult> {
	return request({
		url: `/system/role/deptTree/${roleId}`,
		method: 'GET'
	})
}
