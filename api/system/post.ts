import request, { ApiResult } from '@/utils/request'

// 分页查询岗位列表
export function listPost(query?: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/post/list',
		method: 'GET',
		params: query
	})
}

// 查询岗位详情
export function getPost(postId: string | number): Promise<ApiResult> {
	return request({
		url: `/system/post/${postId}`,
		method: 'GET'
	})
}

// 新增岗位
export function addPost(data: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/post',
		method: 'POST',
		data
	})
}

// 修改岗位
export function updatePost(data: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/post',
		method: 'PUT',
		data
	})
}

// 删除岗位
export function delPost(postIds: string | number): Promise<ApiResult> {
	return request({
		url: `/system/post/${postIds}`,
		method: 'DELETE'
	})
}
