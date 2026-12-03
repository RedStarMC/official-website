<template>
  <div class="starback" aria-hidden="true">
    <img ref="poseRef" :src="starSrc" alt="" class="starback-pose" />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

/** 有滚动进度的容器（由页面自身渲染） */
let scrollRoot: HTMLElement | null = null

/** 星星原图（详情页原本使用的那张，透明底） */
const starSrc =
  'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80948901549/bc41/a27c/548a/a270c6f8c9c9ec6e453493d2b0ec0282.png'

const poseRef = ref<HTMLImageElement | null>(null)

/** 每个页面停靠时星星的姿态：x/y 是相对视口中心的偏移（vw/vh） */
type Pose = { x: number; y: number; rot: number; scale: number; opacity: number }

const POSES: Pose[] = [
  { x: -22, y: 22, rot: -30, scale: 0.55, opacity: 0 }, // 首页：藏在左下角之外
  { x: -40, y: 6, rot: -15, scale: 0.78, opacity: 0.92 }, // 详情（社区）：收在左侧留白里
  { x: -42, y: 30, rot: 11, scale: 0.8, opacity: 0.9 }, // 架构：沉向左下角
  { x: -48, y: 44, rot: 20, scale: 0.68, opacity: 0 }, // 管理组：继续下行淡出
  { x: -52, y: 52, rot: 26, scale: 0.6, opacity: 0 }, // 页脚
]

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

/** 把滚动进度（0 = 首页，1 = 详情 ……）换算成星星姿态 */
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
    scale: lerp(a.scale, b.scale, t),
    opacity: lerp(a.opacity, b.opacity, t),
  }
}

/** 直接写 CSS 变量，滚动时逐帧跟随（滚动的缓动由页面自身提供） */
function apply(pose: Pose) {
  const el = poseRef.value
  if (!el) return
  el.style.setProperty('--sx', `${pose.x.toFixed(3)}vw`)
  el.style.setProperty('--sy', `${pose.y.toFixed(3)}vh`)
  el.style.setProperty('--sr', `${pose.rot.toFixed(2)}deg`)
  el.style.setProperty('--ss', pose.scale.toFixed(4))
  el.style.setProperty('--so', pose.opacity.toFixed(3))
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

.starback-pose {
  position: absolute;
  left: 50%;
  top: 50%;
  width: min(1120px, 104vw);
  height: auto;
  transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease;
  transform: translate(-50%, -50%) translate(var(--sx, 0vw), var(--sy, 0vh)) rotate(var(--sr, 0deg))
    scale(var(--ss, 1));
  opacity: var(--so, 0);
  filter: drop-shadow(0 24px 60px rgba(6, 8, 20, 0.42)) saturate(0.96) brightness(0.94);
  will-change: transform, opacity;
  backface-visibility: hidden;
}

@media (max-width: 767px) {
  .starback-pose {
    width: min(680px, 124vw);
    /* 手机上再往左推，只留一角做点缀 */
    transform: translate(-50%, -50%) translate(calc(var(--sx, 0vw) - 16vw), var(--sy, 0vh))
      rotate(var(--sr, 0deg)) scale(var(--ss, 1));
  }
}
</style>
