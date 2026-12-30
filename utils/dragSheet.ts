/**
 * 半屏底部弹层（参考官方 hello-uni-app-x draggable-half-modal 实现思路）
 * - 面板常驻挂载（visibility 控制显隐），关闭时停留在屏幕外 top = windowHeight，绝不每次 v-if 重建
 * - 打开/关闭只切换 top（cubic-bezier 减速上滑 / ease-in 加速滑出）与遮罩 opacity，100% 每次都有动画不闪屏
 * - 拖拽直接操作 UniElement.style.setProperty 跟手（不经 Vue 重渲染），内部 scroll-view 滚到顶时继续下拉自动接管为拖拽弹窗
 * - 接入全局弹层栈 handleSheetBackPress，支持系统返回键优先关闭最上层弹窗而非返回上一页
 */
import { onMounted, onUnmounted, ref, watch } from 'vue'

type SheetStackEntry = {
	id: number
	isOpen: () => boolean
	close: () => void
}

const sheetStack: SheetStackEntry[] = []
let nextSheetId = 1
let lastBackHandledAt = 0
let lastBackHandledResult = false

const removeSheetFromStack = (id: number) => {
	const idx = sheetStack.findIndex((e) => e.id === id)
	if (idx >= 0) {
		sheetStack.splice(idx, 1)
	}
}

/**
 * 页面所有 onBackPress 回调统一调用此方法：
 * 运行时会把所有监听器执行一遍再 .some(ret => ret === true)，
 * 因此用 300ms 窗口去重保证同一次物理返回只关闭栈顶一层弹窗。
 */
/**
 * 将非 useDragClose 的自定义弹层（如富文本全屏编辑层）注册进同一个全局返回键栈，
 * 返回注销函数供关闭/卸载时调用，保证返回键按“后进先出”逐层关闭。
 */
export function pushBackOverlay(isOpen: () => boolean, close: () => void): () => void {
	const id = nextSheetId++
	removeSheetFromStack(id)
	sheetStack.push({
		id,
		isOpen,
		close
	})
	return () => {
		removeSheetFromStack(id)
	}
}

export function handleSheetBackPress(): boolean {
	const now = Date.now()
	if (now - lastBackHandledAt < 300) {
		return lastBackHandledResult
	}
	for (let i = sheetStack.length - 1; i >= 0; i--) {
		const entry = sheetStack[i]
		if (entry.isOpen()) {
			entry.close()
			lastBackHandledAt = now
			lastBackHandledResult = true
			return true
		}
		removeSheetFromStack(entry.id)
	}
	lastBackHandledAt = now
	lastBackHandledResult = false
	return false
}

export function useDragClose(options: {
	getVisible: () => boolean
	panelHeight: () => number
	requestClose: () => void
	canClose?: () => boolean
}) {
	const instanceId = nextSheetId++
	const layerRef = ref<UniElement | null>(null)
	const maskRef = ref<UniElement | null>(null)
	const panelRef = ref<UniElement | null>(null)
	const bodyScrollRef = ref<UniScrollViewElement | null>(null)

	// 控制弹层内部插槽/列表是否挂载（关闭动画结束后卸载以释放表单状态）
	const contentRender = ref(options.getVisible())
	// 内部 scroll-view 滚动方向（拖拽弹窗时临时切为 none 防手势冲突）
	const scrollDirection = ref<string>('vertical')

	let windowHeight = uni.getWindowInfo().windowHeight
	let scrollTop = 0
	let closing = false
	let animating = false
	let timer: any = null

	// 拖拽手势状态（非响应式，直接改 DOM style 跟手）
	let halfMove = false
	let touchInHandle = false
	let gestureForceDrag = false
	let startY = 0
	let dragStartY = 0
	let lastY = 0
	let lastY2 = 0
	let lastMoveTime = 0
	let velocity = 0
	let dragOffset = 0

	const openTop = () => Math.max(0, windowHeight - options.panelHeight())
	const closeTop = () => windowHeight
	const canClose = () => options.canClose ? options.canClose() : true

	const clearTimer = () => {
		if (timer !== null) {
			clearTimeout(timer)
			timer = null
		}
	}

	const setScrollDirection = (dir: string) => {
		scrollDirection.value = dir
		// APP 端同时直接 setAttribute，确保原生 scroll-view 立即切换（参考官方示例）
		// #ifdef APP
		bodyScrollRef.value?.setAttribute('direction', dir)
		// #endif
	}

	const isPanelVisible = (): boolean => {
		return panelRef.value?.style?.getPropertyValue('visibility') === 'visible'
	}

	/**
	 * 同步设置遮罩层交互可见性：
	 * 注意 CSS 中子元素 visibility:visible 会覆盖父级 visibility:hidden，若只把遮罩 opacity 设为 0
	 * 会在 H5 留下一张全屏透明且可点击的“隐形玻璃”拦截后续所有鼠标点击，因此必须显式切换 visibility 与 pointer-events。
	 */
	const setMaskInteractive = (show: boolean) => {
		const m = maskRef.value
		m?.style?.setProperty('visibility', show ? 'visible' : 'hidden')
		m?.style?.setProperty('pointer-events', show ? 'auto' : 'none')
		layerRef.value?.style?.setProperty('pointer-events', show ? 'auto' : 'none')
	}

	const pushStack = () => {
		removeSheetFromStack(instanceId)
		sheetStack.push({
			id: instanceId,
			isOpen: () => !closing && isPanelVisible(),
			close: () => {
				playClose(true)
			}
		})
	}

	const removeStack = () => {
		removeSheetFromStack(instanceId)
	}

	const playOpen = () => {
		clearTimer()
		closing = false
		animating = true
		halfMove = false
		dragOffset = 0
		scrollTop = 0
		contentRender.value = true
		setScrollDirection('vertical')
		pushStack()

		const panel = panelRef.value
		const mask = maskRef.value
		layerRef.value?.style?.setProperty('visibility', 'visible')
		panel?.style?.setProperty('visibility', 'visible')
		setMaskInteractive(true)

		// 面板当前处于屏外 closeTop（或中途打断时的中间位置），直接对 top 开过渡
		panel?.style?.setProperty('transition-property', 'top')
		panel?.style?.setProperty('transition-timing-function', 'cubic-bezier(0.22, 1, 0.36, 1)')
		panel?.style?.setProperty('transition-duration', '300ms')
		panel?.style?.setProperty('top', `${openTop().toFixed(2)}px`)

		mask?.style?.setProperty('transition-property', 'opacity')
		mask?.style?.setProperty('transition-timing-function', 'ease-out')
		mask?.style?.setProperty('transition-duration', '260ms')
		mask?.style?.setProperty('opacity', '1')

		timer = setTimeout(() => {
			timer = null
			if (closing) return
			animating = false
			panelRef.value?.style?.setProperty('transition-duration', '0ms')
		}, 310)
	}

	const playClose = (notifyParent: boolean) => {
		if (closing) {
			return
		}
		clearTimer()
		halfMove = false
		touchInHandle = false
		gestureForceDrag = false
		setScrollDirection('vertical')
		removeStack()

		if (!isPanelVisible()) {
			contentRender.value = false
			if (notifyParent) {
				options.requestClose()
			}
			return
		}

		closing = true
		animating = true
		if (notifyParent) {
			// 立即同步父组件 modelValue = false，关闭动画照常完整播放
			options.requestClose()
		}

		const panel = panelRef.value
		const mask = maskRef.value
		// 注意：保留拖拽产生的 transform 偏移不立即清零，只把 top 滑到屏幕底边缘，从当前位置连续滑出不跳变
		panel?.style?.setProperty('transition-property', 'top')
		panel?.style?.setProperty('transition-timing-function', 'ease-in')
		panel?.style?.setProperty('transition-duration', '250ms')
		panel?.style?.setProperty('top', `${closeTop().toFixed(2)}px`)

		mask?.style?.setProperty('transition-property', 'opacity')
		mask?.style?.setProperty('transition-timing-function', 'ease')
		mask?.style?.setProperty('transition-duration', '230ms')
		mask?.style?.setProperty('opacity', '0')

		timer = setTimeout(() => {
			timer = null
			if (!closing) return
			closing = false
			animating = false
			dragOffset = 0
			const p = panelRef.value
			p?.style?.setProperty('transition-property', 'none')
			p?.style?.setProperty('transition-duration', '0ms')
			p?.style?.setProperty('visibility', 'hidden')
			// 隐藏状态下归位 transform 和 top，保证下次打开起点精确在屏幕外
			p?.style?.setProperty('transform', 'translateY(0px)')
			p?.style?.setProperty('top', `${closeTop().toFixed(2)}px`)
			mask?.style?.setProperty('transition-duration', '0ms')
			mask?.style?.setProperty('opacity', '0')
			layerRef.value?.style?.setProperty('visibility', 'hidden')
			setMaskInteractive(false)
			contentRender.value = false
		}, 260)
	}

	// 初始化：面板先停在屏幕外（无过渡），遮罩透明且隐藏
	onMounted(() => {
		const updateWindowHeight = () => {
			const info = uni.getWindowInfo()
			if (info.windowHeight > 0) {
				windowHeight = info.windowHeight
			}
		}
		updateWindowHeight()
		layerRef.value?.getBoundingClientRectAsync?.().then((rect: any) => {
			if (rect && rect.height > 0) {
				windowHeight = rect.height
				if (!isPanelVisible()) {
					panelRef.value?.style?.setProperty('top', `${closeTop().toFixed(2)}px`)
				}
			}
		}).catch(() => {})

		const p = panelRef.value
		p?.style?.setProperty('transition-duration', '0ms')
		p?.style?.setProperty('top', `${closeTop().toFixed(2)}px`)
		if (options.getVisible()) {
			playOpen()
		} else {
			p?.style?.setProperty('visibility', 'hidden')
			layerRef.value?.style?.setProperty('visibility', 'hidden')
			setMaskInteractive(false)
		}
	})

	watch(options.getVisible, (visible: boolean) => {
		if (visible) {
			if (!isPanelVisible() || closing) {
				playOpen()
			}
		} else if (!closing && isPanelVisible()) {
			// 外部主动将 modelValue 置 false（如保存成功），同样播滑出动画
			playClose(false)
		}
	})

	// 屏幕尺寸变化时保持隐藏面板位于新的屏幕底部之外
	onResize(() => {
		const info = uni.getWindowInfo()
		if (info.windowHeight > 0) {
			windowHeight = info.windowHeight
			if (!closing && isPanelVisible()) {
				panelRef.value?.style?.setProperty('top', `${openTop().toFixed(2)}px`)
			} else {
				panelRef.value?.style?.setProperty('transition-duration', '0ms')
				panelRef.value?.style?.setProperty('top', `${closeTop().toFixed(2)}px`)
			}
		}
	})

	onUnmounted(() => {
		clearTimer()
		removeStack()
	})

	const readTouchY = (e: any): number => {
		if (!e) return 0
		const touches = (e.touches && e.touches.length > 0) ? e.touches : e.changedTouches
		if (!touches || touches.length === 0) return 0
		const t = touches[0]
		if (t == null) return 0
		if (t.screenY > 0) return Number(t.screenY)
		if (t.clientY > 0) return Number(t.clientY)
		return Number(t.pageY || 0)
	}

	const onBodyScroll = (e: any) => {
		if (e && e.detail && typeof e.detail.scrollTop === 'number') {
			scrollTop = e.detail.scrollTop
		}
	}

	const onHandleTouchStart = () => {
		// 子元素 touchstart 先触发，随后冒泡到面板 onTouchStart 读取该标记
		touchInHandle = true
	}

	const onTouchStart = (e: any) => {
		gestureForceDrag = touchInHandle
		if (animating || closing || !isPanelVisible()) {
			touchInHandle = false
			return
		}
		clearTimer()
		startY = readTouchY(e)
		dragStartY = startY
		lastY = startY
		lastY2 = startY
		lastMoveTime = Date.now()
		velocity = 0
		halfMove = false
		dragOffset = 0
		// 关闭过渡，确保跟手
		panelRef.value?.style?.setProperty('transition-duration', '0ms')
	}

	const onTouchMove = (e: any) => {
		if (animating || closing || !isPanelVisible()) {
			return
		}
		const touchY = readTouchY(e)
		const now = Date.now()

		if (!halfMove) {
			const canStartDrag = gestureForceDrag || (scrollTop <= 0.01)
			const delta = touchY - dragStartY
			if (canStartDrag && delta > 4) {
				// 进入拖拽弹窗模式：以当前点为跟手起点，避免瞬间跳动
				halfMove = true
				dragStartY = touchY - 4
				setScrollDirection('none')
			} else {
				lastY2 = lastY
				lastY = touchY
				lastMoveTime = now
				return
			}
		}

		const dt = now - lastMoveTime
		if (dt > 0) {
			velocity = (touchY - lastY) / dt
		}
		lastY2 = lastY
		lastY = touchY
		lastMoveTime = now

		const rawOffset = touchY - dragStartY
		// 向下跟手，向上回推带阻尼且不越过原位置
		const offset = rawOffset >= 0 ? rawOffset : Math.max(0, rawOffset * 0.15)
		dragOffset = offset
		panelRef.value?.style?.setProperty('transform', `translateY(${offset.toFixed(2)}px)`)

		const ratio = Math.max(0, Math.min(1, 1 - offset / Math.max(200, options.panelHeight())))
		maskRef.value?.style?.setProperty('transition-duration', '0ms')
		maskRef.value?.style?.setProperty('opacity', ratio.toFixed(3))

		if (offset <= 0.5) {
			halfMove = false
			dragOffset = 0
			setScrollDirection('vertical')
		}

		// #ifdef WEB
		if (e && typeof e.preventDefault === 'function') {
			e.preventDefault()
		}
		// #endif
	}

	const resumePanel = () => {
		const p = panelRef.value
		p?.style?.setProperty('transition-property', 'transform')
		p?.style?.setProperty('transition-timing-function', 'cubic-bezier(0.22, 1, 0.36, 1)')
		p?.style?.setProperty('transition-duration', '260ms')
		p?.style?.setProperty('transform', 'translateY(0px)')

		maskRef.value?.style?.setProperty('transition-duration', '240ms')
		maskRef.value?.style?.setProperty('opacity', '1')
		dragOffset = 0
		halfMove = false
		setScrollDirection('vertical')

		timer = setTimeout(() => {
			timer = null
			if (!closing) {
				p?.style?.setProperty('transition-duration', '0ms')
				// 回弹到位后清空 transform，避免非 none transform 影响内部嵌套 fixed 弹层定位
				p?.style?.setProperty('transform', '')
			}
		}, 270)
	}

	const onTouchEnd = () => {
		const force = gestureForceDrag
		gestureForceDrag = false
		touchInHandle = false
		if (animating || closing || !isPanelVisible()) {
			return
		}
		if (!halfMove && dragOffset <= 0) {
			setScrollDirection('vertical')
			return
		}
		const threshold = Math.min(120, options.panelHeight() * 0.2)
		const shouldHide = (dragOffset > threshold) || (velocity > 0.5 && dragOffset > 28) || (force && dragOffset > 60)
		if (shouldHide && canClose()) {
			// 关闭前将拖拽偏移折算进关闭过程：先归位 transform 到过渡之外不流畅，保持 transform 不动直接滑 top 即可连续出屏
			playClose(true)
		} else {
			resumePanel()
		}
	}

	const closeWithAnimation = () => {
		playClose(true)
	}

	return {
		layerRef,
		maskRef,
		panelRef,
		bodyScrollRef,
		contentRender,
		scrollDirection,
		closeWithAnimation,
		onBodyScroll,
		onHandleTouchStart,
		onTouchStart,
		onTouchMove,
		onTouchEnd
	}
}
