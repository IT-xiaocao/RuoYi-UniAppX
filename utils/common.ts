/**
 * 显示消息提示
 */
export function toast(content: string) {
	uni.showToast({
		icon: 'none',
		title: content
	})
}

/**
 * 显示确认弹窗，resolve 布尔值表示是否点击确定
 */
export function showConfirm(content: string, title = '提示'): Promise<boolean> {
	return new Promise((resolve) => {
		uni.showModal({
			title,
			content,
			cancelText: '取消',
			confirmText: '确定',
			success: (res) => {
				resolve(res.confirm)
			},
			fail: () => {
				resolve(false)
			}
		})
	})
}

/**
 * GET 查询参数序列化，支持一层对象展开为 key[subKey]
 */
export function tansParams(params?: Record<string, any> | null): string {
	if (params == null) {
		return ''
	}
	const parts: string[] = []
	Object.keys(params).forEach((propName) => {
		const value = params[propName]
		if (value === null || value === undefined || value === '') {
			return
		}
		if (typeof value === 'object' && !Array.isArray(value)) {
			const nested = value as Record<string, any>
			Object.keys(nested).forEach((key) => {
				const subValue = nested[key]
				if (subValue !== null && subValue !== undefined && subValue !== '') {
					parts.push(`${encodeURIComponent(`${propName}[${key}]`)}=${encodeURIComponent(String(subValue))}`)
				}
			})
		} else {
			parts.push(`${encodeURIComponent(propName)}=${encodeURIComponent(String(value))}`)
		}
	})
	return parts.join('&')
}

export function safeDecode(value: string): string {
	try {
		return decodeURIComponent(value)
	} catch (e) {
		return value
	}
}

export function normalizeNetworkError(errMsg?: string, errCode?: number): string {
	const message = errMsg || ''
	if (message.indexOf('timeout') !== -1 || errCode === 5) {
		return '系统接口请求超时'
	}
	if (message.indexOf('Network Error') !== -1 || errCode === 600003) {
		return '后端接口连接异常'
	}
	if (message.indexOf('Request failed with status code') !== -1) {
		return `系统接口${message.slice(-3)}异常`
	}
	return message || '后端接口连接异常'
}
