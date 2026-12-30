/**
 * 富文本 HTML 规范化与清洗工具
 * 若依 PC 后台历史公告常含 <font color="#..."> 标签，Quill/uni-app x editor 的 html2delta 不识别 <font> 会导致整段丢失，
 * 因此统一在进入编辑器或 <rich-text> 前转换为标准 <span style="color:..."> 标签，防止保存时静默丢字。
 */
export function normalizeRichHtml(html: any): string {
	if (html === null || html === undefined || html === '') {
		return ''
	}
	let out = String(html)
	// 1. <font ...> -> <span ...>（合并 color / size 属性到 style）
	out = out.replace(/<font\b([^>]*)>/gi, (_m: string, attrs: string) => {
		const rawAttrs = String(attrs || '')
		const colorMatch = rawAttrs.match(/\bcolor\s*=\s*(["']?)([^"'\s>]+)\1/i)
		const color = colorMatch ? colorMatch[2] : ''
		const sizeMatch = rawAttrs.match(/\bsize\s*=\s*(["']?)(\d+)\1/i)
		const sizeMap: Record<string, string> = { '1': '12px', '2': '13px', '3': '15px', '4': '18px', '5': '22px', '6': '26px', '7': '32px' }
		const fontSize = sizeMatch && sizeMap[sizeMatch[2]] ? sizeMap[sizeMatch[2]] : ''

		const styleMatch = rawAttrs.match(/\bstyle\s*=\s*(["'])([\s\S]*?)\1/i)
		let style = styleMatch ? styleMatch[2].trim() : ''
		const appendStyle = (prop: string, val: string) => {
			if (val === '' || style.toLowerCase().indexOf(prop.toLowerCase() + ':') !== -1) return
			if (style !== '' && !style.endsWith(';')) {
				style += '; '
			} else if (style !== '') {
				style += ' '
			}
			style += `${prop}: ${val};`
		}
		appendStyle('color', color)
		appendStyle('font-size', fontSize)
		return style !== '' ? `<span style="${style}">` : '<span>'
	})
	out = out.replace(/<\/font>/gi, '</span>')
	return out
}

/**
 * 富文本是否包含实际可见内容（避免空段落标签如 <p><br></p> 绕过非空校验）
 */
export function hasRichContent(html: any): boolean {
	const normalized = normalizeRichHtml(html)
	if (normalized.trim() === '') return false
	const text = normalized
		.replace(/<script[\s\S]*?<\/script>/gi, '')
		.replace(/<[^>]*>/g, '')
		.replace(/&nbsp;/gi, ' ')
		.replace(/\s+/g, '')
	return text !== '' || /<img\b/i.test(normalized) || /<video\b/i.test(normalized)
}

/**
 * 清洗供 <rich-text> 展示的 HTML：去脚本标签、规范化 font 标签、图片自适应宽度
 */
export function sanitizeRichForDisplay(html: any): string {
	const normalized = normalizeRichHtml(html)
	if (!hasRichContent(normalized)) return ''
	return normalized
		.replace(/<script[\s\S]*?<\/script>/gi, '')
		.replace(/<img\b([^>]*)>/gi, (_match: string, attrs: string) => {
			const rawAttrs = String(attrs || '')
			const styleMatch = rawAttrs.match(/\bstyle\s*=\s*(["'])([\s\S]*?)\1/i)
			let cleanAttrs = rawAttrs
			if (styleMatch) {
				const oldStyle = styleMatch[2]
				const merged = `max-width:100%;height:auto;${oldStyle}`
				cleanAttrs = rawAttrs.replace(styleMatch[0], `style="${merged}"`)
				return `<img${cleanAttrs}>`
			}
			return `<img style="max-width:100%;height:auto;"${cleanAttrs}>`
		})
}
