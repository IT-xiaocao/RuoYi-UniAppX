export function isPathMatch(pattern: string, path: string): boolean {
	const regexPattern = pattern
		.replace(/\*\*/g, '__DOUBLE_STAR__')
		.replace(/[.+?^${}()|[\]\\]/g, '\\$&')
		.replace(/\//g, '\\/')
		.replace(/\*/g, '[^\\/]*')
		.replace(/__DOUBLE_STAR__/g, '.*')
	return new RegExp(`^${regexPattern}$`).test(path)
}

export function isEmpty(value: any): boolean {
	return value === null || value === undefined || value === '' || value === 'undefined'
}

export function isHttp(url: string): boolean {
	return url.indexOf('http://') === 0 || url.indexOf('https://') === 0
}

export function isExternal(path: string): boolean {
	return /^(https?:|mailto:|tel:)/.test(path)
}

export function validUsername(str: string): boolean {
	return ['admin', 'editor'].indexOf(str.trim()) >= 0
}

export function validURL(url: string): boolean {
	return /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i.test(url)
}

export function validLowerCase(str: string): boolean {
	return /^[a-z]+$/.test(str)
}

export function validUpperCase(str: string): boolean {
	return /^[A-Z]+$/.test(str)
}

export function validAlphabets(str: string): boolean {
	return /^[A-Za-z]+$/.test(str)
}

export function validEmail(email: string): boolean {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function isString(str: any): boolean {
	return typeof str === 'string'
}

export function isArray(arg: any): boolean {
	return Array.isArray(arg)
}
