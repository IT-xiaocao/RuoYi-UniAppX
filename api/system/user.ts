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
