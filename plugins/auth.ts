import { userState } from '@/store/modules/user'

function authPermission(permission: string): boolean {
	const allPermission = '*:*:*'
	const permissions = userState.permissions || []
	if (permission && permission.length > 0) {
		return permissions.some((item) => allPermission === item || item === permission)
	}
	return false
}

function authRole(role: string): boolean {
	const superAdmin = 'admin'
	const roles = userState.roles || []
	if (role && role.length > 0) {
		return roles.some((item) => superAdmin === item || item === role)
	}
	return false
}

export const auth = {
	hasPermi(permission: string): boolean {
		return authPermission(permission)
	},
	hasPermiOr(permissions: string[]): boolean {
		return permissions.some((item) => authPermission(item))
	},
	hasPermiAnd(permissions: string[]): boolean {
		return permissions.every((item) => authPermission(item))
	},
	hasRole(role: string): boolean {
		return authRole(role)
	},
	hasRoleOr(roles: string[]): boolean {
		return roles.some((item) => authRole(item))
	},
	hasRoleAnd(roles: string[]): boolean {
		return roles.every((item) => authRole(item))
	}
}

export default auth
