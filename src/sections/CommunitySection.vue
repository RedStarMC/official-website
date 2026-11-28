<template>
  <section
      id="community"
      class="relative h-screen w-full min-w-[320px] overflow-hidden"
      :style="{ background: 'linear-gradient(180deg, #692823 0%, #2d1b3d 45.71%, #1a1a2e 100%)' }"
  >
    <!-- 背景大图 -->
    <img
        :src="bgImage"
        alt=""
        class="comm-bg pointer-events-none absolute object-cover"
        :style="{
        left: '-43.33%',
        top: '-11.23%',
        width: '126.04%',
        height: '174.8%',
      }"
    />

    <!-- 内容容器：水平居中 + 垂直居中（内容超高时可内部滚动） -->
    <div class="comm-scroll absolute inset-0 z-10 overflow-y-auto">
      <div class="comm-body flex min-h-full flex-col items-center justify-center">

        <!-- 社区简介卡片 -->
        <div
            class="comm-about flex flex-col rounded-lg border border-white/10 bg-white/5"
            :class="cardAnim('center-up')"
            style="width: min(65.28%, 1000px);"
        >
          <!-- 表头 -->
          <div class="flex items-center gap-2.5" style="margin-left: clamp(16px, 1.67vw, 24px); margin-top: clamp(16px, 1.67vw, 24px);">
            <span class="w-1 rounded-full bg-brand-red animate-bar-grow" style="height: clamp(20px, 1.94vh, 28px);"></span>
            <span
                class="font-outfit font-bold leading-[1.5] text-white whitespace-nowrap"
                style="font-size: clamp(1.5rem, 2.5vw, 2.25rem); letter-spacing: 0.14em;"
            >
              社区简介
            </span>
          </div>

          <!-- 描述文字 -->
          <p
              class="font-noto font-medium leading-[1.625] text-white/69"
              style="font-size: clamp(0.75rem, 0.97vw, 0.875rem); letter-spacing: clamp(2px, 0.35vw, 5px); margin: clamp(12px, 0.83vw, 16px) auto 0; width: 94.68%;"
          >
            RedStarMC 是一个致力于提供纯净、稳定、友好的 Minecraft 生存服务器。我们坚持公益运营，拒绝任何付费赢元素，让每一位玩家都能在同一起跑线上享受游戏的乐趣。服务器采用先进的跨版本技术，支持 Java 版 1.8 至 1.21.11 的玩家同时在线游玩。我们拥有完善的防熊系统和活跃的管理团队，确保社区秩序井然，让你的每一次建造都能安心留存。
          </p>

          <!-- 分割线：分割简介内容与 Wiki 按钮 -->
          <div class="h-px w-full bg-white/15" style="margin-top: clamp(14px, 1.2vw, 18px);"></div>

          <!-- 底部按钮行 -->
          <div class="flex items-center justify-end" style="padding: clamp(12px, 1.11vw, 16px) clamp(16px, 1.67vw, 24px) clamp(14px, 1.2vw, 18px);">
            <a
                href="https://wiki.redstarmc.top"
                class="flex items-center justify-center gap-2 rounded-full bg-brand-red font-outfit font-bold whitespace-nowrap transition-transform hover:scale-105"
                style="height: clamp(30px, 2.63vh, 38px); padding: 0 clamp(16px, 1.39vw, 24px); font-size: clamp(0.75rem, 1.11vw, 1rem); letter-spacing: 0.06em; color: #ffffff;"
            >
              <span>跳转至 Wiki 查看更多</span>
              <img :src="arrowIcon" alt="arrow" class="h-5 w-5" />
            </a>
          </div>
        </div>

        <!-- 双列区 -->
        <div class="comm-cols flex items-stretch" style="width: min(65.28%, 1000px); gap: 2.13%; margin-top: clamp(14px, 2vh, 26px);">
          <!-- 左：IP 信息卡 -->
          <div
              class="comm-ip flex flex-col overflow-hidden rounded-lg border border-white/10 bg-white/5"
              :class="cardAnim('left')"
              style="width: 40%;"
          >
            <div class="flex flex-1 flex-col" style="padding: clamp(12px, 0.83vw, 16px); gap: clamp(12px, 1vw, 16px);">
              <!-- Java 版 -->
              <div class="flex flex-col gap-1.5">
                <div class="flex items-center gap-2">
                  <img :src="javaIcon" alt="java" class="shrink-0" style="width: clamp(16px, 1.39vw, 20px); height: clamp(16px, 1.39vw, 20px);" />
                  <span class="font-noto text-white/60 whitespace-nowrap" style="font-size: clamp(0.625rem, 0.83vw, 0.75rem); letter-spacing: 0.36em;">Java版 IP</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="font-outfit font-bold text-white" style="font-size: clamp(0.75rem, 1.11vw, 1rem); letter-spacing: 0.04em; word-break: break-all; flex: 1; min-width: 0;">
                    mc.redstarmc.top
                  </span>
                  <button
                      class="copy-btn rounded-lg font-outfit font-bold text-white whitespace-nowrap transition-all"
                      :class="copiedKey === 'java' ? 'bg-green-600' : 'bg-brand-red hover:bg-brand-red/85'"
                      @click="copyToClipboard('mc.redstarmc.top', 'java')"
                  >
                    {{ copiedKey === 'java' ? '✓ 已复制' : '复制' }}
                  </button>
                </div>
              </div>

              <!-- 备用 IP -->
              <div class="flex flex-col gap-1.5">
                <div class="flex items-center gap-2">
                  <img :src="backupIcon" alt="backup" class="shrink-0" style="width: clamp(16px, 1.39vw, 20px); height: clamp(16px, 1.39vw, 20px);" />
                  <span class="font-noto text-white/60 whitespace-nowrap" style="font-size: clamp(0.625rem, 0.83vw, 0.75rem); letter-spacing: 0.36em;">备用 IP</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="font-outfit font-bold text-white" style="font-size: clamp(0.75rem, 1.11vw, 1rem); letter-spacing: 0.04em; word-break: break-all; flex: 1; min-width: 0;">
                    mcbei.redstarmc.top
                  </span>
                  <button
                      class="copy-btn rounded-lg font-outfit font-bold text-white whitespace-nowrap transition-all"
                      :class="copiedKey === 'backup' ? 'bg-green-600' : 'bg-brand-red hover:bg-brand-red/85'"
                      @click="copyToClipboard('mcbei.redstarmc.top', 'backup')"
                  >
                    {{ copiedKey === 'backup' ? '✓ 已复制' : '复制' }}
                  </button>
                </div>
              </div>

              <!-- 基岩版 -->
              <div class="flex flex-col gap-1.5">
                <div class="flex items-center gap-2">
                  <img :src="bedrockIcon" alt="bedrock" class="shrink-0" style="width: clamp(16px, 1.39vw, 20px); height: clamp(16px, 1.39vw, 20px);" />
                  <span class="font-noto text-white/60 whitespace-nowrap" style="font-size: clamp(0.625rem, 0.83vw, 0.75rem); letter-spacing: 0.36em;">基岩版 IP</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="font-outfit font-bold text-white" style="font-size: clamp(0.75rem, 1.11vw, 1rem); letter-spacing: 0.04em; word-break: break-all; flex: 1; min-width: 0;">
                    mcbr.redstarmc.top:19132
                  </span>
                  <button
                      class="copy-btn rounded-lg font-outfit font-bold text-white whitespace-nowrap transition-all"
                      :class="copiedKey === 'bedrock' ? 'bg-green-600' : 'bg-brand-red hover:bg-brand-red/85'"
                      @click="copyToClipboard('mcbr.redstarmc.top:19132', 'bedrock')"
                  >
                    {{ copiedKey === 'bedrock' ? '✓ 已复制' : '复制' }}
                  </button>
                </div>
              </div>
            </div>

            <!-- 底部版本信息 -->
            <div class="flex items-center justify-between border-t border-white/10 bg-white/5" style="padding: clamp(4px, 0.28vw, 8px) clamp(12px, 0.83vw, 16px);">
              <span class="font-outfit text-white/80" style="font-size: clamp(0.625rem, 0.83vw, 0.75rem); letter-spacing: 0.06em;">
                Java 1.8 - 1.21.11
              </span>
              <span class="font-outfit text-white/80" style="font-size: clamp(0.625rem, 0.83vw, 0.75rem); letter-spacing: 0.36em;">
                基岩版最新版本
              </span>
            </div>
          </div>

          <!-- 右：新闻卡 -->
          <div
              class="comm-news flex flex-col overflow-hidden rounded-lg border border-white/10 bg-white/5"
              :class="cardAnim('right')"
              style="width: 57.87%;"
          >
            <!-- 表头 -->
            <div class="flex items-center" style="margin: clamp(12px, 0.83vw, 16px) 0 0 clamp(12px, 0.83vw, 16px);">
              <span class="w-1 rounded-full bg-brand-red" style="height: clamp(12px, 0.83vw, 16px);"></span>
              <span class="font-outfit font-bold text-white" style="font-size: clamp(0.875rem, 1.11vw, 1rem); margin-left: clamp(6px, 0.42vw, 8px);">最新动态</span>
              <span class="font-noto text-white/30" style="font-size: clamp(0.625rem, 0.83vw, 0.75rem); margin-left: clamp(4px, 0.28vw, 6px);">NEWS</span>
            </div>

            <!-- Tabs（可筛选） -->
            <div class="flex" style="margin: clamp(8px, 0.56vw, 12px) 0 0 clamp(12px, 0.83vw, 16px); gap: clamp(4px, 0.28vw, 8px);">
              <button
                  v-for="tab in newsTabs"
                  :key="tab"
                  class="flex items-center justify-center rounded-full font-outfit font-medium whitespace-nowrap transition-colors cursor-pointer"
                  :class="activeTab === tab ? 'border border-brand-red bg-brand-red text-white' : 'border border-white/20 text-white/60 hover:text-white hover:border-white/40'"
                  style="font-size: clamp(0.625rem, 0.83vw, 0.75rem); height: clamp(22px, 1.52vh, 28px); padding: 0 clamp(8px, 0.56vw, 12px);"
                  @click="switchTab(tab)"
              >
                {{ tab }}
              </button>
            </div>

            <!-- News items（4 条可见，可滚动 + 可翻页，inner-scroll 阻止滚轮冒泡） -->
            <div class="comm-news-list flex flex-col overflow-y-auto inner-scroll" style="margin-top: clamp(6px, 0.42vw, 8px); max-height: 172px; flex-shrink: 0; scrollbar-width: thin; scrollbar-color: rgba(255,255,255,0.25) transparent;">
              <div
                  v-for="(news, i) in pagedNews"
                  :key="news.title + i"
                  class="flex flex-col"
                  :class="i < pagedNews.length - 1 ? 'border-b border-white/10' : ''"
                  style="padding: clamp(6px, 0.42vw, 8px) clamp(12px, 0.83vw, 16px);"
              >
                <div class="flex items-center gap-2">
                  <span
                      class="flex items-center justify-center rounded-full font-inter font-medium text-white whitespace-nowrap"
                      :style="{
                      fontSize: 'clamp(0.625rem, 0.76vw, 0.6875rem)',
                      height: 'clamp(16px, 1.39vh, 20px)',
                      padding: '0 clamp(6px, 0.42vw, 8px)',
                      backgroundColor: news.badgeColor,
                    }"
                  >
                    {{ news.badge }}
                  </span>
                  <span class="font-noto text-white/40" style="font-size: clamp(0.625rem, 0.83vw, 0.75rem);">{{ news.date }}</span>
                  <a href="https://wiki.redstarmc.top/news" class="ml-auto flex items-center gap-1 font-noto hover:text-white" style="font-size: clamp(0.625rem, 0.83vw, 0.75rem); color: rgba(255,255,255,0.78);">
                    <span>阅读更多</span>
                    <img :src="readMoreIcon" alt="arrow" class="h-3 w-3" />
                  </a>
                </div>
                <span class="font-outfit font-medium text-white" style="font-size: clamp(0.625rem, 0.83vw, 0.75rem); margin-top: clamp(3px, 0.21vw, 4px);">
                  {{ news.title }}
                </span>
              </div>

              <!-- 空态 -->
              <div v-if="pagedNews.length === 0" class="font-noto text-white/40" style="padding: clamp(12px, 1.11vw, 18px); font-size: clamp(0.75rem, 0.83vw, 0.875rem);">
                暂无相关动态。
              </div>
            </div>

            <!-- 底部：分页 + 更多新闻 -->
            <div class="mt-auto flex items-center justify-between border-t border-white/10" style="padding: clamp(6px, 0.42vw, 8px) clamp(12px, 0.83vw, 16px);">
              <div class="flex items-center gap-1.5">
                <button
                    v-for="pg in totalPages"
                    :key="pg"
                    class="flex items-center justify-center rounded-full font-outfit font-medium transition-colors cursor-pointer"
                    :class="currentPage === pg ? 'bg-brand-red text-white' : 'text-white/50 hover:text-white hover:bg-white/10'"
                    style="width: clamp(22px, 1.8vw, 26px); height: clamp(22px, 1.8vw, 26px); font-size: clamp(0.625rem, 0.76vw, 0.75rem);"
                    @click="currentPage = pg"
                >
                  {{ pg }}
                </button>
              </div>
              <a href="https://wiki.redstarmc.top/news" class="flex items-center gap-1 font-outfit font-medium" style="font-size: clamp(0.625rem, 0.83vw, 0.75rem); color: #e53935;">
                <span>更多新闻</span>
                <img :src="moreNewsIcon" alt="arrow" class="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>

        <!-- 快速链接 -->
        <div
            class="comm-links flex flex-col rounded-lg border border-white/10 bg-white/5"
            :class="cardAnim('center-down')"
            style="width: min(65.28%, 1000px); margin-top: clamp(14px, 2vh, 26px);"
        >
          <div class="flex items-center gap-2.5" style="padding: clamp(12px, 0.83vw, 16px);">
            <span class="w-1 rounded-full bg-brand-yellow" style="height: clamp(16px, 1.11vh, 20px);"></span>
            <span
                class="font-outfit font-bold text-white whitespace-nowrap"
                style="font-size: clamp(0.875rem, 1.25vw, 1.125rem); letter-spacing: 0.28em;"
            >
              快速链接
            </span>
          </div>
          <div class="comm-links-row flex" style="gap: 2%; padding: 0 clamp(12px, 0.83vw, 16px) clamp(12px, 0.83vw, 16px);">
            <a
                v-for="(link, li) in quickLinks"
                :key="link.label"
                :href="link.link"
                class="flex flex-col items-center rounded-xl border border-white/15 bg-white/7 transition hover:bg-white/12 hover:-translate-y-0.5"
                :class="iconAnim()"
                style="flex: 1; padding: clamp(6px, 0.42vw, 8px);"
                :style="{ '--i': li }"
            >
              <div class="flex items-center justify-center rounded-full bg-brand-red/15" style="width: clamp(32px, 2.5vw, 48px); height: clamp(32px, 2.5vw, 48px);">
                <img :src="link.iconSrc" :alt="link.label" class="h-6 w-6" />
              </div>
              <span
                  class="font-outfit font-medium text-center text-white whitespace-nowrap"
                  style="font-size: clamp(0.625rem, 0.83vw, 0.875rem); letter-spacing: 0.05em; margin-top: clamp(4px, 0.28vw, 4px);"
              >
                {{ link.label }}
              </span>
            </a>
          </div>
        </div>

      </div>
    </div>
    <!-- /内容容器 -->

    <!-- 滚动提示（带弹跳动效，与第一页一致） -->
    <div class="comm-hint absolute z-20 cursor-pointer animate-bounce-soft" style="left: 50%; bottom: 3vh; transform: translateX(-50%);" @click="emit('next')">
      <ScrollIndicator :icon-src="scrollIcon" />
    </div>
  </section>

</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import ScrollIndicator from '../components/ScrollIndicator.vue'

const props = defineProps<{
  currentIndex: number
}>()

const emit = defineEmits<{
  next: []
  prev: []
  navigate: [index: number]
}>()

// 动效状态机（与第一页 HeroSection 的 initial/enter/leave 同构）：
//   first  — 首次进入第二页：播放现有入场动画（保持现状）
//   enter  — 非首次进入：从左右侧滑入（逆向播放出场动画）
//   leave  — 离开第二页：向左右侧滑出
//   idle   — 不在第二页：隐藏
const phase = ref<'first' | 'enter' | 'leave' | 'idle'>('idle')
let hasEnteredOnce = false
watch(
    () => props.currentIndex,
    (now, prev) => {
      if (now === 1) {
        if (!hasEnteredOnce) {
          hasEnteredOnce = true
          phase.value = 'first'
        } else {
          phase.value = 'enter'
        }
      } else if (prev === 1) {
        phase.value = 'leave'
      } else {
        phase.value = 'idle'
      }
    },
    { immediate: true }
)

// 四张卡片的动画绑定：side 决定左右方向
// center-up = 社区简介（左），center-down = 快速链接（右）
function cardAnim(side: 'left' | 'right' | 'center-up' | 'center-down'): string {
  if (phase.value === 'first') {
    // 首次进入：保持现有动画（中间卡 rise，左右卡从两侧滑入）
    if (side === 'left') return 'animate-slide-in-left'
    if (side === 'right') return 'animate-slide-in-right'
    return 'animate-rise-in'
  }
  if (phase.value === 'enter') {
    // 非首次进入：从对应侧滑入（逆向出场动画）
    // 社区简介（左）← 向左滑入，快速链接（右）→ 从右滑入
    if (side === 'left' || side === 'center-up') return 'animate-slide-in-left'
    return 'animate-slide-in-right'
  }
  if (phase.value === 'leave') {
    // 离开：向对应侧滑出
    // IP 卡（左）向左滑出；社区简介（左中）向左滑出但慢半拍
    // 新闻卡（右）向右滑出；快速链接（右中）向右滑出但慢半拍
    if (side === 'left') return 'animate-slide-out-left'
    if (side === 'center-up') return 'animate-slide-out-left-delay'
    if (side === 'right') return 'animate-slide-out-right'
    if (side === 'center-down') return 'animate-slide-out-right-delay'
  }
  return 'opacity-0'
}

// 快速链接 5 个图标：首次进入逐个弹入，非首次进入淡入，离开淡出
function iconAnim(): string {
  if (phase.value === 'first') return 'animate-icon-pop'
  if (phase.value === 'enter') return 'animate-fade-in'
  if (phase.value === 'leave') return 'animate-fade-out'
  return 'opacity-0'
}

const bgImage = 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80948901549/bc41/a27c/548a/a270c6f8c9c9ec6e453493d2b0ec0282.png'
const arrowIcon = 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80902105400/fca1/b1d0/17ea/7a2a9fe4a29dd219b81ff4f35a051014.png'
const javaIcon = 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80902108014/1c2e/4138/10f5/7f16b8ec11eba55f03f5affbdc837e35.png'
const backupIcon = 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80902108070/238a/162b/67ba/e8f62dd99db8b43f15eb4bdcc87fe7a8.png'
const bedrockIcon = 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80902109886/65a9/aec7/ee21/b70fbdc84ee163a0158309ca6cfcde7f.png'
const readMoreIcon = 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80902110034/3cfe/7c14/ac83/a92c56fd515178d0105ea4081f7961eb.png'
const scrollIcon = 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80902103878/960d/f0c6/06b7/58cd0a7c4894408ebe3fcad8f8f33fd9.png'
const moreNewsIcon = 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80902108358/1fd3/d22f/2d95/7b396873b52d1acd975a5fa6db450046.png'

const newsTabs = ['全部', '新闻', '公告', '活动']
const activeTab = ref('全部')

// 8 条新闻（含日期，用于排序）
const newsItems = ref([
  { badge: '活动', badgeColor: '#8b5cf6', date: '26.8.1', title: '夏日活动进行中！' },
  { badge: '新闻', badgeColor: '#3b82f6', date: '26.7.22', title: '官网完成改版' },
  { badge: '公告', badgeColor: '#ef4444', date: '26.7.10', title: '反压测系统升级' },
  { badge: '新闻', badgeColor: '#3b82f6', date: '26.6.15', title: '官网完工！' },
  { badge: '新闻', badgeColor: '#3b82f6', date: '26.5.17', title: '服务器配置升级' },
  { badge: '公告', badgeColor: '#ef4444', date: '26.3.14', title: '主城修缮，开生日趴！' },
  { badge: '活动', badgeColor: '#8b5cf6', date: '26.1.20', title: '新年活动开启' },
  { badge: '公告', badgeColor: '#ef4444', date: '25.12.1', title: '冬季活动预告' },
  { badge: '新闻', badgeColor: '#3b82f6', date: '25.10.9', title: '生存三服正式开放' },
  { badge: '活动', badgeColor: '#8b5cf6', date: '25.8.20', title: '周年庆活动回顾' },
  { badge: '新闻', badgeColor: '#3b82f6', date: '25.6.1', title: '社区 Wiki 上线' },
  { badge: '公告', badgeColor: '#ef4444', date: '25.4.15', title: '防熊插件更新' },
  { badge: '活动', badgeColor: '#8b5cf6', date: '25.2.14', title: '情人节活动' },
  { badge: '新闻', badgeColor: '#3b82f6', date: '24.12.25', title: '圣诞主题更新' },
  { badge: '公告', badgeColor: '#ef4444', date: '24.10.1', title: '国庆活动' },
  { badge: '新闻', badgeColor: '#3b82f6', date: '24.8.8', title: '生存二服开放' },
])

// 解析 'YY.M.D' 为时间戳
function parseDate(s: string): number {
  const parts = s.split('.').map(Number)
  const y = parts[0] ?? 0
  const m = parts[1] ?? 1
  const d = parts[2] ?? 1
  return new Date(2000 + y, m - 1, d).getTime()
}

// 按时间排序（最新在上）
const sortedNews = computed(() =>
    [...newsItems.value].sort((a, b) => parseDate(b.date) - parseDate(a.date))
)

const PER_PAGE = 8
const currentPage = ref(1)

// 按 tab 筛选
const filteredNews = computed(() => {
  if (activeTab.value === '全部') return sortedNews.value
  return sortedNews.value.filter((n) => n.badge === activeTab.value)
})

// 分页（每页 8 条，容器显示 4 条，滚动看后 4 条）
const totalPages = computed(() => Math.max(1, Math.ceil(filteredNews.value.length / PER_PAGE)))
const pagedNews = computed(() => {
  const start = (currentPage.value - 1) * PER_PAGE
  return filteredNews.value.slice(start, start + PER_PAGE)
})

// 切 tab 时回到第一页
function switchTab(tab: string) {
  activeTab.value = tab
  currentPage.value = 1
}

const quickLinks = [
  { label: '加入QQ群', link: 'https://qm.qq.com/q/7heTMqbyik', iconSrc: 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80902103749/0f60/43ef/ea99/b3213bc694412ed3aaaf552b3d83bb93.png' },
  { label: 'B站账号', link: 'https://space.bilibili.com/3494364688943203', iconSrc: 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80902106147/08ef/8283/9df1/3701abda014b522596149a9b42b0c292.png' },
  { label: 'MC百科宣传页', link: 'https://play.mcmod.cn/sv20186194.html', iconSrc: 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80902106195/6956/d432/fedf/c95b6cc1d471b6aa8983489d93fb0c04.png' },
  { label: 'GitHub组织页', link: 'https://github.com/RedStarMC', iconSrc: 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80911273527/0239/84e2/f645/1eb61d4a16ec100f82e5617000a5d2b4.png' },
  { label: '加入管理组', link: 'https://wiki.redstarmc.top/admin/join', iconSrc: 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80902105700/ef9c/57bc/635b/c80e959cc093887798d0b33cc891c092.png' },
]

// 复制（带 fallback + 反馈，按钮固定宽度不挤压内容）
const copiedKey = ref('')
async function copyToClipboard(text: string, key: string) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
    } else {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    copiedKey.value = key
    setTimeout(() => {
      if (copiedKey.value === key) copiedKey.value = ''
    }, 1500)
  } catch (err) {
    console.error('复制失败', err)
  }
}
</script>

<style scoped>
/* ===== 入场动效 ===== */
/* 1. 上升 + 轻微缩放（社区简介 / 快速链接） */
@keyframes riseIn {
  from {
    opacity: 0;
    transform: translateY(48px) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
.animate-rise-in {
  animation: riseIn 0.8s cubic-bezier(0.22, 1, 0.36, 1) both;
}

/* 2. 左侧卡从左滑入（IP 卡） */
@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-56px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
.animate-slide-in-left {
  animation: slideInLeft 0.8s cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: 0.1s;
}

/* 3. 右侧卡从右滑入（新闻卡） */
@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(56px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
.animate-slide-in-right {
  animation: slideInRight 0.8s cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: 0.2s;
}
/* 3.5 出场动画：向左右滑出（非首次离开本页时） */
@keyframes slideOutLeft {
  from {
    opacity: 1;
    transform: translateX(0);
  }
  to {
    opacity: 0;
    transform: translateX(-140px);
  }
}
.animate-slide-out-left {
  animation: slideOutLeft 0.5s ease-in both;
}

@keyframes slideOutRight {
  from {
    opacity: 1;
    transform: translateX(0);
  }
  to {
    opacity: 0;
    transform: translateX(140px);
  }
}
.animate-slide-out-right {
  animation: slideOutRight 0.5s ease-in both;
}

/* 3.6 出场动画（慢半拍）：社区简介 / 快速链接 相对 IP/新闻卡延迟 0.12s */
@keyframes slideOutLeftDelay {
  from {
    opacity: 1;
    transform: translateX(0);
  }
  to {
    opacity: 0;
    transform: translateX(-140px);
  }
}
.animate-slide-out-left-delay {
  animation: slideOutLeftDelay 0.5s ease-in 0.12s both;
}

@keyframes slideOutRightDelay {
  from {
    opacity: 1;
    transform: translateX(0);
  }
  to {
    opacity: 0;
    transform: translateX(140px);
  }
}
.animate-slide-out-right-delay {
  animation: slideOutRightDelay 0.5s ease-in 0.12s both;
}

/* 4. 标题红色竖条展开 */
@keyframes barGrow {
  from {
    transform: scaleY(0);
  }
  to {
    transform: scaleY(1);
  }
}
.animate-bar-grow {
  transform-origin: center top;
  animation: barGrow 0.5s ease-out 0.15s both;
}

/* 5. 快速链接图标逐个弹入 */
@keyframes iconPop {
  from {
    opacity: 0;
    transform: scale(0.5);
  }
  60% {
    transform: scale(1.08);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
.animate-icon-pop {
  animation: iconPop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

/* 6. 淡入 / 淡出（快速链接非首次进出场） */
@keyframes fadeInSoft {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
.animate-fade-in {
  animation: fadeInSoft 0.6s ease-out both;
}

@keyframes fadeOutSoft {
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
}
.animate-fade-out {
  animation: fadeOutSoft 0.4s ease-in both;
}

/* 滚动提示弹跳（与第一页一致） */
@keyframes bounceSoft {
  0%,
  100% {
    transform: translateX(-50%) translateY(0);
  }
  50% {
    transform: translateX(-50%) translateY(-12px);
  }
}
.animate-bounce-soft {
  animation: bounceSoft 1.5s ease-in-out infinite;
}

/* 复制按钮样式（固定宽度，不挤压 IP） */
.copy-btn {
  width: clamp(56px, 4.5vw, 64px);
  height: clamp(28px, 2.4vh, 32px);
  font-size: clamp(0.625rem, 0.83vw, 0.75rem);
  border: 1px solid rgba(255, 255, 255, 0.25);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
}
.copy-btn:active {
  transform: scale(0.95);
}

/* ===== 移动端：全部单列，卡片接近满宽 ===== */
/* 新闻列表底部渐隐，提示还能继续滚 */
.comm-news-list {
  -webkit-mask-image: linear-gradient(180deg, #000 74%, rgba(0, 0, 0, 0) 100%);
  mask-image: linear-gradient(180deg, #000 74%, rgba(0, 0, 0, 0) 100%);
}

/* 桌面端：上下留白按屏高收一档，内容刚好落在 100vh 内，避免出现内部滚动 */
@media (min-width: 768px) {
  .comm-body {
    padding: clamp(72px, 7.6vh, 92px) 0 clamp(72px, 7.4vh, 88px);
  }
}

@media (max-width: 767px) {
  .comm-body {
    padding: 76px 0 84px !important;
    justify-content: flex-start !important;
  }

  /* 背景大星图在窄屏上收小、压暗，别抢卡片 */
  .comm-bg {
    left: -68% !important;
    top: -6% !important;
    width: 122% !important;
    height: auto !important;
    opacity: 0.55;
  }

  .comm-hint {
    bottom: 1.6vh !important;
  }

  .comm-about,
  .comm-cols,
  .comm-links {
    width: 90% !important;
  }

  /* 内容区不压住底部滚动提示 */
  .comm-scroll {
    bottom: 62px !important;
  }

  .comm-cols {
    flex-direction: column;
    gap: 12px !important;
  }

  .comm-ip,
  .comm-news {
    width: 100% !important;
  }

  .comm-about p {
    letter-spacing: 0.02em !important;
    width: 92% !important;
  }

  .comm-links-row {
    flex-wrap: wrap;
    justify-content: space-between;
    row-gap: 8px;
  }

  .comm-links-row > a {
    width: 48% !important;
  }

  .comm-scroll {
    -webkit-overflow-scrolling: touch;
  }
}
</style>
