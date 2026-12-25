const errorCode: Record<string, string> = {
	'401': '认证失败，无法访问系统资源',
	'403': '当前操作没有权限',
	'404': '访问资源不存在',
	'500': '服务器内部错误，请稍后再试',
	'default': '系统未知错误，请反馈给管理员'
}

export function resolveErrorMessage(code: number | string, serverMsg?: string): string {
	const key = String(code)
	const mapped = errorCode[key]
	if (serverMsg != null && serverMsg !== '' && key !== '401') {
		return serverMsg
	}
	return mapped || serverMsg || errorCode['default']
}

export default errorCode
