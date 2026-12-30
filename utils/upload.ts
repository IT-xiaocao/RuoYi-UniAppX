import config from '@/config'
import { resolveErrorMessage } from '@/utils/errorCode'
import { normalizeNetworkError, tansParams, toast } from '@/utils/common'
import { handleAuthExpired } from '@/utils/session'
import { ApiResult, buildRequestHeaders, parseBusinessCode, resolveRequestUrl } from '@/utils/request'

export type UploadOptions = {
	url: string
	filePath?: string
	name?: string
	params?: Record<string, any>
	formData?: Record<string, any>
	headers?: Record<string, any>
	header?: Record<string, any>
	baseUrl?: string
	timeout?: number
	silent?: boolean
}

type UploadTaskPayload = {
	url: string
	header: Record<string, any>
	name?: string
	filePath?: string
	files?: UploadFileOptionFiles[]
	formData?: Record<string, any>
	timeout: number
}

function executeUpload(payload: UploadTaskPayload, silent: boolean, resolve: (value: ApiResult) => void, reject: (reason?: any) => void) {
	const task = uni.uploadFile({
		url: payload.url,
		header: payload.header,
		name: payload.name,
		filePath: payload.filePath,
		files: payload.files,
		formData: payload.formData,
		timeout: payload.timeout,
		success: (res) => {
			let body: Record<string, any> = {}
			try {
				const parsed = JSON.parse(res.data)
				if (parsed != null && typeof parsed === 'object') {
					body = parsed as Record<string, any>
				}
			} catch (e) {
				if (!silent) {
					toast('服务器响应数据解析失败')
				}
				reject(e)
				return
			}
			const code = parseBusinessCode(body, res.statusCode)
			if (code === 200 && res.statusCode >= 200 && res.statusCode < 300) {
				resolve(body)
				return
			}
			if (code === 401) {
				handleAuthExpired()
				reject(new Error('无效的会话，或者会话已过期，请重新登录。'))
				return
			}
			const message = resolveErrorMessage(code, body.msg)
			if (!silent) {
				toast(message)
			}
			reject(new Error(message))
		},
		fail: (err) => {
			const message = normalizeNetworkError(err.errMsg, err.errCode)
			if (!silent) {
				toast(message)
			}
			reject(err)
		}
	})
	// 保留任务句柄引用以便运行期调试，iOS complete 后由框架自动释放
	void task
}

/**
 * 本地文件路径上传
 */
const upload = (options: UploadOptions): Promise<ApiResult> => {
	let targetUrl = resolveRequestUrl(options.url, options.baseUrl)
	if (options.params != null) {
		const query = tansParams(options.params)
		if (query !== '') {
			targetUrl += `?${query}`
		}
	}
	const header = buildRequestHeaders(options.headers, options.header)
	return new Promise<ApiResult>((resolve, reject) => {
		executeUpload({
			url: targetUrl,
			header,
			filePath: options.filePath,
			name: options.name || 'file',
			timeout: options.timeout || 10000
		}, options.silent === true, resolve, reject)
	})
}

/**
 * 将 Canvas toDataURL 结果按平台转成可上传的数据并提交 multipart/form-data
 */
export function uploadDataUrl(url: string, name: string, dataUrl: string, headers?: Record<string, any>): Promise<ApiResult> {
	const header = buildRequestHeaders(headers, undefined)
	const targetUrl = resolveRequestUrl(url)
	const commaIndex = dataUrl.indexOf(',')
	const base64 = commaIndex >= 0 ? dataUrl.slice(commaIndex + 1) : dataUrl

	return new Promise<ApiResult>((resolve, reject) => {
		// #ifdef WEB
		try {
			const binary = atob(base64)
			const bytes = new Uint8Array(binary.length)
			for (let i = 0; i < binary.length; i++) {
				bytes[i] = binary.charCodeAt(i)
			}
			const blob = new Blob([bytes], { type: 'image/jpeg' })
			executeUpload({
				url: targetUrl,
				header,
				files: [{
					name,
					uri: '',
					file: blob
				}],
				timeout: 20000
			}, false, resolve, reject)
		} catch (e) {
			toast('图片数据转换失败')
			reject(e)
		}
		// #endif

		// #ifndef WEB
		const tempFilePath = `${uni.env.USER_DATA_PATH}/ruoyi_avatar_${Date.now()}.jpg`
		uni.getFileSystemManager().writeFile({
			filePath: tempFilePath,
			data: base64,
			encoding: 'base64',
			success: () => {
				executeUpload({
					url: targetUrl,
					header,
					filePath: tempFilePath,
					name,
					timeout: 20000
				}, false, resolve, reject)
			},
			fail: (err) => {
				toast('裁剪图片保存失败')
				reject(err)
			}
		})
		// #endif
	})
}

/**
 * 富文本正文插图通用上传：上传到若依 /common/upload 接口并返回可写入 HTML 的可访问图片 URL
 */
export function uploadEditorImage(filePath: string): Promise<string> {
	return upload({ url: '/common/upload', filePath, name: 'file', timeout: 30000 }).then((res) => {
		const fileName = res.fileName ? String(res.fileName) : ''
		const rawUrl = fileName !== '' ? fileName : (res.url ? String(res.url) : '')
		if (rawUrl === '') {
			throw new Error('上传成功但未返回图片地址')
		}
		if (rawUrl.indexOf('http://') === 0 || rawUrl.indexOf('https://') === 0) {
			// 后端返回完整绝对地址时优先使用返回的 url（若 fileName 为相对路径则优先走同一 baseUrl 拼接保证可达）
			const urlField = res.url ? String(res.url) : rawUrl
			return urlField.indexOf('http') === 0 ? urlField : `${config.baseUrl}${urlField}`
		}
		// 相对路径（如 /profile/upload/...）：沿用与业务接口相同的 baseUrl（含 /prod-api 前缀或 H5 代理前缀），与 PC 端若依一致
		const base = config.baseUrl.replace(/\/+$/, '')
		return `${base}${rawUrl.startsWith('/') ? rawUrl : '/' + rawUrl}`
	})
}

export default upload
