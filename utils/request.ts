import config from '@/config'
import { getToken } from '@/utils/auth'
import { resolveErrorMessage } from '@/utils/errorCode'
import { normalizeNetworkError, tansParams, toast } from '@/utils/common'
import { handleAuthExpired } from '@/utils/session'

export type ApiResult = {
	code?: number
	msg?: string
	data?: any
	token?: string
	user?: any
	roles?: string[]
	permissions?: string[]
	captchaEnabled?: boolean
	img?: string
	uuid?: string
	imgUrl?: string
	roleGroup?: string
	postGroup?: string
	rows?: any[]
	total?: number
	[key: string]: any
}

export type RequestOptions = {
	url: string
	method?: string
	data?: Record<string, any>
	params?: Record<string, any>
	headers?: Record<string, any>
	header?: Record<string, any>
	baseUrl?: string
	timeout?: number
	silent?: boolean
}

const DEFAULT_TIMEOUT = 10000

export function buildRequestHeaders(headers?: Record<string, any>, header?: Record<string, any>, withToken = true): Record<string, any> {
	const result: Record<string, any> = {}
	if (header != null) {
		Object.keys(header).forEach((key) => {
			if (key !== 'isToken') {
				result[key] = header[key]
			}
		})
	}
	if (headers != null) {
		Object.keys(headers).forEach((key) => {
			if (key !== 'isToken') {
				result[key] = headers[key]
			}
		})
	}
	const noToken = headers?.isToken === false || header?.isToken === false || !withToken
	const token = getToken()
	if (token !== '' && !noToken) {
		result['Authorization'] = `Bearer ${token}`
	}
	return result
}

export function resolveRequestUrl(path: string, base?: string): string {
	if (path.indexOf('http://') === 0 || path.indexOf('https://') === 0) {
		return path
	}
	const root = base || config.baseUrl
	return `${root}${path}`
}

export function parseBusinessCode(body: Record<string, any>, statusCode: number): number {
	if (body.code !== undefined && body.code !== null && body.code !== '') {
		return Number(body.code)
	}
	return statusCode >= 200 && statusCode < 300 ? 200 : statusCode
}

/**
 * 基于 uni.request 回调的统一请求封装（uni-app x App 端不支持 uni.request Promise 返回值）
 */
const request = (options: RequestOptions): Promise<ApiResult> => {
	const methodText = (options.method || 'GET').toUpperCase()
	const isNoToken = options.headers?.isToken === false || options.header?.isToken === false
	let fullUrl = resolveRequestUrl(options.url, options.baseUrl)
	if (options.params != null) {
		const query = tansParams(options.params)
		if (query !== '') {
			fullUrl += (fullUrl.indexOf('?') === -1 ? '?' : '&') + query
		}
	}
	const header = buildRequestHeaders(options.headers, options.header, !isNoToken)

	return new Promise<ApiResult>((resolve, reject) => {
		uni.request({
			url: fullUrl,
			method: methodText as RequestMethod,
			data: options.data,
			header: header,
			timeout: options.timeout || DEFAULT_TIMEOUT,
			dataType: 'json',
			success: (res) => {
				const raw = res.data
				const body: Record<string, any> = raw != null && typeof raw === 'object' ? (raw as Record<string, any>) : {}
				const code = parseBusinessCode(body, res.statusCode)
				if (code === 200 && res.statusCode >= 200 && res.statusCode < 300) {
					resolve(body)
					return
				}
				if (code === 401) {
					if (!isNoToken) {
						handleAuthExpired()
					}
					reject(new Error('无效的会话，或者会话已过期，请重新登录。'))
					return
				}
				const message = resolveErrorMessage(code, body.msg)
				if (!options.silent) {
					toast(message)
				}
				reject(new Error(message))
			},
			fail: (err) => {
				const message = normalizeNetworkError(err.errMsg, err.errCode)
				if (!options.silent) {
					toast(message)
				}
				reject(err)
			}
		})
	})
}

export default request
