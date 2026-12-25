export type ToastOption = {
	title: string
	icon?: 'success' | 'error' | 'fail' | 'exception' | 'loading' | 'none'
	duration?: number
	position?: 'top' | 'center' | 'bottom'
	mask?: boolean
}

export const modal = {
	msg(content: string) {
		uni.showToast({
			title: content,
			icon: 'none'
		})
	},
	msgError(content: string) {
		uni.showToast({
			title: content,
			icon: 'none',
			duration: 2500
		})
	},
	msgSuccess(content: string) {
		uni.showToast({
			title: content,
			icon: 'success'
		})
	},
	hideMsg() {
		uni.hideToast()
	},
	alert(content: string, title = '系统提示') {
		try {
			uni.hideToast()
		} catch (e) {}
		uni.showModal({
			title,
			content,
			showCancel: false
		})
	},
	/**
	 * 点击确定时 resolve，点击取消不触发后续 then（与旧版 $modal.confirm 语义一致）
	 */
	confirm(content: string, title = '系统提示'): Promise<boolean> {
		try {
			uni.hideToast()
		} catch (e) {}
		return new Promise((resolve) => {
			uni.showModal({
				title,
				content,
				cancelText: '取消',
				confirmText: '确定',
				success: (res) => {
					if (res.confirm) {
						resolve(true)
					}
				}
			})
		})
	},
	showToast(option: string | ToastOption) {
		if (typeof option === 'string') {
			uni.showToast({
				title: option,
				icon: 'none',
				duration: 2500
			})
		} else {
			uni.showToast({
				title: option.title,
				icon: option.icon || 'none',
				duration: option.duration || 1500,
				position: option.position || 'bottom',
				mask: option.mask
			})
		}
	},
	loading(content: string) {
		uni.showLoading({
			title: content,
			mask: true
		})
	},
	closeLoading() {
		try {
			uni.hideLoading()
		} catch (e) {
			console.log(e)
		}
	}
}

export default modal
