import request, { ApiResult } from '@/utils/request'

// 分页查询通知公告列表
export function listNotice(query?: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/notice/list',
		method: 'GET',
		params: query
	})
}

// 查询公告详情
export function getNotice(noticeId: string | number): Promise<ApiResult> {
	return request({
		url: `/system/notice/${noticeId}`,
		method: 'GET'
	})
}

// 新增公告
export function addNotice(data: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/notice',
		method: 'POST',
		data
	})
}

// 修改公告
export function updateNotice(data: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/notice',
		method: 'PUT',
		data
	})
}

// 删除公告
export function delNotice(noticeIds: string | number): Promise<ApiResult> {
	return request({
		url: `/system/notice/${noticeIds}`,
		method: 'DELETE'
	})
}
