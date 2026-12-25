import { userState } from '@/store/modules/user'

/**
 * 字符权限校验
 */
export function checkPermi(value: string[]): boolean {
	if (value && Array.isArray(value) && value.length > 0) {
		const permissions = userState.permissions || []
		const allPermission = '*:*:*'
		return permissions.some((permission) => {
			return allPermission === permission || value.indexOf(permission) !== -1
		})
	}
	console.error("need permissions! Like checkPermi=['system:user:add','system:user:edit']")
	return false
}

/**
 * 角色权限校验
 */
export function checkRole(value: string[]): boolean {
	if (value && Array.isArray(value) && value.length > 0) {
		const roles = userState.roles || []
		const superAdmin = 'admin'
		return roles.some((role) => {
			return superAdmin === role || value.indexOf(role) !== -1
		})
	}
	console.error("need roles! Like checkRole=['admin','editor']")
	return false
}
