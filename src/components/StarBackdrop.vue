<template>
  <div class="starback" aria-hidden="true">
    <svg class="starback-svg">
      <g ref="gRef">
        <path ref="echoRef" class="star-echo" />
        <path ref="mainRef" class="star-main" />
      </g>
    </svg>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

/** 有滚动进度的容器（由页面自身渲染） */
let scrollRoot: HTMLElement | null = null

const gRef = ref<SVGGElement | null>(null)
const echoRef = ref<SVGPathElement | null>(null)
const mainRef = ref<SVGPathElement | null>(null)

type RGB = [number, number, number]

/**
 * 星星是一个「矢量图案」：五角星（还原原设计的五角星 + 双影斜切）。
 *
 * 固定几何（用户原设计：一颗大五角星靠左、只露一部分作背景装饰）：
 * - x/y     相对视口中心的偏移（vw / vh）
 * - rot     旋转角度
 * - r       外接半径，按 min(视口宽,高) 的比例
 * - rIn     内顶点半径 / 外接半径（0.382 = 经典五角星）
 * - skew    斜切（还原原图「斜切」观感）
 * - scale   额外缩放
 * - opacity 整体透明度（背景装饰，克制）
 */
const GEO = {
  x: -32,
  y: 4,
  rot: -16,
  r: 0.58,
  rIn: 0.382,
  skew: -12,
  scale: 1,
  opacity: 0.5,
}

/** 颜色随翻页变化（用户要求「颜色变化保留」） */
const COLORS: { c1: RGB; c2: RGB }[] = [
  { c1: [255, 209, 102], c2: [255, 107, 107] }, // 首页：金 + 暖红
  { c1: [255, 159, 67], c2: [255, 94, 87] },    // 社区：橙 + 红
  { c1: [77, 208, 225], c2: [124, 77, 255] },   // 架构：青 + 紫
  { c1: [179, 136, 255], c2: [77, 208, 225] },  // 管理组：紫 + 青
  { c1: [144, 164, 174], c2: [179, 136, 255] }, // 页脚：灰蓝 + 紫
]

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function lerpColor(a: RGB, b: RGB, t: number): RGB {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
}

/** 按滚动进度（0 = 首页，1 = 社区 ……）只插值颜色 */
function colorAt(progress: number): { c1: RGB; c2: RGB } {
  const clamped = Math.min(Math.max(progress, 0), COLORS.length - 1)
  const i = Math.floor(clamped)
  const j = Math.min(i + 1, COLORS.length - 1)
  const t = clamped - i
  const a = COLORS[i] as { c1: RGB; c2: RGB }
  const b = COLORS[j] as { c1: RGB; c2: RGB }
  return {
    c1: lerpColor(a.c1, b.c1, t),
    c2: lerpColor(a.c2, b.c2, t),
  }
}

/*
 * 「由首页到次页的星星变化」暂时不用了（用户要求注释掉）。
 * 下面保留按滚动插值位置/旋转/大小/斜切的旧逻辑，仅作占位，
 * 将来要恢复翻页变形时取消注释即可。
 *
 * type Pose = { x: number; y: number; rot: number; r: number; rIn: number; skew: number; scale: number; opacity: number }
 * const POSES: Pose[] = [
 *   { x: -30, y: -28, rot: -24, r: 0.55, rIn: 0.16, skew: -14, scale: 1, opacity: 0.18 },
 *   { x: -36, y: -10, rot: -12, r: 0.6,  rIn: 0.3,  skew: -8,  scale: 0.95, opacity: 0.4 },
 *   { x: -38, y: 22,  rot: 8,   r: 0.55, rIn: 0.42, skew: 2,   scale: 0.9, opacity: 0.34 },
 *   { x: -42, y: 38,  rot: 22,  r: 0.5,  rIn: 0.28, skew: 10,  scale: 0.85, opacity: 0.22 },
 *   { x: -46, y: 48,  rot: 32,  r: 0.45, rIn: 0.2,  skew: 16,  scale: 0.8, opacity: 0.14 },
 * ]
 */

/** 五角星路径：5 个外尖点 + 5 个内顶点，直线连接（经典五角星） */
function starPath(R: number, r: number): string {
  const outer: [number, number][] = []
  const inner: [number, number][] = []
  for (let k = 0; k < 5; k++) {
    const aOut = ((-90 + k * 72) * Math.PI) / 180
    const aIn = ((-90 + 36 + k * 72) * Math.PI) / 180
    outer.push([Math.cos(aOut) * R, Math.sin(aOut) * R])
    inner.push([Math.cos(aIn) * r, Math.sin(aIn) * r])
  }
  const fmt = (p: [number, number]) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`
  const first = outer[0]
  if (!first) return ''
  let d = `M ${fmt(first)}`
  for (let k = 0; k < 5; k++) {
    const inn = inner[k]
    const nxt = outer[(k + 1) % 5]
    if (!inn || !nxt) continue
    d += ` L ${fmt(inn)} L ${fmt(nxt)}`
  }
  return d + ' Z'
}

/** 直接写 SVG 属性（滚动时逐帧跟随，只变颜色，几何固定） */
function apply(progress: number) {
  const g = gRef.value
  const main = mainRef.value
  const echo = echoRef.value
  if (!g || !main || !echo) return

  const vw = window.innerWidth
  const vh = window.innerHeight
  const vmin = Math.min(vw, vh)
  const isMobile = vw < 768

  // 手机上再缩小、再往左推，只留一角做点缀
  const r = (isMobile ? GEO.r * 0.7 : GEO.r) * vmin
  const xOff = isMobile ? GEO.x - 14 : GEO.x

  const d = starPath(r, r * GEO.rIn)
  main.setAttribute('d', d)
  echo.setAttribute('d', d)

  const cx = vw / 2 + (xOff / 100) * vw
  const cy = vh / 2 + (GEO.y / 100) * vh
  g.setAttribute(
    'transform',
    `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${GEO.rot.toFixed(2)}) skewX(${GEO.skew.toFixed(2)}) scale(${GEO.scale.toFixed(3)})`,
  )

  // 残影偏移随星大小等比缩放（还原原图「双影」观感）
  echo.setAttribute('transform', `translate(${(r * 0.04).toFixed(1)} ${(r * 0.06).toFixed(1)})`)

  const { c1, c2 } = colorAt(progress)
  main.setAttribute('fill', `rgb(${c1[0].toFixed(0)} ${c1[1].toFixed(0)} ${c1[2].toFixed(0)})`)
  main.setAttribute('opacity', GEO.opacity.toFixed(3))
  echo.setAttribute('fill', `rgb(${c2[0].toFixed(0)} ${c2[1].toFixed(0)} ${c2[2].toFixed(0)})`)
  echo.setAttribute('opacity', (GEO.opacity * 0.55).toFixed(3))
}

function update() {
  if (!scrollRoot) return
  const h = scrollRoot.clientHeight || 1
  apply(scrollRoot.scrollTop / h)
}

onMounted(() => {
  scrollRoot = document.querySelector<HTMLElement>('.snap-container')
  scrollRoot?.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update)
  update()
})

onBeforeUnmount(() => {
  scrollRoot?.removeEventListener('scroll', update)
  window.removeEventListener('resize', update)
  scrollRoot = null
})
</script>

<style scoped>
.starback {
  position: fixed;
  inset: 0;
  z-index: 5;
  overflow: hidden;
  pointer-events: none;
  contain: strict;
}

.starback-svg {
  position: absolute;
  inset: 0;
  width: 100vw;
  height: 100vh;
  overflow: visible;
}

.star-main,
.star-echo {
  stroke: none;
}
</style>
