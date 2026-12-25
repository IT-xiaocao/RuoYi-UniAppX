import constant from './constant'

const storageKey = 'storage_data'
const storageNodeKeys = [
	constant.avatar,
	constant.id,
	constant.name,
	constant.roles,
	constant.permissions
]

function readStorageData(): Record<string, any> {
	const raw = uni.getStorageSync(storageKey)
	if (raw != null && typeof raw === 'object') {
		return raw as Record<string, any>
	}
	return {}
}

const storage = {
	set(key: string, value: any) {
		if (storageNodeKeys.indexOf(key) === -1) {
			return
		}
		const data = readStorageData()
		data[key] = value
		uni.setStorageSync(storageKey, data)
	},
	get(key: string): any {
		const data = readStorageData()
		const value = data[key]
		return value === undefined || value === null ? '' : value
	},
	remove(key: string) {
		const data = readStorageData()
		delete data[key]
		uni.setStorageSync(storageKey, data)
	},
	clean() {
		uni.removeStorageSync(storageKey)
	}
}

export default storage
