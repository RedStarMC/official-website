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

let scrollRoot: HTMLElement | null = null

const gRef = ref<SVGGElement | null>(null)
const echoRef = ref<SVGPathElement | null>(null)
const mainRef = ref<SVGPathElement | null>(null)

type RGB = [number, number, number]

type Pose = {
  x: number      // 相对视口中心的水平偏移（vw）
  y: number      // 相对视口中心的垂直偏移（vh）
  rot: number    // 旋转角度（deg）
  r: number      // 外接半径 = r * min(vw, vh)
  skew: number   // 斜切角度（还原原图「斜切」观感）
  opacity: number
}

// 经典五角星内凹比（0.382 = 内顶点半径 / 外接半径）
const R_IN = 0.382

/**
 * 姿态随翻页插值。
 * 首页/管理组/页脚：无星（opacity 0 —— heroBg 首页自带烘焙星，管理组/页脚原设计本就没有星）。
 * 社区（简介）/架构：位置、旋转、半径按最初版（原 .comm-bg / .arch-bg 的 object-cover 星图实测映射）。
 */
const POSES: Pose[] = [
  { x: -31, y: 23,  rot: 0,   r: 0.535, skew: -12, opacity: 0 },    // 首页：无星
  { x: -31, y: 23,  rot: 0,   r: 0.535, skew: -12, opacity: 0.5 },  // 社区/简介：原 .comm-bg（左下）
  { x: -35, y: -29, rot: -33, r: 0.539, skew: -12, opacity: 0.5 },  // 架构：原 .arch-bg（左上）
  { x: -35, y: -29, rot: -33, r: 0.539, skew: -12, opacity: 0 },    // 管理组：无星
  { x: -35, y: -29, rot: -33, r: 0.539, skew: -12, opacity: 0 },    // 页脚：无星
]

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

function poseAt(progress: number): Pose {
  const clamped = Math.min(Math.max(progress, 0), POSES.length - 1)
  const i = Math.floor(clamped)
  const j = Math.min(i + 1, POSES.length - 1)
  const t = clamped - i
  const a = POSES[i] as Pose
  const b = POSES[j] as Pose
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    rot: lerp(a.rot, b.rot, t),
    r: lerp(a.r, b.r, t),
    skew: lerp(a.skew, b.skew, t),
    opacity: lerp(a.opacity, b.opacity, t),
  }
}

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

/** 逐帧跟随滚动：位置/旋转/大小/斜切/颜色都随进度插值 */
function apply(progress: number) {
  const g = gRef.value
  const main = mainRef.value
  const echo = echoRef.value
  if (!g || !main || !echo) return

  const vw = window.innerWidth
  const vh = window.innerHeight
  const vmin = Math.min(vw, vh)
  const isMobile = vw < 768

  const pose = poseAt(progress)

  // 手机上缩小、再往左推，只露一角做点缀
  const r = (isMobile ? pose.r * 0.7 : pose.r) * vmin
  const xOff = isMobile ? pose.x - 14 : pose.x

  const d = starPath(r, r * R_IN)
  main.setAttribute('d', d)
  echo.setAttribute('d', d)

  const cx = vw / 2 + (xOff / 100) * vw
  const cy = vh / 2 + (pose.y / 100) * vh
  g.setAttribute(
    'transform',
    `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${pose.rot.toFixed(2)}) skewX(${pose.skew.toFixed(2)})`,
  )

  // 残影偏移随星大小等比缩放（还原原图「双影」观感）
  echo.setAttribute('transform', `translate(${(r * 0.025).toFixed(1)} ${(r * 0.035).toFixed(1)})`)

  const { c1, c2 } = colorAt(progress)
  main.setAttribute('fill', `rgb(${c1[0].toFixed(0)} ${c1[1].toFixed(0)} ${c1[2].toFixed(0)})`)
  main.setAttribute('opacity', pose.opacity.toFixed(3))
  echo.setAttribute('fill', `rgb(${c2[0].toFixed(0)} ${c2[1].toFixed(0)} ${c2[2].toFixed(0)})`)
  echo.setAttribute('opacity', (pose.opacity * 0.55).toFixed(3))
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
