import manifest from './manifest.json'

export type AgreementItem = {
	title: string
	url: string
}

export type AppInfo = {
	name: string
	version: string
	logo: string
	site_url: string
	agreements: AgreementItem[]
}

export type AppConfig = {
	baseUrl: string
	appInfo: AppInfo
}

// 应用全局配置
const config: AppConfig = {
	baseUrl: 'https://vue.ruoyi.vip/prod-api',
	// baseUrl: 'http://localhost:8080',
	appInfo: {
		name: 'ruoyi-app',
		// 版本号直接取 manifest.json 的 versionName，避免多处硬编码不同步
		version: manifest.versionName,
		logo: '/static/logo.png',
		site_url: 'http://ruoyi.vip',
		agreements: [
			{
				title: '隐私政策',
				url: 'https://ruoyi.vip/protocol.html'
			},
			{
				title: '用户服务协议',
				url: 'https://ruoyi.vip/protocol.html'
			}
		]
	}
}

export default config
