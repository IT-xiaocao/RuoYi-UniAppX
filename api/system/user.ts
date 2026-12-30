import upload, { uploadDataUrl, UploadOptions } from '@/utils/upload'
import request, { ApiResult } from '@/utils/request'

export type UserProfileForm = {
	nickName: string
	phonenumber: string
	email: string
	sex: string
	[key: string]: any
}

// 用户密码重置
export function updateUserPwd(oldPassword: string, newPassword: string): Promise<ApiResult> {
	return request({
		url: '/system/user/profile/updatePwd',
		method: 'PUT',
		data: {
			oldPassword,
			newPassword
		}
	})
}

// 查询用户个人信息
export function getUserProfile(): Promise<ApiResult> {
	return request({
		url: '/system/user/profile',
		method: 'GET'
	})
}

// 修改用户个人信息
export function updateUserProfile(data: UserProfileForm | Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/user/profile',
		method: 'PUT',
		data
	})
}

// 用户头像上传
export function uploadAvatar(filePath: string): Promise<ApiResult> {
	const options: UploadOptions = {
		url: '/system/user/profile/avatar',
		name: 'avatarfile',
		filePath
	}
	return upload(options)
}

// 上传裁剪后的头像 DataURL
export function uploadAvatarDataUrl(dataUrl: string): Promise<ApiResult> {
	return uploadDataUrl('/system/user/profile/avatar', 'avatarfile', dataUrl)
}

/* ---------------- 系统管理 - 用户管理（RuoYi-Vue SysUserController） ---------------- */

// 分页查询用户列表
export function listUser(query?: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/user/list',
		method: 'GET',
		params: query
	})
}

// 查询用户详情（userId 为空时请求 /system/user/ 获取新增所需的 roles/posts 下拉候选）
export function getUser(userId?: string | number): Promise<ApiResult> {
	const suffix = userId !== undefined && userId !== null && userId !== '' ? `/${userId}` : '/'
	return request({
		url: `/system/user${suffix}`,
		method: 'GET'
	})
}

// 新增用户（body 含 userName/nickName/password/deptId/roleIds/postIds 等）
export function addUser(data: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/user',
		method: 'POST',
		data
	})
}

// 修改用户（后端先删后插角色与岗位，必须携带完整 roleIds/postIds）
export function updateUser(data: Record<string, any>): Promise<ApiResult> {
	return request({
		url: '/system/user',
		method: 'PUT',
		data
	})
}

// 删除用户（支持单个或逗号分隔多个 userIds）
export function delUser(userIds: string | number): Promise<ApiResult> {
	return request({
		url: `/system/user/${userIds}`,
		method: 'DELETE'
	})
}

// 重置用户密码（body: { userId, password }）
export function resetUserPwd(userId: string | number, password: string): Promise<ApiResult> {
	return request({
		url: '/system/user/resetPwd',
		method: 'PUT',
		data: { userId, password }
	})
}

// 修改用户启用状态（body: { userId, status }）
export function changeUserStatus(userId: string | number, status: string): Promise<ApiResult> {
	return request({
		url: '/system/user/changeStatus',
		method: 'PUT',
		data: { userId, status }
	})
}

// 获取用户管理的部门下拉树（{id, label, children}）
export function userDeptTree(): Promise<ApiResult> {
	return request({
		url: '/system/user/deptTree',
		method: 'GET'
	})
}
