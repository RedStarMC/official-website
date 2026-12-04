<template>
  <section
      id="staff"
      class="relative flex h-screen w-full min-w-[320px] flex-col overflow-hidden"
  >
    <!-- 背景容器 -->
    <div
        class="pointer-events-none absolute inset-0"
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
      <div class="absolute inset-0" style="background: rgba(20, 12, 30, 0.35);"></div>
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
    <div
        class="staff-top absolute z-10 flex flex-col items-center"
        style="left: 50%; top: 7%; transform: translateX(-50%); width: 96%; max-width: 1300px;"
    >
      <!-- 标题行 -->
      <div class="flex items-center self-start" style="margin-left: 0.5%; height: clamp(44px, 5.5vh, 60px);">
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
      <div class="staff-members flex items-end justify-center" style="gap: clamp(12px, 2vw, 32px); margin-top: clamp(14px, 2vh, 26px);">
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
                width: 'clamp(130px, 15vw, 220px)',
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

    <!-- ===== 3D 转盘轮播（稳定 key，动效正常） ===== -->
    <div
        class="staff-carousel absolute z-10 flex flex-col items-center"
        style="left: 50%; bottom: 10vh; transform: translateX(-50%); width: 96%; max-width: 1200px;"
    >
      <div class="flex justify-center" style="margin-bottom: clamp(4px, 0.5vh, 8px);">
        <div
            style="width: 0; height: 0; border-left: 12px solid transparent; border-right: 12px solid transparent; border-top: 16px solid #f472b6; filter: drop-shadow(0 0 8px rgba(244,114,182,0.7));"
        ></div>
      </div>

      <div
          class="carousel-stage"
          :style="{ perspective: '1200px', width: '100%', height: stageHeight + 'px' }"
      >
        <!-- 3D 转盘环：整环旋转，卡片各自绕 Y 轴排布（backface 隐藏避免镜像） -->
        <div class="carousel-ring" :style="{ transform: ringTransform }">
          <div
              v-for="(img, i) in carouselImages"
              :key="i"
              class="carousel-card"
              :class="{ 'is-active': i === activeIndex }"
              :style="ringCardStyle(i)"
              @click="i === activeIndex ? openImageDetail(img) : selectCard(i)"
          >
            <img :src="img.src" :alt="img.title" class="h-full w-full object-cover" />
            <!-- 标题 + 日期叠加在图片底部 -->
            <div
                class="absolute inset-x-0 bottom-0 flex items-end justify-between"
                style="padding: 6px 10px 5px; min-height: 30px; background: linear-gradient(0deg, rgba(0,0,0,0.78) 0%, transparent 100%);"
            >
              <span class="font-outfit font-medium text-white truncate" style="font-size: clamp(0.55rem, 0.75vw, 0.72rem); letter-spacing: 0.05em;">
                {{ img.title }}
              </span>
              <span class="font-jetbrains text-white/70 shrink-0" style="font-size: clamp(0.45rem, 0.6vw, 0.6rem); margin-left: 4px;">
                {{ img.date }}
              </span>
            </div>
          </div>
        </div>

        <button
            class="carousel-arrow absolute z-30 flex items-center justify-center rounded-full text-white transition hover:bg-white/30 active:scale-90"
            style="left: 0; top: 50%; transform: translateY(-50%); width: clamp(32px, 3vw, 40px); height: clamp(32px, 3vw, 40px); font-size: clamp(1.2rem, 1.6vw, 1.6rem); background: rgba(255,255,255,0.14); backdrop-filter: blur(4px);"
            @click="rotate(-1)"
        >
          ‹
        </button>

        <button
            class="carousel-arrow absolute z-30 flex items-center justify-center rounded-full text-white transition hover:bg-white/30 active:scale-90"
            style="right: 0; top: 50%; transform: translateY(-50%); width: clamp(32px, 3vw, 40px); height: clamp(32px, 3vw, 40px); font-size: clamp(1.2rem, 1.6vw, 1.6rem); background: rgba(255,255,255,0.14); backdrop-filter: blur(4px);"
            @click="rotate(1)"
        >
          ›
        </button>
      </div>
    </div>

    <!-- 滚动到 Footer（带弹跳动效） -->
    <div class="absolute z-10 cursor-pointer staff-scroll-indicator" style="left: 50%; bottom: 1.5vh; transform: translateX(-50%);" @click="emit('next')">
      <ScrollIndicator :icon-src="scrollTopIcon" top-text="SCROLL" bottom-text="向下滚动" />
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

// ===== 自动轮播 =====
let autoTimer: ReturnType<typeof setInterval> | null = null
const AUTOPLAY_INTERVAL = 5000 // 5s 自动切换

function startAutoPlay() {
  stopAutoPlay()
  autoTimer = setInterval(() => {
    rotate(1)
  }, AUTOPLAY_INTERVAL)
}

function stopAutoPlay() {
  if (autoTimer) {
    clearInterval(autoTimer)
    autoTimer = null
  }
}

// 用户手动操作后重置计时器
function resetAutoPlay() {
  startAutoPlay()
}

// ===== 3D 转盘（真正的环形轮盘）+ 背景双层交叉淡化 =====
// centerIndex 是「连续」旋转索引，可越界，用于最短路径旋转与整环 rotateY 动画
const centerIndex = ref(0)

// 正面朝向观众的卡片下标（0..n-1）
const activeIndex = computed(() => {
  const n = carouselImages.length
  return ((centerIndex.value % n) + n) % n
})

// 环形几何：n 张卡等距绕 Y 轴排布，整环旋转
const angle = computed(() => 360 / carouselImages.length) // 每张卡 36°
const viewW = ref(typeof window !== 'undefined' ? window.innerWidth : 1440)

function syncViewW() {
  viewW.value = window.innerWidth
}

const cardW = computed(() => {
  const w = viewW.value
  if (w <= 767) return 150
  if (w <= 1180) return 172
  return 200
})
const cardH = computed(() => Math.round(cardW.value * 0.75)) // 4:3

// 半径：相邻卡之间留 gap 间隙（正切半角公式，保证卡片彼此不重叠）
const radius = computed(() => {
  const gap = 22
  const half = cardW.value / 2
  return Math.round((half + gap) / Math.tan((angle.value / 2) * (Math.PI / 180)))
})

// 舞台高度：正面卡片经 perspective 放大后的投影高度 + 上下留白
const stageHeight = computed(() => {
  const scale = 1200 / (1200 - radius.value)
  return Math.round(cardH.value * scale + 64)
})

const ringTransform = computed(() => `rotateY(${-centerIndex.value * angle.value}deg)`)

function ringCardStyle(i: number): Record<string, string> {
  return {
    width: `${cardW.value}px`,
    height: `${cardH.value}px`,
    marginLeft: `${-cardW.value / 2}px`,
    marginTop: `${-cardH.value / 2}px`,
    transform: `rotateY(${i * angle.value}deg) translateZ(${radius.value}px)`,
  }
}

function rotate(dir: number) {
  centerIndex.value += dir
  resetAutoPlay()
}

// 点击侧卡：最短路径旋转到正面
function selectCard(i: number) {
  const n = carouselImages.length
  let delta = ((i - centerIndex.value) % n + n) % n
  if (delta > n / 2) delta -= n
  centerIndex.value += delta
  resetAutoPlay()
}

// 背景：两张 layer 交叉淡化（新图淡入、旧图淡出），避免 10 张全屏模糊层拖累性能
const bgLayerA = reactive<{ src: string; on: boolean }>({ src: carouselImages[0]!.src, on: true })
const bgLayerB = reactive<{ src: string; on: boolean }>({ src: carouselImages[0]!.src, on: false })
let showA = true

function crossfadeTo(src: string) {
  if (!src) return
  if (showA) {
    bgLayerB.src = src
    bgLayerB.on = true
    bgLayerA.on = false
  } else {
    bgLayerA.src = src
    bgLayerA.on = true
    bgLayerB.on = false
  }
  showA = !showA
}

watch(activeIndex, (idx) => {
  const img = carouselImages[idx]
  if (img) crossfadeTo(img.src)
})

onMounted(() => {
  syncViewW()
  window.addEventListener('resize', syncViewW)
  startAutoPlay()
})
onUnmounted(() => {
  window.removeEventListener('resize', syncViewW)
  stopAutoPlay()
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
/* 3D 转盘：整环旋转过渡 */
.carousel-ring {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 0;
  height: 0;
  transform-style: preserve-3d;
  transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}

/* 转盘卡片：位置由 rotateY+translateZ 决定，只过渡配色与阴影 */
.carousel-card {
  position: absolute;
  left: 50%;
  top: 50%;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  overflow: hidden;
  cursor: pointer;
  border-radius: 12px;
  background: rgba(40, 24, 56, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.18);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
  transition: border-color 0.3s ease, box-shadow 0.3s ease;
}
.carousel-card.is-active {
  border: 2px solid rgba(244, 114, 182, 0.85);
  box-shadow: 0 0 20px rgba(244, 114, 182, 0.55), 0 0 40px rgba(244, 114, 182, 0.25);
}

/* 背景双层交叉淡化 */
.staff-bg-layer {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(14px);
  transform: scale(1.3);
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
    transform: translateX(-50%) translateY(0);
  }
  50% {
    transform: translateX(-50%) translateY(-12px);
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

/* ===== 移动端：成员 2×2 网格 + 转盘沉底 ===== */
@media (max-width: 767px) {
  #staff {
    justify-content: flex-start;
    overflow-y: auto;
  }

  .staff-top {
    position: static !important;
    transform: none !important;
    width: 100% !important;
    max-width: none !important;
    padding: 72px 5% 0;
  }

  .staff-top > div:first-child {
    height: auto !important;
  }

  .staff-members {
    display: grid !important;
    grid-template-columns: 1fr 1fr;
    justify-items: center;
    gap: 14px 10px !important;
    width: 100%;
    margin-top: 14px !important;
  }

  .member-card {
    transform: none !important;
    width: 100%;
    align-items: center;
  }

  .member-portrait {
    width: 100% !important;
    max-width: 132px;
    aspect-ratio: 3 / 3.6 !important;
  }

  .member-card span {
    letter-spacing: 0.1em !important;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .staff-carousel {
    position: static !important;
    transform: none !important;
    width: 100% !important;
    max-width: none !important;
    margin-top: auto;
    padding-bottom: 0;
  }

  .staff-scroll-indicator {
    position: static !important;
    transform: none !important;
    margin: 6px auto 0;
    padding-bottom: 12px;
  }

  /* 背景压暗一点，粉紫渐变的名字才看得清 */
  #staff > div:first-child > div:nth-child(2) {
    background: rgba(20, 12, 30, 0.55) !important;
  }
}

/* 矮屏（如 375×667）再收一档，保证转盘和滚动提示都在屏内 */
@media (max-width: 767px) and (max-height: 720px) {
  .staff-top {
    padding-top: 64px;
  }

  .staff-members {
    gap: 6px 8px !important;
    margin-top: 8px !important;
  }

  .member-portrait {
    max-width: 100px;
  }

  .member-card span {
    font-size: 11px !important;
  }

  .staff-carousel {
    margin-top: 4px;
  }

  .staff-scroll-indicator {
    margin-top: 2px !important;
    padding-bottom: 2px;
  }

  .staff-scroll-indicator {
    position: static !important;
    transform: none !important;
    margin: 4px auto 0;
    padding-bottom: 12px;
  }
}
</style>
