import App from './App.uvue'
import { createSSRApp } from 'vue'
import { setupPermissionInterceptors } from './permission'

export function createApp() {
	const app = createSSRApp(App)
	// 注册登录态路由拦截器（蒸汽模式不使用 globalProperties 挂载插件）
	setupPermissionInterceptors()
	return {
		app
	}
}
