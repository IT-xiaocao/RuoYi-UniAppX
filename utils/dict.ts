import { getDicts } from '@/api/system/dict/data'

export type PickerOption = {
	label: string
	value: string | number
	listClass?: string
}

// 模块级字典缓存（含在途 Promise 去重），多个标签/下拉同时引用同一字典只发一次请求
const dictCache: Record<string, PickerOption[]> = {}
const dictPending: Record<string, Promise<PickerOption[]>> = {}

/**
 * 将后端字典项（dictLabel/dictValue/listClass）或普通 {label,value} 统一转为标准选项
 */
export function normalizeOptions(rawList: any[]): PickerOption[] {
	if (!Array.isArray(rawList)) {
		return []
	}
	return rawList.map((item) => {
		if (item == null || typeof item !== 'object') {
			return { label: String(item ?? ''), value: String(item ?? '') }
		}
		const label = item.label !== undefined ? item.label : (item.dictLabel !== undefined ? item.dictLabel : item.text)
		const value = item.value !== undefined ? item.value : (item.dictValue !== undefined ? item.dictValue : item.value)
		return {
			label: String(label ?? ''),
			value: (typeof value === 'number' ? value : String(value ?? '')) as string | number,
			listClass: typeof item.listClass === 'string' ? item.listClass : ''
		}
	})
}

/**
 * 按字典类型加载字典数据（自动缓存）
 */
export function loadDictOptions(dictType: string): Promise<PickerOption[]> {
	if (dictCache[dictType] !== undefined) {
		return Promise.resolve(dictCache[dictType])
	}
	if (dictPending[dictType] !== undefined) {
		return dictPending[dictType]
	}
	dictPending[dictType] = getDicts(dictType).then((res) => {
		const options = normalizeOptions(res.data || [])
		dictCache[dictType] = options
		delete dictPending[dictType]
		return options
	}).catch((err) => {
		delete dictPending[dictType]
		throw err
	})
	return dictPending[dictType]
}

/**
 * 清理字典缓存（字典数据新增/修改/删除/刷新缓存后调用）
 */
export function clearDictCache(dictType?: string) {
	if (dictType) {
		delete dictCache[dictType]
	} else {
		Object.keys(dictCache).forEach((key) => delete dictCache[key])
	}
}

/**
 * 根据 value 查找选项 label（字符串宽松比对，兼容 '0' 与 0）
 */
export function optionLabel(options: PickerOption[], value: string | number | null | undefined): string {
	if (value === null || value === undefined || value === '') {
		return ''
	}
	const matched = options.find((item) => String(item.value) === String(value))
	return matched ? matched.label : String(value)
}

// 通用静态选项（无需额外请求字典接口即可用于筛选与表单）
export const NORMAL_STATUS_OPTIONS: PickerOption[] = [
	{ label: '正常', value: '0', listClass: 'success' },
	{ label: '停用', value: '1', listClass: 'danger' }
]

export const NOTICE_TYPE_OPTIONS: PickerOption[] = [
	{ label: '通知', value: '1', listClass: 'warning' },
	{ label: '公告', value: '2', listClass: 'success' }
]

export const NOTICE_STATUS_OPTIONS: PickerOption[] = [
	{ label: '正常', value: '0', listClass: 'success' },
	{ label: '关闭', value: '1', listClass: 'info' }
]

export const CONFIG_TYPE_OPTIONS: PickerOption[] = [
	{ label: '是', value: 'Y', listClass: 'success' },
	{ label: '否', value: 'N', listClass: 'info' }
]

export const MENU_TYPE_OPTIONS: PickerOption[] = [
	{ label: '目录', value: 'M', listClass: 'warning' },
	{ label: '菜单', value: 'C', listClass: 'primary' },
	{ label: '按钮', value: 'F', listClass: 'info' }
]

export const VISIBLE_OPTIONS: PickerOption[] = [
	{ label: '显示', value: '0', listClass: 'success' },
	{ label: '隐藏', value: '1', listClass: 'danger' }
]

export const DATA_SCOPE_OPTIONS: PickerOption[] = [
	{ label: '全部数据权限', value: '1' },
	{ label: '自定数据权限', value: '2' },
	{ label: '本部门数据权限', value: '3' },
	{ label: '本部门及以下数据权限', value: '4' },
	{ label: '仅本人数据权限', value: '5' }
]

export const OPER_BUSINESS_TYPE_OPTIONS: Record<string, string> = {
	'0': '其它',
	'1': '新增',
	'2': '修改',
	'3': '删除',
	'4': '授权',
	'5': '导出',
	'6': '导入',
	'7': '强退',
	'8': '生成代码',
	'9': '清空数据'
}
