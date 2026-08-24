import { ref, computed, onMounted, onUnmounted, type Ref } from 'vue'

// 定义返回值类型
interface UseScrollSectionsReturn {
    containerRef: Ref<HTMLElement | null>
    currentSection: Ref<number>
    navActiveId: Ref<string>
    scrollToSection: (index: number) => void
}

export function useScrollSections(): UseScrollSectionsReturn {
    const containerRef = ref<HTMLElement | null>(null)
    const currentSection = ref(0)
    const sections = ['hero', 'community', 'architecture', 'staff', 'footer']
    const isScrolling = ref(false)

    const SCROLL_COOLDOWN = 900
    const SCROLL_DURATION = 800
    const WHEEL_THRESHOLD = 40
    let wheelAccumulated = 0
    let wheelResetTimer: ReturnType<typeof setTimeout> | null = null
    let rafId: number | null = null

    // 自定义缓动：easeInOutQuint（五次方），起步/收尾极柔，中间平滑加速
    function easeInOutQuint(t: number): number {
        return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2
    }

    // rAF 自绘滚动动画（替代浏览器原生 smooth，曲线完全可控）
    function animateScrollTo(targetTop: number, duration: number = SCROLL_DURATION) {
        const container = containerRef.value
        if (!container) return
        const startTop = container.scrollTop
        const delta = targetTop - startTop
        const startTime = performance.now()

        function step(now: number) {
            const progress = Math.min((now - startTime) / duration, 1)
            const eased = easeInOutQuint(progress)
            ;(container as HTMLElement).scrollTop = startTop + delta * eased
            if (progress < 1) {
                rafId = requestAnimationFrame(step)
            } else {
                rafId = null
            }
        }

        rafId = requestAnimationFrame(step)
    }

    // 导航栏高亮 ID（footer 映射为 staff）
    const navActiveId = computed(() => {
        const id = sections[currentSection.value] ?? 'hero'
        return id === 'footer' ? 'staff' : id
    })

    // 获取某个 section 在容器内的 scrollTop
    function getSectionScrollTop(index: number): number {
        const id = sections[index]
        if (!id) return 0
        const el = document.getElementById(id)
        const container = containerRef.value
        if (!el || !container) return 0
        return el.offsetTop - container.offsetTop
    }

    // 滚动到指定 section
    function scrollToSection(index: number) {
        if (isScrolling.value) return
        if (index < 0 || index >= sections.length) return

        isScrolling.value = true
        currentSection.value = index

        const container = containerRef.value
        if (container) {
            animateScrollTo(getSectionScrollTop(index))
        }

        setTimeout(() => {
            isScrolling.value = false
        }, SCROLL_COOLDOWN)
    }

    function scrollToNext() {
        if (currentSection.value >= sections.length - 1) return
        scrollToSection(currentSection.value + 1)
    }

    function scrollToPrev() {
        if (currentSection.value <= 0) return
        scrollToSection(currentSection.value - 1)
    }

    // -------- 事件处理 ----------
    function handleWheel(e: WheelEvent) {
        // 如果滚轮落在内部可滚动区域（如最新动态列表），且该区域还能继续滚动，
        // 则让内部列表先滚动，不触发页面切换（也不阻止默认行为）
        const target = e.target as HTMLElement | null
        const inner = target?.closest?.('.inner-scroll') as HTMLElement | null
        if (inner) {
            const canScrollDown = inner.scrollTop + inner.clientHeight < inner.scrollHeight - 1
            const canScrollUp = inner.scrollTop > 1
            if ((e.deltaY > 0 && canScrollDown) || (e.deltaY < 0 && canScrollUp)) {
                return
            }
            // 内部列表已到边界：继续往下走，触发页面切换
        }

        // 非 passive：阻止原生滚动，完全由 JS 控制每次滚动一屏，避免原生+JS 叠加卡顿
        e.preventDefault()

        if (isScrolling.value) {
            wheelAccumulated = 0
            if (wheelResetTimer) clearTimeout(wheelResetTimer)
            return
        }

        wheelAccumulated += e.deltaY

        if (wheelResetTimer) clearTimeout(wheelResetTimer)
        wheelResetTimer = setTimeout(() => {
            wheelAccumulated = 0
        }, 150)

        if (Math.abs(wheelAccumulated) >= WHEEL_THRESHOLD) {
            if (wheelAccumulated > 0) {
                scrollToNext()
            } else {
                scrollToPrev()
            }
            wheelAccumulated = 0
        }
    }

    function handleKeydown(e: KeyboardEvent) {
        if (isScrolling.value) return

        if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
            e.preventDefault()
            scrollToNext()
        } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
            e.preventDefault()
            scrollToPrev()
        }
    }

    let touchStartY = 0
    function handleTouchStart(e: TouchEvent) {
        const touch = e.touches[0]
        if (touch) {
            touchStartY = touch.clientY
        }
    }

    function handleTouchEnd(e: TouchEvent) {
        if (isScrolling.value) return
        const touch = e.changedTouches[0]
        if (!touch) return
        const diff = touchStartY - touch.clientY

        if (Math.abs(diff) > 80) {
            if (diff > 0) {
                scrollToNext()
            } else {
                scrollToPrev()
            }
        }
    }

    // IntersectionObserver 更新当前 section
    // 滚动动画进行中（isScrolling=true）不更新，避免 0->1->0->1 抖动破坏动效状态机；
    // 动画结束后 isScrolling=false，observer 会以最终位置修正一次
    const observerCallback = (entries: IntersectionObserverEntry[]) => {
        if (isScrolling.value) return
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const index = sections.indexOf(entry.target.id)
                if (index !== -1 && index !== currentSection.value) {
                    currentSection.value = index
                }
            }
        })
    }

    let observer: IntersectionObserver | null = null

    // -------- 生命周期 ----------
    onMounted(() => {
        const container = containerRef.value
        if (container) {
            container.addEventListener('wheel', handleWheel, { passive: false })
            container.addEventListener('touchstart', handleTouchStart, { passive: true })
            container.addEventListener('touchend', handleTouchEnd, { passive: true })
        }
        window.addEventListener('keydown', handleKeydown)

        observer = new IntersectionObserver(observerCallback, {
            root: container,
            rootMargin: '-40% 0px -40% 0px',
            threshold: 0.5,
        })

        sections.forEach((id) => {
            const el = document.getElementById(id)
            if (el) observer?.observe(el)
        })
    })

    onUnmounted(() => {
        if (rafId !== null) {
            cancelAnimationFrame(rafId)
            rafId = null
        }
        const container = containerRef.value
        if (container) {
            container.removeEventListener('wheel', handleWheel)
            container.removeEventListener('touchstart', handleTouchStart)
            container.removeEventListener('touchend', handleTouchEnd)
        }
        window.removeEventListener('keydown', handleKeydown)
        observer?.disconnect()
    })

    // 返回组件需要的内容
    return {
        containerRef,
        currentSection,
        navActiveId,
        scrollToSection,
    }
}