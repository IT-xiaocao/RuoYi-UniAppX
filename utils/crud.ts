import { ApiResult } from '@/utils/request'

export type CrudPageOptions = {
	fetchList: (params: Record<string, any>) => Promise<ApiResult>
	// 返回当前筛选条件（不含 pageNum / pageSize）
	buildParams: () => Record<string, any>
	pageSize?: number
}

/**
 * 若依分页列表（TableDataInfo: { rows, total }）通用状态与加载逻辑封装
 * 配合 <app-paging-list> 组件实现下拉刷新、触底加载、空态重试、保存后原地无闪烁刷新
 */
export function useCrudPage(options: CrudPageOptions) {
	const rows = ref<any[]>([])
	const total = ref(0)
	const pageNum = ref(1)
	const pageSize = options.pageSize || 10
	const loading = ref(false)
	const refreshing = ref(false)
	const loadingMore = ref(false)
	const finished = ref(false)
	const errorText = ref('')

	// 条件查询 / 重新加载第一页（下拉刷新 fromPullDown = true 时不遮罩整页）
	const refresh = async (fromPullDown = false) => {
		if (loading.value || loadingMore.value) {
			return
		}
		if (fromPullDown) {
			refreshing.value = true
		} else {
			loading.value = true
		}
		errorText.value = ''
		try {
			const params = { ...options.buildParams(), pageNum: 1, pageSize }
			const res = await options.fetchList(params)
			const list = Array.isArray(res.rows) ? res.rows : []
			rows.value = list
			total.value = Number(res.total != null ? res.total : list.length)
			pageNum.value = 1
			finished.value = list.length < pageSize || list.length >= total.value
		} catch (e) {
			errorText.value = '加载失败，请检查网络或当前账号接口权限后重试'
			finished.value = true
		} finally {
			loading.value = false
			refreshing.value = false
		}
	}

	const loadMore = async () => {
		if (loading.value || refreshing.value || loadingMore.value || finished.value) {
			return
		}
		loadingMore.value = true
		try {
			const nextPage = pageNum.value + 1
			const res = await options.fetchList({ ...options.buildParams(), pageNum: nextPage, pageSize })
			const list = Array.isArray(res.rows) ? res.rows : []
			rows.value = rows.value.concat(list)
			total.value = Number(res.total != null ? res.total : rows.value.length)
			pageNum.value = nextPage
			finished.value = list.length < pageSize || rows.value.length >= total.value
		} catch (e) {
			// 触底失败保留“点击加载更多”入口供手动重试
		} finally {
			loadingMore.value = false
		}
	}

	// 新增/编辑/删除后静默刷新已加载区域，避免整页闪烁与滚动位置跳动
	const reloadCurrent = async () => {
		const size = Math.max(pageSize, pageNum.value * pageSize)
		try {
			const res = await options.fetchList({ ...options.buildParams(), pageNum: 1, pageSize: size })
			const list = Array.isArray(res.rows) ? res.rows : []
			rows.value = list
			total.value = Number(res.total != null ? res.total : list.length)
			finished.value = list.length < size || list.length >= total.value
		} catch (e) {}
	}

	return {
		rows,
		total,
		loading,
		refreshing,
		loadingMore,
		finished,
		errorText,
		refresh,
		loadMore,
		reloadCurrent
	}
}
