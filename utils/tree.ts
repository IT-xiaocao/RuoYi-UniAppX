export type TreeNode = Record<string, any>

export type TreeLevelOption = {
	label: string
	value: string | number
	level: number
}

/**
 * 将扁平列表组装为树结构（若依 /system/dept/list、/system/menu/list 均返回扁平数组）
 */
export function buildTree(list: TreeNode[], idKey = 'id', parentKey = 'parentId'): TreeNode[] {
	const map: Record<string, TreeNode> = {}
	const roots: TreeNode[] = []
	list.forEach((item) => {
		const key = String(item[idKey])
		map[key] = { ...item, children: [] }
	})
	Object.keys(map).forEach((key) => {
		const node = map[key]
		const pid = node[parentKey]
		const parent = pid !== null && pid !== undefined ? map[String(pid)] : undefined
		if (parent !== undefined && parent !== node && key !== String(pid)) {
			;(parent.children as TreeNode[]).push(node)
		} else {
			roots.push(node)
		}
	})
	return roots
}

/**
 * 已组装好的树（如 treeselect 返回的 {id, label, children}）直接拍平为可见节点
 * 返回项包含原节点全部字段 + 树形连线辅助字段：
 * - _key / _level / _hasChildren / _expanded
 * - _isLast：是否为同级最后一个节点（决定画 └ 还是 ├）
 * - _guides：祖先层级竖线标记数组（长度 level - 1，根节点为空数组），true 表示该层祖先下方还有兄弟需画贯通竖线 │
 */
export function flattenVisibleTree(
	source: TreeNode[],
	idKey: string,
	expandedKeys: string[],
	alreadyTree = false
): TreeNode[] {
	const expandedSet: Record<string, boolean> = {}
	expandedKeys.forEach((k) => {
		expandedSet[k] = true
	})
	const roots = alreadyTree ? source : buildTree(source, idKey, 'parentId')
	const result: TreeNode[] = []

	const walk = (nodes: TreeNode[], level: number, parentGuides: boolean[]) => {
		nodes.forEach((node, index) => {
			const children = Array.isArray(node.children) ? (node.children as TreeNode[]) : []
			const key = String(node[idKey])
			const expanded = expandedSet[key] === true
			const isLast = index === nodes.length - 1
			// 根节点本身不参与竖线延伸，其子节点（level 1）直接从自身分支列开始画线
			const guides = level === 0 ? [] : parentGuides
			const nextGuides = level === 0 ? [] : guides.concat(!isLast)
			result.push({
				...node,
				_key: key,
				_level: level,
				_hasChildren: children.length > 0,
				_expanded: expanded,
				_isLast: isLast,
				_guides: guides
			})
			if (children.length > 0 && expanded) {
				walk(children, level + 1, nextGuides)
			}
		})
	}
	walk(roots, 0, [])
	return result
}

/**
 * 转换为 <app-tree-select> 使用的带层级 level 的扁平选项列表
 * 自动兼容扁平数组（含 parentId 字段）或已组装好的树（含 children 字段）
 * excludeId 非空时自动排除该节点及其全部子孙（用于编辑时防止循环父子关系）
 */
export function treeToLevelOptions(
	source: TreeNode[],
	idKey: string,
	labelKey: string,
	parentKey = 'parentId',
	childrenKey = 'children',
	excludeId?: string | number | null
): TreeLevelOption[] {
	if (!Array.isArray(source) || source.length === 0) {
		return []
	}
	const isFlat = source[0][parentKey] !== undefined
	const roots = isFlat ? buildTree(source, idKey, parentKey) : source
	const options: TreeLevelOption[] = []
	const hasExclude = excludeId !== undefined && excludeId !== null && excludeId !== ''

	const walk = (nodes: TreeNode[], level: number, skipping: boolean) => {
		if (!Array.isArray(nodes)) {
			return
		}
		nodes.forEach((node) => {
			const skip = skipping || (hasExclude && String(node[idKey]) === String(excludeId))
			if (skip) {
				return
			}
			options.push({
				label: String(node[labelKey] != null ? node[labelKey] : ''),
				value: node[idKey] as string | number,
				level
			})
			if (Array.isArray(node[childrenKey]) && node[childrenKey].length > 0) {
				walk(node[childrenKey] as TreeNode[], level + 1, false)
			}
		})
	}
	walk(roots, 0, false)
	return options
}
