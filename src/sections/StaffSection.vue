<template>
  <section
      id="staff"
      ref="sectionRef"
      class="relative flex h-screen w-full min-w-[320px] flex-col overflow-hidden"
  >
    <!-- 背景容器 -->
    <div
        class="pointer-events-none absolute inset-0 overflow-hidden"
        :style="{ borderRadius: 'clamp(20px, 4.1vw, 59px)' }"
    >
      <!-- 背景图：双层交叉淡化（新图淡入、旧图淡出） -->
      <img
          :src="bgLayerA.src"
          alt=""
          class="staff-bg-layer"
          :class="{ 'is-on': bgLayerA.on }"
      />
      <img
          :src="bgLayerB.src"
          alt=""
          class="staff-bg-layer"
          :class="{ 'is-on': bgLayerB.on }"
      />
      <div class="absolute inset-0" style="background: rgba(14, 8, 22, 0.5);"></div>
      <!-- 白色羽化边：沿着圆角向外渐变到白色（模拟原版柔和边缘） -->
      <div
          class="pointer-events-none absolute inset-0"
          :style="{
            borderRadius: 'clamp(20px, 4.1vw, 59px)',
            boxShadow: '0 0 0 1px rgba(255,255,255,0.08), 0 0 clamp(24px, 4vw, 60px) rgba(255,255,255,0.45), 0 0 clamp(48px, 8vw, 120px) rgba(255,255,255,0.22)',
          }"
      ></div>
    </div>

    <!-- ===== 管理组成员区（flex 横排 + 错落，图与标签一体） ===== -->
    <div class="staff-body">
      <div class="staff-top flex flex-col items-center">
      <!-- 标题行 -->
      <div class="flex items-center self-start" style="margin-left: 0.5%; height: clamp(40px, 5vh, 54px);">
        <div
            class="flex items-center justify-center rounded-xl border border-white/20"
            style="width: clamp(32px, 3.33vw, 48px); height: clamp(32px, 3.33vw, 48px); background: rgba(244,114,182,0.2);"
        >
          <img :src="headerIcon" alt="staff" style="width: clamp(16px, 1.67vw, 24px); height: clamp(16px, 1.67vw, 24px);" />
        </div>
        <div class="flex flex-col" style="margin-left: clamp(12px, 1.11vw, 16px);">
          <span class="font-space font-bold text-brand-gold whitespace-nowrap" style="font-size: clamp(1.5rem, 2.5vw, 2.25rem); line-height: 1.1; letter-spacing: -0.03em;">
            管理组成员
          </span>
          <span class="font-jetbrains whitespace-nowrap" style="font-size: clamp(0.75rem, 0.97vw, 0.875rem); letter-spacing: 0.07em; color: rgba(244,114,182,0.7);">
            STAFF MEMBERS
          </span>
        </div>
      </div>

      <!-- 分隔线 -->
      <div class="bg-brand-purple/30 self-start" style="margin-left: 0.5%; margin-top: clamp(6px, 0.6vh, 8px); height: 2px; width: clamp(64px, 8.89vw, 128px);"></div>

      <!-- 4 成员：flex 横排，偶数位下移形成错落，hover 缩放提亮 -->
      <div class="staff-members flex items-end justify-center" style="gap: clamp(12px, 2vw, 32px); margin-top: clamp(10px, 1.5vh, 20px);">
        <div
            v-for="(member, i) in members"
            :key="member.username + i"
            class="member-card flex flex-col items-center cursor-pointer"
            :style="{ transform: i % 2 === 1 ? 'translateY(clamp(10px, 2vh, 26px))' : 'none' }"
            @mouseenter="hoveredPortrait = i"
            @mouseleave="hoveredPortrait = -1"
            @click="openMemberDetail(i)"
        >
          <!-- 竖版大图（无框无阴影） -->
          <div
              :ref="(el) => setPortraitRef(i, el)"
              class="member-portrait overflow-hidden rounded-xl"
              :style="{
                width: 'clamp(100px, 11.2vw, 156px)',
                aspectRatio: '3 / 4.1',
                transform: hoveredPortrait === i ? 'scale(1.05) translateY(-6px)' : 'none',
                filter: hoveredPortrait === i ? 'brightness(1.15)' : 'none',
                transition: 'all 0.3s ease',
              }"
          >
            <img :src="member.avatar" :alt="member.name" class="h-full w-full object-cover" />
          </div>

          <!-- 名字标签（图正下方） -->
          <div class="flex flex-col items-center" style="margin-top: clamp(8px, 1vh, 12px);">
            <span
                class="font-inter font-bold whitespace-nowrap"
                :style="{
                  fontSize: 'clamp(0.9rem, 1.3vw, 1.2rem)',
                  letterSpacing: '0.22em',
                  background: 'linear-gradient(90deg, #f472b6, #c084fc)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                }"
            >
              {{ member.name }}
            </span>
            <span class="font-jetbrains whitespace-nowrap" style="font-size: clamp(0.55rem, 0.75vw, 0.7rem); letter-spacing: 0.1em; color: rgba(255,255,255,0.45); margin-top: 2px;">
              @{{ member.username }}
            </span>
            <span
                class="flex items-center justify-center rounded-full font-inter font-semibold whitespace-nowrap"
                :style="{
                  background: 'linear-gradient(101.06deg, rgba(244,114,182,0.22) 0%, rgba(168,85,247,0.22) 100%)',
                  border: '1px solid rgba(244, 114, 182, 0.35)',
                  color: '#f9c4de',
                  fontSize: 'clamp(0.55rem, 0.72vw, 0.68rem)',
                  letterSpacing: '0.18em',
                  marginTop: 'clamp(4px, 0.5vh, 6px)',
                  padding: 'clamp(2px, 0.3vh, 4px) clamp(8px, 1vw, 12px)',
                }"
            >
              {{ member.role }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- ===== 截图放映台：大画面 + 胶片条 ===== -->
    <div class="staff-gallery z-10">
      <div class="gallery-main">
        <button class="gal-nav gal-prev" aria-label="上一张截图" @click="go(-1)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 5.5 8 12l6.5 6.5" /></svg>
        </button>

        <div
            class="gal-frame"
            :class="{ 'is-dragging': dragging }"
            @pointerdown="onPointerDown"
            @pointermove="onPointerMove"
            @pointerup="onPointerUp"
            @pointercancel="onPointerUp"
            @mouseenter="pauseAutoplay"
            @mouseleave="resumeAutoplay"
        >
          <img :src="shotLayerA.src" class="gal-img" :class="{ 'is-on': shotLayerA.on }" alt="" draggable="false" />
          <img :src="shotLayerB.src" class="gal-img" :class="{ 'is-on': shotLayerB.on }" alt="" draggable="false" />
          <div class="gal-shade"></div>

          <div class="gal-count">
            <b>{{ pad(activeIndex + 1) }}</b><span class="gal-count-sep"></span><i>{{ pad(shots.length) }}</i>
          </div>

          <div class="gal-caption">
            <span class="gal-title">{{ currentShot.title }}</span>
            <span class="gal-date">{{ currentShot.date }}</span>
          </div>

          <div class="gal-progress"><i :key="progressKey" :class="{ 'is-paused': autoplayPaused }"></i></div>
        </div>

        <button class="gal-nav gal-next" aria-label="下一张截图" @click="go(1)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 5.5 16 12l-6.5 6.5" /></svg>
        </button>
      </div>

      <div class="gal-reel" ref="reelRef">
        <button
            v-for="(shot, i) in shots"
            :key="shot.src"
            class="gal-thumb"
            :class="{ 'is-active': i === activeIndex }"
            :aria-label="shot.title"
            @click="jump(i)"
        >
          <img :src="shot.src" :alt="shot.title" draggable="false" />
        </button>
      </div>
    </div>

    <!-- 滚动到 Footer -->
    <div class="staff-hint staff-scroll-indicator cursor-pointer" @click="emit('next')">
      <ScrollIndicator :icon-src="scrollTopIcon" top-text="SCROLL" bottom-text="向下滚动" />
    </div>
  </div>

    <!-- ===== 模态窗口（大窗口 + 真 FLIP 飞行动效） ===== -->
    <transition name="modal-fade">
      <div
          v-if="modalOpen"
          class="fixed inset-0 z-50 flex items-center justify-center"
          style="background: rgba(10, 6, 20, 0.65); backdrop-filter: blur(10px);"
          @click.self="closeModal"
      >
        <div
            class="relative overflow-hidden rounded-3xl"
            :style="{
              width: modalFullscreen ? 'min(96vw, 1500px)' : 'min(92vw, 1200px)',
              maxHeight: '92vh',
              background: 'rgba(30, 18, 42, 0.94)',
              border: '1px solid rgba(244,114,182,0.35)',
              boxShadow: '0 0 60px rgba(244,114,182,0.3), 0 20px 60px rgba(0,0,0,0.5)',
            }"
        >
          <!-- 关闭按钮 -->
          <button
              class="absolute z-20 flex items-center justify-center rounded-full transition hover:bg-white/20"
              style="top: 14px; right: 14px; width: 38px; height: 38px; background: rgba(0,0,0,0.5); color: #fff; font-size: 18px;"
              @click="closeModal"
          >
            ✕
          </button>

          <!-- ===== 模式 A：成员详情（左大图右文字，图片从原位置飞来） ===== -->
          <div v-if="modalMode === 'member' && modalMember" class="flex flex-col md:flex-row" style="maxHeight: 92vh; overflow-y: auto;">
            <div class="shrink-0 md:w-[46%]" style="overflow: hidden;">
              <img
                  ref="memberModalImg"
                  :src="modalMember.avatar"
                  :alt="modalMember.name"
                  class="w-full object-cover"
                  style="min-height: 320px; max-height: 640px; will-change: transform;"
              />
            </div>
            <div class="flex flex-col justify-center" style="padding: clamp(24px, 3.5vw, 44px);">
              <span class="stagger-item font-inter font-bold text-white" :class="textRevealed ? 'revealed' : ''" style="font-size: clamp(1.6rem, 2.8vw, 2.4rem); letter-spacing: 0.06em; animation-delay: 0s;">
                {{ modalMember.name }}
              </span>
              <span class="stagger-item font-jetbrains" :class="textRevealed ? 'revealed' : ''" style="font-size: clamp(0.8rem, 1.1vw, 1rem); color: rgba(244,114,182,0.85); margin-top: 6px; letter-spacing: 0.12em; animation-delay: 0.12s;">
                @{{ modalMember.username }}
              </span>
              <span
                  class="stagger-item self-start flex items-center justify-center rounded-full font-inter font-semibold"
                  :class="textRevealed ? 'revealed' : ''"
                  style="margin-top: 14px; padding: 6px 18px; font-size: clamp(0.7rem, 0.9vw, 0.85rem); letter-spacing: 0.14em; color: #f8b4d4; background: linear-gradient(101.06deg, rgba(244,114,182,0.25) 0%, rgba(168,85,247,0.25) 100%); border: 1px solid rgba(244,114,182,0.35); animation-delay: 0.24s;"
              >
                {{ modalMember.role }}
              </span>
              <p class="stagger-item font-noto leading-relaxed" :class="textRevealed ? 'revealed' : ''" style="margin-top: 18px; font-size: clamp(0.85rem, 1.15vw, 1.05rem); color: rgba(255,255,255,0.8); line-height: 1.9; animation-delay: 0.36s;">
                {{ modalMember.desc }}
              </p>
            </div>
          </div>

          <!-- ===== 模式 B：图片详情（大图接近全屏） ===== -->
          <div v-else-if="modalMode === 'image' && modalImage" class="flex flex-col" style="maxHeight: 92vh; overflow-y: auto;">
            <div class="relative w-full flex-1 flex items-center justify-center" style="min-height: 46vh;">
              <img :src="modalImage.src" :alt="modalImage.title" class="max-w-full object-contain" style="max-height: 66vh;" />
            </div>
            <div
                class="relative flex items-start gap-3 rounded-2xl"
                style="margin: 14px 18px 18px; padding: 16px 20px; background: rgba(40, 24, 56, 0.95); border: 1px solid rgba(244,114,182,0.3); box-shadow: 0 8px 30px rgba(0,0,0,0.4);"
            >
              <div class="shrink-0 flex flex-col items-center" style="min-width: 60px;">
                <span class="font-jetbrains text-white/85" style="font-size: clamp(0.7rem, 0.9vw, 0.85rem); letter-spacing: 0.08em;">{{ modalImage.date }}</span>
                <span class="h-px w-full" style="background: rgba(244,114,182,0.4); margin-top: 6px;"></span>
              </div>
              <div class="flex flex-col min-w-0">
                <span class="font-outfit font-bold text-white" style="font-size: clamp(1rem, 1.3vw, 1.2rem); letter-spacing: 0.05em;">
                  {{ modalImage.title }}
                </span>
                <p class="font-noto" style="margin-top: 6px; font-size: clamp(0.78rem, 1vw, 0.9rem); color: rgba(255,255,255,0.7); line-height: 1.8;">
                  {{ modalImage.desc }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </section>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import ScrollIndicator from '../components/ScrollIndicator.vue'

defineProps<{ currentIndex: number }>()
const emit = defineEmits<{ next: []; prev: []; navigate: [index: number] }>()

const headerIcon = 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80948904249/ace0/d7da/bafb/b4d3db2f20d80b43fcb2787d255ff382.png'
const scrollTopIcon = 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80948902681/b7d8/4439/36a1/1b4e3c49ee1940a531feed7547a3f7ee.png'

interface Member { name: string; username: string; role: string; avatar: string; desc: string }
interface CarouselImage { src: string; label: string; title: string; date: string; desc: string }

const members: Member[] = [
  { name: '稳健/文件', username: 'wenjian_doc', role: '26年暑假腐竹', avatar: 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80948900575/1bff/07ce/caea/d29961c62960038d448862ad5c076782.png', desc: 'RedStarMC 服务器腐竹，负责服务器整体运营、规划与发展方向，是社区的创建者与核心管理者。' },
  { name: '苹果', username: 'pingguomc', role: '运行维护', avatar: 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80948900567/d8a9/6056/6b35/62301ce030903a8b5618be81dcfe2a3e.png', desc: '负责服务器日常运维、插件管理与技术保障，确保服务器稳定运行，为玩家提供流畅的游戏体验。' },
  { name: '稳健/文件', username: 'wenjian_doc', role: '26年暑假腐竹', avatar: 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80948900567/d8a9/6056/6b35/62301ce030903a8b5618be81dcfe2a3e.png', desc: 'RedStarMC 服务器腐竹，负责服务器整体运营、规划与发展方向，是社区的创建者与核心管理者。' },
  { name: '稳健/文件', username: 'wenjian_doc', role: '26年暑假腐竹', avatar: 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80948900567/d8a9/6056/6b35/62301ce030903a8b5618be81dcfe2a3e.png', desc: 'RedStarMC 服务器腐竹，负责服务器整体运营、规划与发展方向，是社区的创建者与核心管理者。' },
]

const carouselImages: CarouselImage[] = [
  { src: '/staff/staff1.png', label: '图1', title: '主城俯瞰', date: '2026.8.21', desc: 'RedStarMC 主城全景截图，从高处俯瞰整座主城建筑群。' },
  { src: '/staff/staff2.png', label: '图2', title: '主城街道', date: '2026.8.21', desc: '主城内部街道细节，展示玩家建造的精美建筑与道路规划。' },
  { src: '/staff/staff3.png', label: '图3', title: '建筑群一角', date: '2026.8.21', desc: '主城特色建筑群一角，红石科技与建筑艺术的结合。' },
  { src: '/staff/staff4.png', label: '图4', title: '夜景主城', date: '2026.8.21', desc: '夜晚的主城灯火通明，氛围感十足的游戏场景。' },
  { src: '/staff/staff5.png', label: '图5', title: '生存基地', date: '2026.8.21', desc: '生存服务器中的大型玩家基地，展示社区玩家的建设成果。' },
  { src: '/staff/staff6.png', label: '图6', title: '自然风景', date: '2026.8.21', desc: '服务器世界中的自然景观，山川河流与茂密森林。' },
  { src: '/staff/staff7.png', label: '图7', title: '活动场地', date: '2026.8.21', desc: '社区活动专用场地布置，为各类节日活动准备的舞台。' },
  { src: '/staff/staff8.png', label: '图8', title: '合作建筑', date: '2026.8.21', desc: '多位玩家合作建造的大型项目，见证社区的凝聚力。' },
  { src: '/staff/staff-bg.jpg', label: '图9', title: '服务器全景', date: '2026.8.21', desc: '服务器世界全景截图，广阔的探索区域等待玩家冒险。' },
  { src: '/staff/staff-bg2.jpg', label: '图10', title: '地标特写', date: '2026.8.21', desc: '服务器内知名地标的近距离特写，细节丰富。' },
]

// ===== hover =====
const hoveredPortrait = ref(-1)

// ===== 截图放映台：索引 / 交叉淡化 / 自动播放 / 拖拽 / 键盘 =====
const shots = carouselImages
const activeIndex = ref(0)
const currentShot = computed(() => shots[activeIndex.value] ?? shots[0]!)

const pad = (n: number) => String(n).padStart(2, '0')

// 主画面双层交叉淡化（新图淡入、旧图淡出）
const shotLayerA = reactive<{ src: string; on: boolean }>({ src: shots[0]!.src, on: true })
const shotLayerB = reactive<{ src: string; on: boolean }>({ src: shots[0]!.src, on: false })
let shotFrontA = true

function showShot(src: string) {
  if (!src) return
  if (shotFrontA) {
    shotLayerB.src = src
    shotLayerB.on = true
    shotLayerA.on = false
  } else {
    shotLayerA.src = src
    shotLayerA.on = true
    shotLayerB.on = false
  }
  shotFrontA = !shotFrontA
}

// 背景双层交叉淡化（全屏模糊底）
const bgLayerA = reactive<{ src: string; on: boolean }>({ src: shots[0]!.src, on: true })
const bgLayerB = reactive<{ src: string; on: boolean }>({ src: shots[0]!.src, on: false })
let bgFrontA = true

function crossfadeTo(src: string) {
  if (!src) return
  if (bgFrontA) {
    bgLayerB.src = src
    bgLayerB.on = true
    bgLayerA.on = false
  } else {
    bgLayerA.src = src
    bgLayerA.on = true
    bgLayerB.on = false
  }
  bgFrontA = !bgFrontA
}

// 胶片条：跟随当前帧滚到可视区中间
const reelRef = ref<HTMLElement | null>(null)

function centerThumb() {
  const el = reelRef.value
  if (!el) return
  const btn = el.children[activeIndex.value] as HTMLElement | undefined
  if (!btn) return
  const target = btn.offsetLeft - (el.clientWidth - btn.clientWidth) / 2
  el.scrollTo({ left: Math.max(0, target), behavior: 'smooth' })
}

watch(activeIndex, () => nextTick(centerThumb))

function show(idx: number, restart = true) {
  const n = shots.length
  if (!n) return
  activeIndex.value = ((idx % n) + n) % n
  const shot = shots[activeIndex.value]
  if (!shot) return
  showShot(shot.src)
  crossfadeTo(shot.src)
  if (restart) scheduleAutoplay()
}

function go(delta: number) {
  show(activeIndex.value + delta)
}

function jump(i: number) {
  show(i)
}

// ---- 自动播放（底部进度条同步） ----
const AUTOPLAY_MS = 5200
const autoplayPaused = ref(false)
const progressKey = ref(0)
let autoTimer: ReturnType<typeof setTimeout> | null = null

function clearAutoplay() {
  if (autoTimer) {
    clearTimeout(autoTimer)
    autoTimer = null
  }
}

function scheduleAutoplay() {
  clearAutoplay()
  progressKey.value += 1
  if (autoplayPaused.value) return
  autoTimer = setTimeout(() => {
    show(activeIndex.value + 1, false)
    scheduleAutoplay()
  }, AUTOPLAY_MS)
}

function pauseAutoplay() {
  autoplayPaused.value = true
  clearAutoplay()
}

function resumeAutoplay() {
  autoplayPaused.value = false
  scheduleAutoplay()
}

// ---- 拖拽切换 / 单击看大图 ----
const dragging = ref(false)
let dragStartX = 0
let dragMoved = false

function onPointerDown(e: PointerEvent) {
  dragging.value = true
  dragMoved = false
  dragStartX = e.clientX
  clearAutoplay()
  ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
}

function onPointerMove(e: PointerEvent) {
  if (!dragging.value) return
  if (Math.abs(e.clientX - dragStartX) > 8) dragMoved = true
}

function onPointerUp(e: PointerEvent) {
  if (!dragging.value) return
  dragging.value = false
  const dx = e.clientX - dragStartX
  if (Math.abs(dx) > 56) {
    go(dx < 0 ? 1 : -1)
  } else if (!dragMoved) {
    const shot = shots[activeIndex.value]
    if (shot) openImageDetail(shot)
  }
  resumeAutoplay()
}

// ---- 键盘：仅当本节占据屏幕主体时响应 ← / → ----
const sectionRef = ref<HTMLElement | null>(null)
const sectionVisible = ref(false)
let sectionObserver: IntersectionObserver | null = null

function onKeyDown(e: KeyboardEvent) {
  if (!sectionVisible.value) return
  if (e.key === 'ArrowLeft') {
    e.preventDefault()
    go(-1)
  } else if (e.key === 'ArrowRight') {
    e.preventDefault()
    go(1)
  }
}

onMounted(() => {
  scheduleAutoplay()
  window.addEventListener('keydown', onKeyDown)
  if (sectionRef.value && typeof IntersectionObserver !== 'undefined') {
    sectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        sectionVisible.value = !!entry && entry.isIntersecting && entry.intersectionRatio > 0.55
      },
      { threshold: [0, 0.55, 1] }
    )
    sectionObserver.observe(sectionRef.value)
  }
})

onUnmounted(() => {
  clearAutoplay()
  window.removeEventListener('keydown', onKeyDown)
  sectionObserver?.disconnect()
})

// ===== 模态窗口 + 真 FLIP 飞行动效 =====
const modalOpen = ref(false)
const modalMode = ref<'member' | 'image'>('member')
const modalMember = ref<Member | null>(null)
const modalImage = ref<CarouselImage | null>(null)
const modalFullscreen = ref(false)
const memberModalImg = ref<HTMLElement | null>(null)
const textRevealed = ref(false)
let revealTimer: ReturnType<typeof setTimeout> | null = null

const portraitEls: Array<HTMLElement | null> = []

function setPortraitRef(index: number, el: unknown) {
  portraitEls[index] = el as HTMLElement | null
}

// FLIP：图片从原位置（x1,y1）飞入窗口中位置（x2,y2）
async function openMemberDetail(index: number) {
  const fromEl = portraitEls[index]
  if (!fromEl) {
    // 无原图引用（如直接点名字），退化为普通打开
    modalMode.value = 'member'
    modalMember.value = members[index] ?? null
    modalImage.value = null
    modalFullscreen.value = false
    modalOpen.value = true
    return
  }
  const from = fromEl.getBoundingClientRect()

  modalMode.value = 'member'
  modalMember.value = members[index] ?? null
  modalImage.value = null
  modalFullscreen.value = false
  modalOpen.value = true

  await nextTick()
  const toEl = memberModalImg.value
  if (!toEl) return
  const to = toEl.getBoundingClientRect()

  // 计算位移和缩放（from -> to）
  const deltaX = from.left - to.left
  const deltaY = from.top - to.top
  const scaleX = from.width / to.width
  const scaleY = from.height / to.height

  // 1. 先无过渡地把图片放到"起始位置"（即视觉上还在原处）
  toEl.style.transition = 'none'
  toEl.style.transformOrigin = '0 0'
  toEl.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(${scaleX}, ${scaleY})`

  // 2. 强制 reflow，确保起始状态已应用
  void toEl.offsetWidth

  // 3. 加过渡，动画到最终位置（x2, y2）
  toEl.style.transition = 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)'
  toEl.style.transform = 'translate(0, 0) scale(1)'

  // 4. 图片动画到位后（650ms），文字依次从左滑入
  textRevealed.value = false
  if (revealTimer) clearTimeout(revealTimer)
  revealTimer = setTimeout(() => {
    textRevealed.value = true
  }, 650)
}

function openImageDetail(img: CarouselImage) {
  modalMode.value = 'image'
  modalImage.value = img
  modalMember.value = null
  modalFullscreen.value = true
  modalOpen.value = true
}

function closeModal() {
  modalOpen.value = false
  textRevealed.value = false
  if (revealTimer) clearTimeout(revealTimer)
}
</script>

<style scoped>
/* ===== 布局骨架 ===== */
.staff-body {
  position: relative;
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
  padding: clamp(84px, 9.4vh, 96px) 0 clamp(2px, 0.6vh, 8px);
}

.staff-top {
  display: flex;
  flex: 0 0 auto;
  flex-direction: column;
  align-items: center;
  width: min(96%, 1300px);
}

/* ===== 放映台 ===== */
.staff-gallery {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(8px, 1.1vh, 13px);
  width: min(96%, 1180px);
  margin-top: auto;
}

.gallery-main {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(8px, 1vw, 18px);
  width: 100%;
}

.gal-frame::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    linear-gradient(180deg, rgba(6, 4, 12, 0.62) 0%, rgba(6, 4, 12, 0.12) 26%, rgba(6, 4, 12, 0) 46%),
    linear-gradient(0deg, rgba(6, 4, 12, 0.78) 0%, rgba(6, 4, 12, 0.2) 30%, rgba(6, 4, 12, 0) 52%);
  z-index: 1;
}
.gal-frame {
  position: relative;
  width: clamp(300px, 55vh, 600px);
  max-width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: clamp(10px, 1.1vw, 16px);
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: #140d20;
  box-shadow: 0 30px 70px -30px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.07);
  cursor: grab;
  touch-action: pan-y;
}
.gal-frame.is-dragging {
  cursor: grabbing;
}

.gal-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transform: scale(1.07);
  transition: opacity 0.75s ease, transform 9s linear;
  will-change: opacity, transform;
  user-select: none;
}
.gal-img.is-on {
  opacity: 1;
  transform: scale(1);
}

.gal-shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(8, 6, 16, 0.3) 0%, rgba(8, 6, 16, 0) 36%, rgba(8, 6, 16, 0.12) 64%, rgba(8, 6, 16, 0.76) 100%);
  pointer-events: none;
}

.gal-count {
  position: absolute;
  z-index: 2;
  top: clamp(10px, 1.4vh, 16px);
  left: clamp(12px, 1.2vw, 18px);
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: clamp(10px, 0.8vw, 12px);
  letter-spacing: 0.16em;
  color: rgba(255, 255, 255, 0.92);
  pointer-events: none;
}
.gal-count b {
  font-weight: 700;
}
.gal-count i {
  font-style: normal;
  color: rgba(255, 255, 255, 0.45);
}
.gal-count-sep {
  width: 14px;
  height: 1px;
  background: rgba(255, 255, 255, 0.45);
}

.gal-caption {
  position: absolute;
  z-index: 2;
  left: clamp(12px, 1.2vw, 18px);
  bottom: clamp(12px, 1.6vh, 18px);
  display: flex;
  flex-direction: column;
  gap: 4px;
  pointer-events: none;
}
.gal-title {
  font-family: 'Outfit', ui-sans-serif, sans-serif;
  font-size: clamp(0.92rem, 1.1vw, 1.12rem);
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #fff;
  text-shadow: 0 2px 14px rgba(0, 0, 0, 0.65);
}
.gal-date {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: clamp(9px, 0.62vw, 10px);
  letter-spacing: 0.14em;
  color: rgba(255, 255, 255, 0.62);
}

.gal-progress {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  background: rgba(255, 255, 255, 0.13);
  pointer-events: none;
  z-index: 2;
}
.gal-progress i {
  display: block;
  height: 100%;
  transform-origin: left center;
  background: linear-gradient(90deg, #f472b6, #c084fc);
  animation: galFill 5.2s linear forwards;
}
.gal-progress i.is-paused {
  animation-play-state: paused;
}

@keyframes galFill {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

.gal-nav {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: clamp(34px, 3.2vw, 44px);
  height: clamp(34px, 3.2vw, 44px);
  border-radius: 50%;
  color: #fff;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  transition: background 0.25s, border-color 0.25s, transform 0.25s;
}
.gal-nav svg {
  width: 46%;
  height: 46%;
}
.gal-nav:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.42);
  transform: scale(1.06);
}
.gal-nav:active {
  transform: scale(0.92);
}

.gal-reel {
  display: flex;
  width: 100%;
  justify-content: center;
  gap: clamp(5px, 0.55vw, 8px);
  overflow-x: auto;
  padding: 2px 2px 2px;
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.gal-reel::-webkit-scrollbar {
  display: none;
}
.gal-thumb {
  flex: 0 0 auto;
  width: clamp(46px, 4vw, 66px);
  aspect-ratio: 16 / 10;
  padding: 0;
  overflow: hidden;
  border-radius: 7px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: #1a1226;
  opacity: 0.42;
  transition: opacity 0.25s, transform 0.25s, border-color 0.25s, box-shadow 0.25s;
}
.gal-thumb img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.gal-thumb:hover {
  opacity: 0.82;
}
.gal-thumb.is-active {
  opacity: 1;
  border-color: rgba(244, 114, 182, 0.9);
  box-shadow: 0 0 0 2px rgba(244, 114, 182, 0.22), 0 8px 20px -10px rgba(244, 114, 182, 0.75);
  transform: translateY(-2px);
}

.staff-hint {
  cursor: pointer;
  margin-top: 10px;
  flex: 0 0 auto;
}

/* 背景双层交叉淡化 */
.staff-bg-layer {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(26px) saturate(0.85) brightness(0.5);
  transform: scale(1.06);
  opacity: 0;
  transition: opacity 0.9s ease-out;
  will-change: opacity;
}
.staff-bg-layer.is-on {
  opacity: 1;
}

/* 滚动标弹跳（与第一页一致） */
@keyframes staffBounce {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}
.staff-scroll-indicator {
  animation: staffBounce 1.5s ease-in-out infinite;
}

/* 模态遮罩 */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.3s ease;
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

/* 窗口文字：从左依次滑入 */
@keyframes slideInText {
  from {
    opacity: 0;
    transform: translateX(-28px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
.stagger-item {
  opacity: 0;
}
.stagger-item.revealed {
  animation: slideInText 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

/* ===== 移动端：成员 2×2 网格 + 放映台沉底 ===== */
@media (max-width: 767px) {
  .staff-body {
    height: auto;
    min-height: 100%;
    justify-content: flex-start;
    padding: 66px 0 8px;
  }

  .staff-top {
    width: 100%;
    padding: 0 5%;
  }

  .staff-members {
    display: grid !important;
    grid-template-columns: 1fr 1fr;
    justify-items: center;
    gap: 8px 10px !important;
    width: 100%;
    margin-top: 12px !important;
  }

  .member-card {
    transform: none !important;
    width: 100%;
    align-items: center;
  }

  .member-portrait {
    width: 100% !important;
    max-width: 98px;
    aspect-ratio: 3 / 3.4 !important;
  }

  .member-card span {
    letter-spacing: 0.1em !important;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .staff-gallery {
    margin-top: 12px;
    width: 100%;
    padding: 0 4%;
    gap: 10px;
  }

  .gallery-main {
    gap: 0;
  }

  .gal-frame {
    width: 100%;
    border-radius: 12px;
  }

  .gal-nav {
    position: absolute;
    top: 50%;
    margin-top: -18px;
    width: 36px;
    height: 36px;
    z-index: 4;
  }
  .gal-prev {
    left: 8px;
  }
  .gal-next {
    right: 8px;
  }

  .gal-thumb {
    width: 50px;
  }

  .staff-hint {
    margin-top: 8px;
  }

  /* 背景压暗一点，粉紫渐变的名字才看得清 */
  #staff > div:first-child > div:nth-child(2) {
    background: rgba(20, 12, 30, 0.55) !important;
  }
}

/* 矮屏（如 375×667）再收一档 */
@media (max-width: 767px) and (max-height: 740px) {
  .staff-body {
    padding-top: 62px;
  }

  .staff-members {
    gap: 8px 8px !important;
    margin-top: 8px !important;
  }

  .member-portrait {
    max-width: 98px;
  }

  .staff-gallery {
    margin-top: 8px;
    gap: 8px;
  }

  .gal-thumb {
    width: 50px;
  }
}
</style>
