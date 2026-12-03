<template>
  <section
    id="architecture"
    class="arch-section relative flex h-screen w-full min-w-[320px] flex-col overflow-hidden"
    :style="{ background: 'linear-gradient(180deg, #1a1a2e 0%, #003972 77.86%, #003972 100%)' }"
  >
    <!-- 背景大图 -->

    <div class="arch-content relative z-10 flex h-full flex-col">
      <!-- 头部 -->
      <header class="arch-header">
        <div class="arch-badge">
          <img :src="headerIcon" alt="arch" />
        </div>
        <div class="arch-titles">
          <h2>服务器架构</h2>
          <p>SERVER ARCHITECTURE / JOIN FLOW</p>
        </div>

        <ul class="arch-legend">
          <li><i class="arch-dot is-online"></i>在线</li>
          <li><i class="arch-dot is-archived"></i>已归档</li>
          <li><i class="arch-dot is-offline"></i>不可访问</li>
        </ul>
      </header>

      <!-- 树状拓扑：登录服 → 主城服 → 各子服（按玩家进服顺序） -->
      <div
        ref="treeRef"
        class="arch-tree"
        @mousemove="onMove"
        @mouseleave="onLeave"
      >
        <!-- 曲线连线（桌面端由 JS 量出锚点后绘制） -->
        <svg
          v-if="isDesktop && size.w"
          ref="svgRef"
          class="arch-wires"
          :width="size.w"
          :height="size.h"
          :viewBox="`0 0 ${size.w} ${size.h}`"
          aria-hidden="true"
        >
          <defs>
            <marker
              id="arch-arrow"
              markerWidth="7"
              markerHeight="7"
              refX="5.6"
              refY="3"
              orient="auto"
            >
              <path d="M0,0.5 L6,3 L0,5.5 Z" fill="#8ef0c0" />
            </marker>
            <filter id="arch-glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="3.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <!-- 底线 -->
          <path
            v-for="w in wires"
            :key="`base-${w.key}`"
            class="arch-wire-base"
            :d="w.d"
            marker-end="url(#arch-arrow)"
          />

          <!-- 流动光效 -->
          <path
            v-for="w in wires"
            :key="`flow-${w.key}`"
            class="arch-wire-flow"
            :d="w.d"
            :style="{ animationDelay: `${w.delay}s` }"
          />

          <!-- 连线标注 -->
          <text
            v-for="l in labels"
            :key="`label-${l.key}`"
            class="arch-wire-label"
            :x="l.x"
            :y="l.y"
          >
            {{ l.text }}
          </text>
        </svg>

        <!-- 01 认证入口 -->
        <div class="arch-cell" :style="{ '--float-delay': '0s' }">
          <div class="arch-float">
            <ArchNode v-bind="entry" tag="入口" :active="activeIndex === 0" class="arch-node is-root" />
          </div>
        </div>

        <!-- 02 中转主城 -->
        <div class="arch-cell" :style="{ '--float-delay': '-2.2s' }">
          <div class="arch-float">
            <ArchNode v-bind="hub" tag="中转" :active="activeIndex === 1" class="arch-node is-hub" />
          </div>
        </div>

        <!-- 03 分区子服 -->
        <div class="arch-branch">
          <span class="arch-branch-title">分区子服</span>
          <div class="arch-branch-list">
            <div
              v-for="(item, i) in subServers"
              :key="item.id"
              class="arch-cell"
              :style="{ '--float-delay': `${-1.2 - i * 1.1}s` }"
            >
              <div class="arch-float">
                <ArchNode
                  v-bind="item"
                  :active="activeIndex === i + 2"
                  class="arch-node is-child"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 滚动提示 -->
      <div class="arch-scroll" @click="emit('next')">
        <ScrollIndicator :icon-src="scrollIcon" />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import ArchNode from '../components/ArchNode.vue'
import ScrollIndicator from '../components/ScrollIndicator.vue'

defineProps<{ currentIndex: number }>()

const emit = defineEmits<{
  next: []
  prev: []
  navigate: [index: number]
}>()

/* ============================ 数据 ============================ */
const CDN = 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-'

const headerIcon = `${CDN}/80902109267/9dc7/03a5/f124/95f6a783a53e9ace06c7a22ed9395bed.png`
const scrollIcon = `${CDN}/80902103878/960d/f0c6/06b7/58cd0a7c4894408ebe3fcad8f8f33fd9.png`
const blockIcon = `${CDN}/80902111096/282e/b5c2/31f2/edd7c9b546b828f37f3d3b28a0243d7b.png`
const loginIcon = `${CDN}/80902109149/2c0f/f36a/2edf/20c282c0448f4a1db93aed4369f2cd67.png`

const entry = {
  name: '登录服',
  id: 'login',
  role: '账号验证 · 反压测入口',
  port: 1234,
  status: 'online' as const,
  icon: loginIcon,
}

const hub = {
  name: '主城服',
  id: 'hub',
  role: '跳转各子服的中转站',
  port: 25565,
  status: 'online' as const,
  icon: blockIcon,
}

const subServers = [
  { name: '生存服', id: 'survival', role: '原版生存 1.20.x', port: 25566, status: 'online' as const, icon: blockIcon },
  { name: '创造服', id: 'creative', role: '无限创造 建筑孵化', port: 25567, status: 'online' as const, icon: blockIcon },
  { name: '小游戏服', id: 'minigame', role: '内含数十款自制小游戏', port: 25568, status: 'online' as const, icon: blockIcon },
  { name: '归档服', id: 'archived', role: '老玩家可以进入', port: 25569, status: 'archived' as const, icon: blockIcon },
]

/* ============================ 曲线连线 ============================ */
interface Wire {
  key: string
  d: string
  delay: number
}
interface WireLabel {
  key: string
  x: number
  y: number
  text: string
}

const treeRef = ref<HTMLElement | null>(null)
const svgRef = ref<SVGSVGElement | null>(null)
const wires = ref<Wire[]>([])
const labels = ref<WireLabel[]>([])
const size = ref({ w: 0, h: 0 })
const isDesktop = ref(true)

let mediaQuery: MediaQueryList | null = null
let observer: ResizeObserver | null = null
let measureRaf = 0

function measure(): { w: number; h: number; wires: Wire[]; labels: WireLabel[] } | null {
  const tree = treeRef.value
  if (!tree) return null

  const box = tree.getBoundingClientRect()
  const w = Math.round(box.width)
  const h = Math.round(box.height)

  if (!isDesktop.value) {
    return { w, h, wires: [], labels: [] }
  }

  // 量「浮动层」的实时位置：它同时携带 CSS 漂浮动画与磁吸位移，
  // 这样连线端点才能跟着卡片走。
  const floats = Array.from(tree.querySelectorAll<HTMLElement>('.arch-float'))
  if (floats.length < 6) return { w, h, wires: [], labels: [] }

  const rects = floats.map((el) => {
    const r = el.getBoundingClientRect()
    return {
      left: r.left - box.left,
      right: r.right - box.left,
      top: r.top - box.top,
      bottom: r.bottom - box.top,
      cy: r.top - box.top + r.height / 2,
    }
  })

  type Rect = (typeof rects)[number]
  const from = rects[0] as Rect
  const via = rects[1] as Rect
  const branches = rects.slice(2)

  const wires: Wire[] = []
  const labels: WireLabel[] = []

  /** 一条从 a 右侧指向 b 左侧的三次贝塞尔曲线 */
  const makeWire = (a: Rect, b: Rect, key: string, delay: number) => {
    const x1 = a.right
    const y1 = a.cy
    const x2 = b.left + 14
    const y2 = b.cy
    const dx = Math.max(48, (x2 - x1) * 0.55)
    const c1x = x1 + dx
    const c2x = x2 - dx
    wires.push({
      key,
      delay,
      d: `M ${x1.toFixed(2)} ${y1.toFixed(2)} C ${c1x.toFixed(2)} ${y1.toFixed(2)}, ${c2x.toFixed(2)} ${y2.toFixed(2)}, ${x2.toFixed(2)} ${y2.toFixed(2)}`,
    })
    // 曲线中点（t = 0.5）
    return {
      x: (x1 + 3 * c1x + 3 * c2x + x2) / 8,
      y: (y1 * 4 + y2 * 4) / 8,
    }
  }

  const midEntry = makeWire(from, via, 'entry', 0)
  labels.push({ key: 'entry', x: midEntry.x, y: midEntry.y - 9, text: '认证通过' })

  branches.forEach((b, i) => {
    const mid = makeWire(via, b, `child-${i}`, 0.45 * i)
    if (i === 1) labels.push({ key: 'fan', x: mid.x, y: mid.y - 9, text: '选择分区' })
  })

  return { w, h, wires, labels }
}

/**
 * initial=true：写入响应式 refs 让 SVG 结构首次/尺寸变化时正确绘制；
 * 之后只直接改 DOM 属性，避免每帧触发 Vue 重渲染。
 */
function render(initial: boolean) {
  const data = measure()
  if (!data) return

  if (initial) {
    size.value = { w: data.w, h: data.h }
    wires.value = data.wires
    labels.value = data.labels
  }

  const svg = svgRef.value
  if (!svg) return
  const base = svg.querySelectorAll<SVGPathElement>('.arch-wire-base')
  const flow = svg.querySelectorAll<SVGPathElement>('.arch-wire-flow')
  const labelEls = svg.querySelectorAll<SVGTextElement>('.arch-wire-label')
  data.wires.forEach((wr, i) => {
    base[i]?.setAttribute('d', wr.d)
    flow[i]?.setAttribute('d', wr.d)
  })
  data.labels.forEach((l, i) => {
    const el = labelEls[i]
    if (el) {
      el.setAttribute('x', l.x.toFixed(2))
      el.setAttribute('y', l.y.toFixed(2))
      el.textContent = l.text
    }
  })
}

function scheduleMeasure() {
  if (measureRaf) return
  measureRaf = requestAnimationFrame(() => {
    measureRaf = 0
    render(true)
  })
}

/* 连线随漂浮 / 磁吸逐帧跟随 */
let wireLoop = 0
function startWireLoop() {
  if (wireLoop) return
  const tick = () => {
    wireLoop = requestAnimationFrame(tick)
    render(false)
  }
  wireLoop = requestAnimationFrame(tick)
}
function stopWireLoop() {
  if (wireLoop) {
    cancelAnimationFrame(wireLoop)
    wireLoop = 0
  }
}

/* ============================ 磁吸 + 详情提示 ============================ */
const activeIndex = ref(-1)
const SNAP_RADIUS = 96
const SNAP_STRENGTH = 0.16
const SNAP_MAX = 11

let pointer = { x: -9999, y: -9999 }
let moveRaf = 0

function cells(): HTMLElement[] {
  const tree = treeRef.value
  if (!tree) return []
  return Array.from(tree.querySelectorAll<HTMLElement>('.arch-cell'))
}

function applyMagnet() {
  moveRaf = 0
  const list = cells()
  let best = -1
  let bestDistance = Infinity

  list.forEach((el, i) => {
    const r = el.getBoundingClientRect()
    const cx = r.left + r.width / 2
    const cy = r.top + r.height / 2
    const dx = pointer.x - cx
    const dy = pointer.y - cy
    const distance = Math.hypot(dx, dy)

    if (distance < SNAP_RADIUS) {
      const pull = (1 - distance / SNAP_RADIUS) * SNAP_STRENGTH
      const tx = Math.max(-SNAP_MAX, Math.min(SNAP_MAX, dx * pull))
      const ty = Math.max(-SNAP_MAX, Math.min(SNAP_MAX, dy * pull))
      el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`
      if (distance < bestDistance) {
        bestDistance = distance
        best = i
      }
    } else if (el.style.transform) {
      el.style.transform = ''
    }
  })

  activeIndex.value = best
}

function onMove(event: MouseEvent) {
  pointer = { x: event.clientX, y: event.clientY }
  if (!moveRaf) moveRaf = requestAnimationFrame(applyMagnet)
}

function onLeave() {
  pointer = { x: -9999, y: -9999 }
  activeIndex.value = -1
  cells().forEach((el) => {
    el.style.transform = ''
  })
}

/* ============================ 生命周期 ============================ */
function onMediaChange(e: MediaQueryListEvent | MediaQueryList) {
  isDesktop.value = e.matches
  if (e.matches) startWireLoop()
  else stopWireLoop()
  scheduleMeasure()
}

onMounted(() => {
  mediaQuery = window.matchMedia('(min-width: 768px)')
  isDesktop.value = mediaQuery.matches
  mediaQuery.addEventListener('change', onMediaChange)

  if (treeRef.value) {
    observer = new ResizeObserver(scheduleMeasure)
    observer.observe(treeRef.value)
  }
  window.addEventListener('resize', scheduleMeasure)
  window.addEventListener('load', scheduleMeasure)

  // 字体/图片加载完成后重新量一次
  scheduleMeasure()
  setTimeout(scheduleMeasure, 300)
  setTimeout(scheduleMeasure, 1200)

  if (isDesktop.value) startWireLoop()
})

onBeforeUnmount(() => {
  mediaQuery?.removeEventListener('change', onMediaChange)
  observer?.disconnect()
  window.removeEventListener('resize', scheduleMeasure)
  window.removeEventListener('load', scheduleMeasure)
  if (measureRaf) cancelAnimationFrame(measureRaf)
  if (moveRaf) cancelAnimationFrame(moveRaf)
  stopWireLoop()
})
</script>

<style scoped>
/* ===================== 色板 ===================== */
.arch-section {
  --flow-gap: clamp(64px, 5.5vw, 108px);
  --link: rgba(148, 197, 255, 0.4);
  --link-strong: rgba(142, 240, 192, 0.85);
}

/* 顶部压暗，保证标题与图例在亮色背景上可读 */
.arch-section::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background: linear-gradient(180deg, rgba(8, 13, 26, 0.88) 0%, rgba(8, 13, 26, 0.42) 20%, rgba(8, 13, 26, 0) 40%);
}

.arch-content {
  /* 顶部避开固定的 90px 导航 */
  padding: clamp(104px, 12vh, 126px) clamp(20px, 4.5vw, 64px) 0;
}

/* ===================== 头部 ===================== */
.arch-header {
  display: flex;
  align-items: center;
  gap: clamp(10px, 1vw, 16px);
  flex-shrink: 0;
}

.arch-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  width: clamp(34px, 3.2vw, 46px);
  height: clamp(34px, 3.2vw, 46px);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(126, 87, 194, 0.22);
}

.arch-badge img {
  width: 55%;
  height: 55%;
  object-fit: contain;
}

.arch-titles h2 {
  font-family: var(--font-space), sans-serif;
  font-weight: 700;
  font-size: clamp(1.35rem, 2.2vw, 2rem);
  line-height: 1.1;
  letter-spacing: -0.02em;
  color: var(--color-brand-gold);
  white-space: nowrap;
}

.arch-titles p {
  margin-top: 3px;
  font-family: var(--font-jetbrains), monospace;
  font-size: clamp(0.6rem, 0.78vw, 0.72rem);
  letter-spacing: 0.16em;
  color: rgba(180, 150, 255, 0.7);
  white-space: nowrap;
}

.arch-legend {
  display: flex;
  align-items: center;
  gap: clamp(12px, 1.6vw, 22px);
  margin-left: auto;
}

.arch-legend li {
  display: flex;
  align-items: center;
  gap: 7px;
  font-family: var(--font-inter), sans-serif;
  font-size: clamp(0.66rem, 0.82vw, 0.78rem);
  letter-spacing: 0.14em;
  color: rgba(242, 232, 213, 0.78);
  white-space: nowrap;
}

.arch-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}
.arch-dot.is-online {
  background: #4ade80;
  box-shadow: 0 0 8px rgba(74, 222, 128, 0.7);
}
.arch-dot.is-archived {
  background: #a78bfa;
  box-shadow: 0 0 8px rgba(167, 139, 250, 0.6);
}
.arch-dot.is-offline {
  background: #8a8f98;
}

/* ===================== 树 ===================== */
.arch-tree {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--flow-gap);
  min-height: 0;
  padding-bottom: clamp(4px, 1vh, 12px);
}

/* 连线层 */
.arch-wires {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 0;
  overflow: visible;
  pointer-events: none;
}

.arch-wire-base {
  fill: none;
  stroke: rgba(148, 197, 255, 0.24);
  stroke-width: 2;
}

.arch-wire-flow {
  fill: none;
  stroke: var(--link-strong);
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-dasharray: 16 150;
  filter: url(#arch-glow);
  animation: wireFlow 3.4s linear infinite;
}

@keyframes wireFlow {
  from {
    stroke-dashoffset: 166;
  }
  to {
    stroke-dashoffset: 0;
  }
}

.arch-wire-label {
  fill: rgba(255, 255, 255, 0.42);
  paint-order: stroke;
  stroke: rgba(6, 12, 24, 0.9);
  stroke-width: 3px;
  stroke-linejoin: round;
  font-family: var(--font-inter), sans-serif;
  font-size: 10px;
  letter-spacing: 0.2em;
  text-anchor: middle;
}

/* 节点列 */
.arch-cell {
  position: relative;
  z-index: 1;
  flex-shrink: 0;
  transition: transform 0.15s ease-out;
  will-change: transform;
}

/* 所有卡片统一宽度，错落只靠位移，不改变尺寸 */
.arch-node {
  width: clamp(252px, 21vw, 300px);
}

/* 卡片漂浮：放在包装层，避免和磁吸写在 .cn 上的 inline transform 冲突；
   上下 + 左右都要轻微浮动 */
.arch-float {
  animation: cardFloat 7.4s ease-in-out infinite;
  animation-delay: var(--float-delay, 0s);
  will-change: transform;
}

@keyframes cardFloat {
  0%,
  100% {
    transform: translate3d(0, 0, 0);
  }
  25% {
    transform: translate3d(3px, -4px, 0);
  }
  50% {
    transform: translate3d(-3px, -2px, 0);
  }
  75% {
    transform: translate3d(2px, 3px, 0);
  }
}

/* 分支 */
.arch-branch {
  position: relative;
  flex-shrink: 0;
}

.arch-branch-title {
  position: absolute;
  left: 28px;
  top: -22px;
  font-family: var(--font-jetbrains), monospace;
  font-size: 10px;
  letter-spacing: 0.22em;
  color: rgba(255, 255, 255, 0.4);
  white-space: nowrap;
}

.arch-branch-list {
  display: grid;
  gap: 20px;
}

/* ---------- 错落排布：只位移、不缩尺寸 ---------- */
.arch-tree > .arch-cell:nth-child(1) {
  translate: 0 -16px;
}
.arch-tree > .arch-cell:nth-child(2) {
  translate: 0 14px;
}

.arch-branch-list > .arch-cell:nth-child(1) {
  translate: 0 -6px;
}
.arch-branch-list > .arch-cell:nth-child(2) {
  translate: 22px 4px;
}
.arch-branch-list > .arch-cell:nth-child(3) {
  translate: 8px -2px;
}
.arch-branch-list > .arch-cell:nth-child(4) {
  translate: 30px 8px;
}

.arch-scroll {
  display: flex;
  justify-content: center;
  margin-top: auto;
  padding: clamp(8px, 1.4vh, 16px) 0 clamp(10px, 2vh, 20px);
  cursor: pointer;
  flex-shrink: 0;
}

/* ===================== 中等宽度：缩一档 ===================== */
@media (max-width: 1180px) {
  .arch-node {
    width: 200px;
  }
}

/* ===================== 手机：竖排时间线 ===================== */
@media (max-width: 767px) {
  .arch-content {
    padding: 72px 14px 0 16px;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }

  .arch-header {
    flex-wrap: wrap;
    row-gap: 8px;
  }

  .arch-titles h2 {
    font-size: 1.25rem;
  }

  .arch-legend {
    width: 100%;
    margin-left: 0;
    gap: 14px;
  }

  .arch-tree {
    flex: 0 0 auto;
    flex-direction: column;
    align-items: stretch;
    justify-content: flex-start;
    gap: 0;
    margin-top: 18px;
    padding-left: 20px;
    padding-right: 22px;
  }

  /* 统一导轨 */
  .arch-tree::before {
    content: '';
    position: absolute;
    left: 0;
    top: 30px;
    bottom: 30px;
    width: 2px;
    border-radius: 2px;
    background: linear-gradient(180deg, rgba(148, 197, 255, 0.1), var(--link), rgba(148, 197, 255, 0.1));
  }

  .arch-cell,
  .arch-node {
    width: 100%;
  }

  /* 手机端取消错落位移（竖排时间线要齐平） */
  .arch-tree > .arch-cell:nth-child(1),
  .arch-tree > .arch-cell:nth-child(2),
  .arch-branch-list > .arch-cell:nth-child(n) {
    translate: none;
  }

  /* 每个节点指向导轨的横肢 */
  .arch-cell {
    position: relative;
  }

  .arch-cell::before {
    content: '';
    position: absolute;
    left: -20px;
    top: 50%;
    width: 20px;
    height: 2px;
    transform: translateY(-50%);
    background: var(--link);
    opacity: 0.7;
  }

  .arch-branch {
    width: 100%;
    margin-top: 14px;
  }

  .arch-branch-title {
    position: static;
    display: block;
    margin-bottom: 8px;
    left: 0;
  }

  .arch-branch-list {
    gap: 10px;
  }

  .arch-scroll {
    padding: 16px 0 20px;
  }
}

/* ===================== 减少动效偏好 ===================== */
@media (prefers-reduced-motion: reduce) {
  .arch-float {
    animation: none;
  }

  .arch-wire-flow {
    animation: none;
    stroke-dasharray: 46 150;
    opacity: 0.7;
  }

  .arch-cell {
    transition: none;
  }
}
</style>
