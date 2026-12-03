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

/**
 * 星星是一个「矢量图案」：每次翻页都改变它自身的几何属性，
 * 而不是把一张图片搬来搬去。
 * - x/y       相对视口中心的偏移（vw / vh）
 * - rot       旋转角度
 * - r         外接半径，按 min(视口宽,高) 的比例（越大越靠边、越像背景）
 * - rIn       内凹控制点半径 / 外接半径：改变星形轮廓（0=细长星芒，1≈菱形）
 * - skew      斜切（还原原图的「双影斜切」观感）
 * - scale     额外缩放
 * - opacity   整体透明度（背景装饰，克制）
 * - c1/c2     主星 / 残影两色（原图是带第二层影子的双色星）
 */
type Pose = {
  x: number
  y: number
  rot: number
  r: number
  rIn: number
  skew: number
  scale: number
  opacity: number
  c1: [number, number, number]
  c2: [number, number, number]
}

const POSES: Pose[] = [
  { x: -30, y: -28, rot: -24, r: 0.55, rIn: 0.16, skew: -14, scale: 1, opacity: 0.18, c1: [255, 209, 102], c2: [255, 107, 107] },
  { x: -36, y: -10, rot: -12, r: 0.6, rIn: 0.3, skew: -8, scale: 0.95, opacity: 0.4, c1: [255, 159, 67], c2: [255, 94, 87] },
  { x: -38, y: 22, rot: 8, r: 0.55, rIn: 0.42, skew: 2, scale: 0.9, opacity: 0.34, c1: [77, 208, 225], c2: [124, 77, 255] },
  { x: -42, y: 38, rot: 22, r: 0.5, rIn: 0.28, skew: 10, scale: 0.85, opacity: 0.22, c1: [179, 136, 255], c2: [77, 208, 225] },
  { x: -46, y: 48, rot: 32, r: 0.45, rIn: 0.2, skew: 16, scale: 0.8, opacity: 0.14, c1: [144, 164, 174], c2: [179, 136, 255] },
]

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function lerpColor(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
}

/** 把滚动进度（0 = 首页，1 = 社区 ……）换算成星星姿态 */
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
    rIn: lerp(a.rIn, b.rIn, t),
    skew: lerp(a.skew, b.skew, t),
    scale: lerp(a.scale, b.scale, t),
    opacity: lerp(a.opacity, b.opacity, t),
    c1: lerpColor(a.c1, b.c1, t),
    c2: lerpColor(a.c2, b.c2, t),
  }
}

/** 四芒星路径：4 个尖点 + 4 个内凹控制点，r/R 变化即可改变轮廓 */
function sparklePath(R: number, r: number): string {
  const tips: [number, number][] = []
  const ctrls: [number, number][] = []
  for (let k = 0; k < 4; k++) {
    const aTip = (k * 90 * Math.PI) / 180
    const aCtl = ((k * 90 + 45) * Math.PI) / 180
    ctrls.push([Math.cos(aCtl) * r, Math.sin(aCtl) * r])
    tips.push([Math.cos(aTip) * R, Math.sin(aTip) * R])
  }
  const fmt = (p: [number, number]) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`
  const first = tips[0]
  if (!first) return ''
  let d = `M ${fmt(first)}`
  for (let k = 0; k < 4; k++) {
    const c = ctrls[k]
    const n = tips[(k + 1) % 4]
    if (!c || !n) continue
    d += ` Q ${fmt(c)} ${fmt(n)}`
  }
  return d + ' Z'
}

/** 直接写 SVG 属性（滚动时逐帧跟随，滚动的缓动由页面自身提供） */
function apply(pose: Pose) {
  const g = gRef.value
  const main = mainRef.value
  const echo = echoRef.value
  if (!g || !main || !echo) return

  const vw = window.innerWidth
  const vh = window.innerHeight
  const vmin = Math.min(vw, vh)
  const isMobile = vw < 768

  // 手机上再缩小、再往左推，只留一角做点缀
  const r = (isMobile ? pose.r * 0.7 : pose.r) * vmin
  const xOff = isMobile ? pose.x - 14 : pose.x

  const d = sparklePath(r, r * pose.rIn)
  main.setAttribute('d', d)
  echo.setAttribute('d', d)

  const cx = vw / 2 + (xOff / 100) * vw
  const cy = vh / 2 + (pose.y / 100) * vh
  g.setAttribute(
    'transform',
    `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${pose.rot.toFixed(2)}) skewX(${pose.skew.toFixed(2)}) scale(${pose.scale.toFixed(3)})`,
  )

  const [r1, g1, b1] = pose.c1
  const [r2, g2, b2] = pose.c2
  main.setAttribute('fill', `rgb(${r1.toFixed(0)} ${g1.toFixed(0)} ${b1.toFixed(0)})`)
  main.setAttribute('opacity', pose.opacity.toFixed(3))
  echo.setAttribute('fill', `rgb(${r2.toFixed(0)} ${g2.toFixed(0)} ${b2.toFixed(0)})`)
  echo.setAttribute('opacity', (pose.opacity * 0.55).toFixed(3))
}

function update() {
  if (!scrollRoot) return
  const h = scrollRoot.clientHeight || 1
  apply(poseAt(scrollRoot.scrollTop / h))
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

/* 残影：偏移出第二层，还原原图「双影」观感 */
.star-echo {
  transform: translate(12px, 18px);
}
</style>
