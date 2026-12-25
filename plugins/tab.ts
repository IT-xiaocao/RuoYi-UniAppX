/**
 * 页签与路由跳转封装（蒸汽模式通过模块导入使用，不挂载 globalProperties）
 */
export const tab = {
	reLaunch(url: string) {
		return uni.reLaunch({ url })
	},
	switchTab(url: string) {
		return uni.switchTab({ url })
	},
	redirectTo(url: string) {
		return uni.redirectTo({ url })
	},
	navigateTo(url: string) {
		return uni.navigateTo({ url })
	},
	navigateBack(delta = 1) {
		return uni.navigateBack({ delta })
	}
}

export default tab
