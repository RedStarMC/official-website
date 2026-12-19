<template>
  <section
    id="architecture"
    class="arch-section relative flex h-screen w-full min-w-[320px] flex-col overflow-hidden"
    :style="{ background: 'linear-gradient(180deg, #1a1a2e 0%, #003972 77.86%, #003972 100%)' }"
  >
    <!-- 背景大图 -->

    <div ref="contentRef" class="arch-content relative z-10 flex h-full flex-col">
      <!-- 悬停时在右下角浮起的半透明大图标 -->
      <div class="arch-icon-ghost" :class="{ 'is-on': ghostOn }" aria-hidden="true">
        <img v-if="ghostSrc" :src="ghostSrc" alt="" />
      </div>

      <!-- 头部 -->
      <header class="arch-header" :class="{ 'is-faded': view === 'archive' || !!detail }">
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
        :class="{ 'is-dimmed': view === 'archive', 'is-muted': !!detail }"
        @mousemove="onMove"
        @mouseleave="onLeave"
      >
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


        <!-- 01 认证入口 + 游离的神秘服务器 -->
        <div class="arch-col is-entry">
          <div class="arch-cell" data-idx="0" :style="{ '--float-delay': '0s' }">
            <div
              class="arch-float"
              data-node="entry"
              @mouseenter="setGhost(entry.icon)"
              @mouseleave="setGhost('')"
            >
              <ArchNode
                v-bind="entry"
                tag="入口"
                :active="activeIndex === 0"
                class="arch-node is-root"
                @click="openDetail(entry, $event)"
              />
            </div>
          </div>

          <div
            class="arch-cell is-mystery"
            data-magnet="off"
            :style="{ '--float-delay': '-1.6s' }"
          >
            <div class="arch-float" data-node="mystery">
              <ArchNode v-bind="mystery" tag="未知" class="arch-node is-mystery-node" />
            </div>
          </div>
        </div>

        <!-- 02 中转主城 -->
        <div class="arch-col is-hub">
          <div
            class="arch-cell"
            :class="{ 'is-anchor': view === 'archive' }"
            data-idx="1"
            :style="{ '--float-delay': '-2.2s' }"
          >
            <div
              class="arch-float"
              data-node="hub"
              @mouseenter="setGhost(hub.icon)"
              @mouseleave="setGhost('')"
            >
              <ArchNode
                v-bind="hub"
                tag="中转"
                :active="activeIndex === 1"
                class="arch-node is-hub"
                @click="openDetail(hub, $event)"
              />
            </div>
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
              :data-idx="i + 2"
              :style="{ '--float-delay': `${-1.2 - i * 1.1}s` }"
            >
              <div
                class="arch-float"
                data-node="child"
                @mouseenter="setGhost(item.icon)"
                @mouseleave="setGhost('')"
              >
                <ArchNode
                  v-bind="item"
                  :active="activeIndex === i + 2"
                  class="arch-node is-child"
                  @click="openDetail(item, $event)"
                />
              </div>
            </div>
          </div>

          <button type="button" class="arch-archive-chip" @click="openArchive">
            <i class="chip-dot" />
            已归档 / 不可访问
            <b>{{ archivedServers.length }}</b>
            台
            <span class="chip-arrow">›</span>
          </button>
        </div>
      </div>

      <!-- 归档时从主城服引出的若隐若现的连线 -->
      <svg
        v-if="view === 'archive' && ghostWires.length"
        ref="ghostSvgRef"
        class="ghost-wires"
        :width="ghostSize.w"
        :height="ghostSize.h"
        :viewBox="`0 0 ${ghostSize.w} ${ghostSize.h}`"
        aria-hidden="true"
      >
        <path
          v-for="(w, i) in ghostWires"
          :key="`ghost-${i}`"
          class="ghost-wire"
          :d="w.d"
          :style="{ animationDelay: `${w.delay}s` }"
        />
      </svg>

      <!-- 已归档 / 不可访问：浮现出来，卡片全部游离 -->
      <div v-if="view === 'archive'" class="arch-archive">
        <header class="archive-head">
          <div class="archive-titles">
            <h3>已归档 / 不可访问</h3>
            <p>停止对外开放的服务器 · 仅作留存</p>
          </div>
        </header>

        <!-- 返回键和「查看」入口放在同一个位置 -->
        <button
          type="button"
          class="archive-back"
          :style="{ left: `${backPos.left}px`, top: `${backPos.top}px` }"
          @click="closeArchive"
        >
          <span>←</span>
          返回架构图
        </button>

        <div class="archive-field">
          <div
            v-for="(item, i) in archivedServers"
            :key="item.id"
            class="archive-slot"
            :style="slotStyle(i)"
          >
            <div
              class="archive-float"
              :style="floatStyle(i)"
              @mouseenter="setGhost(item.icon)"
              @mouseleave="setGhost('')"
            >
              <ArchNode
                v-bind="item"
                class="arch-node archive-node"
                @click="openDetail(item, $event)"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- 卡片详情：卡片飞到左上角，右侧拉出黑底面板 -->
      <div v-if="detail" class="arch-detail" @click.self="closeDetail">
        <div class="detail-card" :class="{ 'is-landed': detailLanded }" :style="detailCardStyle">
          <ArchNode v-bind="detail" class="arch-node detail-node" />
        </div>

        <aside class="detail-panel" :class="{ 'is-open': detailLanded }">
          <div class="dp-sheet">
          <header class="dp-head">
            <div class="dp-icon-box">
              <img v-if="detail.icon" :src="detail.icon" alt="" />
              <span v-else class="dp-icon-fallback">?</span>
            </div>
            <div class="dp-title">
              <h3>{{ detail.name }}</h3>
              <p class="dp-sub">
                <i class="dp-dot" :class="`is-${detail.status}`" />
                <span>{{ detail.id }}</span>
                <em>·</em>
                <span>{{ detail.status === 'online' ? '在线' : detail.status === 'archived' ? '已归档' : '不可访问' }}</span>
              </p>
            </div>
            <button type="button" class="dp-close" aria-label="关闭" @click="closeDetail">✕</button>
          </header>

          <div class="dp-cols">
            <div class="dp-main">
              <section class="dp-body">
                <h4>玩法介绍</h4>
                <p>{{ detailInfo.intro }}</p>
              </section>

              <ul class="dp-tags">
                <li v-for="t in detailInfo.tags" :key="t">{{ t }}</li>
              </ul>
            </div>

            <dl class="dp-meta">
              <div>
                <dt>版本</dt>
                <dd>{{ detailInfo.version }}</dd>
              </div>
              <div>
                <dt>端口</dt>
                <dd>{{ detail.port }}</dd>
              </div>
              <div>
                <dt>地址</dt>
                <dd class="dp-addr">mc.redstarmc.top:{{ detail.port }}</dd>
              </div>
            </dl>
          </div>

          <footer class="dp-foot">
            <span class="dp-key">ESC</span>
            <span class="dp-foot-desktop">返回架构图</span>
            <span class="dp-foot-mobile">点击上方空白处返回</span>
          </footer>
          </div>
        </aside>
      </div>

      <!-- 滚动提示 -->
      <div class="arch-scroll" @click="emit('next')">
        <ScrollIndicator :icon-src="scrollIcon" />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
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

import grassIcon from '../assets/icons/grass-block.png'
import slimefunIcon from '../assets/icons/slimefun-guide.png'
import redstoneIcon from '../assets/icons/redstone.png'
import axeIcon from '../assets/icons/wooden-axe.png'

/* 详情面板内容：版本 / 玩法介绍 / 标签（版本号是占位，等真实信息替换） */
interface DetailInfo {
  version: string
  intro: string
  tags: string[]
}

const DETAIL_INFO: Record<string, DetailInfo> = {
  login: {
    version: '1.8 – 1.21.11 全版本',
    intro:
      '进服第一站。客户端连上来先在这里完成账号验证与版本适配，通过后自动把你送进主城服，全程不用手动切服。反压测模块会拦掉异常握手，正常玩家几乎无感。',
    tags: ['全版本互通', '自动跳转', '反压测'],
  },
  hub: {
    version: '1.21.4',
    intro:
      '所有玩家的落地大厅，也是通往各子服的中转站。这里放着传送门、服内商店和活动入口；想去的子服直接走对应的门，或者用指令跳转。',
    tags: ['中转大厅', '传送门', '活动入口'],
  },
  'survival-2': {
    version: '1.21.4',
    intro:
      '带粘液科技（Slimefun）的生存线。除了原版生存，还能沿着科技树造机器、铺自动化产线，从手搓电路一路肝到核反应堆。',
    tags: ['粘液科技', '科技树', '自动化'],
  },
  'survival-3': {
    version: '1.21.4',
    intro:
      '纯原版生存线，不装大型玩法插件。适合想安安静静造家、种田、刷怪的玩家，地图长期不重置。',
    tags: ['原版生存', '长期存档', '建造'],
  },
  redstone: {
    version: '1.21.4',
    intro:
      '红石与生电（生存电路）专服。允许大规模农场与自动化装置，服务器已针对红石更新做过优化，不会因为大型装置把 TPS 拉垮。',
    tags: ['红石', '自动化农场', '性能优化'],
  },
  build: {
    version: '1.21.x',
    intro:
      '自由建筑服，创造模式起步。作品完成后可以提交收录，通过审核后会进入官方作品集，在社区页展示。',
    tags: ['创造模式', '作品收录', '审核入档'],
  },
  'survival-1': {
    version: '1.20.4',
    intro:
      '第一个生存赛季的存档，已停止对外开放。世界只读留存，老玩家的房子和地形都还在，作为纪念保留。',
    tags: ['第一赛季', '只读留存', '纪念'],
  },
  'survival-4': {
    version: '1.21.1',
    intro:
      '新赛季上线前的测试服，用来验证插件兼容与地形生成。赛季结束后归档，不再对外连接。',
    tags: ['测试赛季', '插件验证', '已归档'],
  },
  creative: {
    version: '1.21.4',
    intro:
      '早期的创造服，大量建筑在这里孵化，成熟后才会搬去正式的建筑服。现已归档。',
    tags: ['创造', '建筑孵化', '已归档'],
  },
  minigame: {
    version: '1.21.4',
    intro:
      '自制小游戏合集：躲猫猫、跑酷、战争之王等，活动期间限时开放。目前因故停摆，端口暂时无法连接。',
    tags: ['小游戏', '限时活动', '暂停开放'],
  },
  archive: {
    version: '1.20.1',
    intro:
      '更早的老世界，只做数据留存，不再启动服务端。留个记录，证明它们来过。',
    tags: ['老世界', '只读', '已归档'],
  },
}

const entry = {
  name: '登录服',
  id: 'login',
  role: '账号验证 · 反压测入口',
  port: 1234,
  status: 'online' as const,
  icon: loginIcon,
}

/** 游离在登录服下方的「神秘服务器」：不接任何连线 */
const mystery = {
  name: '神秘服务器',
  id: 'unknown',
  role: '信号断续 · 端口不可探明',
  port: '????',
  status: 'offline' as const,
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
  { name: '生存二服', id: 'survival-2', role: '原版生存 · 1.21.x', port: 25862, status: 'online' as const, icon: slimefunIcon },
  { name: '生存三服', id: 'survival-3', role: '原版生存 · 1.21.x', port: 25863, status: 'online' as const, icon: grassIcon },
  { name: '生电服', id: 'redstone', role: '红石生电 · 自动化存档', port: 25000, status: 'online' as const, icon: redstoneIcon },
  { name: '建筑服', id: 'build', role: '自由建筑 · 作品收录', port: 11111, status: 'online' as const, icon: axeIcon },
]

/** 已归档 / 不可访问：只在「查看入口」里出现，卡片全部游离 */
const archivedServers = [
  { name: '生存一服', id: 'survival-1', role: '原版生存 · 旧赛季', port: 25861, status: 'archived' as const, icon: blockIcon },
  { name: '生存四服', id: 'survival-4', role: '原版生存 · 测试赛季', port: 25864, status: 'archived' as const, icon: blockIcon },
  { name: '创造服', id: 'creative', role: '无限创造 · 建筑孵化', port: 25567, status: 'archived' as const, icon: blockIcon },
  { name: '小游戏服', id: 'minigame', role: '自制小游戏合集', port: 25568, status: 'offline' as const, icon: blockIcon },
  { name: '归档服', id: 'archive', role: '老世界留存 · 只读', port: 25569, status: 'archived' as const, icon: blockIcon },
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

const contentRef = ref<HTMLElement | null>(null)
const treeRef = ref<HTMLElement | null>(null)
const svgRef = ref<SVGSVGElement | null>(null)
const ghostSvgRef = ref<SVGSVGElement | null>(null)
const ghostSrc = ref('')
const ghostOn = ref(false)

/** 图标源常驻，只切显隐 —— 这样移出卡片时也有淡出动画 */
function setGhost(src?: string) {
  if (src) {
    ghostSrc.value = src
    ghostOn.value = true
  } else {
    ghostOn.value = false
  }
}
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
  if (!w || !h) return null

  if (!isDesktop.value) {
    return { w, h, wires: [], labels: [] }
  }

  // 只认「有连线的三种节点」：入口、主城、分区子服；
  // 神秘服务器与归档入口是游离的，不参与连线。
  const entryEl = tree.querySelector<HTMLElement>('.arch-float[data-node="entry"]')
  const hubEl = tree.querySelector<HTMLElement>('.arch-float[data-node="hub"]')
  const childEls = Array.from(
    tree.querySelectorAll<HTMLElement>('.arch-float[data-node="child"]'),
  )
  if (!entryEl || !hubEl || childEls.length < 2) {
    return { w, h, wires: [], labels: [] }
  }

  // 量「浮动层」的实时位置：它同时携带 CSS 漂浮动画与磁吸位移，
  // 这样连线端点才能跟着卡片走。
  const rel = (el: HTMLElement) => {
    const r = el.getBoundingClientRect()
    return {
      left: r.left - box.left,
      right: r.right - box.left,
      top: r.top - box.top,
      bottom: r.bottom - box.top,
      cy: r.top - box.top + r.height / 2,
    }
  }

  type Rect = ReturnType<typeof rel>
  const from = rel(entryEl)
  const via = rel(hubEl)
  const branches = childEls.map(rel)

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
/** tree = 架构图；archive = 已归档/不可访问（卡片全部游离） */
const view = ref<'tree' | 'archive'>('tree')

/* ============================ 卡片详情 ============================ */
interface ArchItem {
  name: string
  id: string
  role?: string
  port?: number | string
  status?: 'online' | 'archived' | 'offline'
  icon?: string
}

const detail = ref<ArchItem | null>(null)
const detailInfo = ref<DetailInfo>({ version: '—', intro: '', tags: [] })
const detailLanded = ref(false)
const detailFrom = ref({ left: 0, top: 0, width: 0, height: 0 })
const detailTarget = ref({ left: 0, top: 0 })

const detailCardStyle = computed(() => {
  const f = detailFrom.value
  const p = detailLanded.value ? detailTarget.value : { left: f.left, top: f.top }
  return {
    width: `${f.width}px`,
    height: `${f.height}px`,
    transform: `translate3d(${p.left}px, ${p.top}px, 0)`,
  }
})

function openDetail(item: ArchItem, ev: Event) {
  const el = ev.currentTarget as HTMLElement | null
  if (!el) return
  const r = el.getBoundingClientRect()
  detailFrom.value = { left: r.left, top: r.top, width: r.width, height: r.height }
  detailInfo.value =
    DETAIL_INFO[item.id] ?? { version: '—', intro: item.role ?? '', tags: [] }
  detailTarget.value = {
    left: Math.round(Math.max(20, window.innerWidth * 0.045)),
    top: Math.round(Math.max(84, window.innerHeight * 0.11)),
  }
  detail.value = item
  detailLanded.value = false
  document.body.classList.add('arch-detail-open')
  setGhost('')
  onLeave()
  // 先按原位渲染一帧，再切到目标位置触发 transition（用定时器而非 rAF，便于无头环境验证）
  nextTick(() => {
    setTimeout(() => {
      detailLanded.value = true
    }, 32)
  })
}

function closeDetail() {
  detail.value = null
  detailLanded.value = false
  document.body.classList.remove('arch-detail-open')
}

function onDetailKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && detail.value) closeDetail()
}

const SNAP_RADIUS = 96
const SNAP_STRENGTH = 0.16
const SNAP_MAX = 11

let pointer = { x: -9999, y: -9999 }
let moveRaf = 0

function cells(): HTMLElement[] {
  const tree = treeRef.value
  if (!tree) return []
  // 只有带 data-idx 的节点参与吸附；神秘服务器是纯装饰
  return Array.from(tree.querySelectorAll<HTMLElement>('.arch-cell[data-idx]'))
}

function applyMagnet() {
  moveRaf = 0
  const list = cells()
  let best = -1
  let bestDistance = Infinity

  list.forEach((el) => {
    const idx = Number(el.dataset.idx ?? -1)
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
        best = idx
      }
    } else if (el.style.transform) {
      el.style.transform = ''
    }
  })

  activeIndex.value = best
}

function onMove(event: MouseEvent) {
  if (view.value !== 'tree' || detail.value) return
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

/* ============================ 归档视图 ============================ */
interface GhostWire {
  d: string
  delay: number
}

const ghostWires = ref<GhostWire[]>([])
const ghostSize = ref({ w: 0, h: 0 })

/** 从主城服卡片边缘引一条细虚线到每张归档卡片 */
function buildGhostWires() {
  const content = contentRef.value
  const tree = treeRef.value
  if (!content || !tree) return null

  const box = content.getBoundingClientRect()
  const w = Math.round(box.width)
  const h = Math.round(box.height)
  if (!w || !h) return null

  const hubEl = tree.querySelector<HTMLElement>('.arch-float[data-node="hub"]')
  if (!hubEl) return null

  const hr = hubEl.getBoundingClientRect()
  const hcx = hr.left - box.left + hr.width / 2
  const hcy = hr.top - box.top + hr.height / 2
  const hw = hr.width / 2
  const hh = hr.height / 2

  const cards = Array.from(content.querySelectorAll<HTMLElement>('.archive-float'))
  const wires: GhostWire[] = cards.map((el, i) => {
    const r = el.getBoundingClientRect()
    const cx = r.left - box.left + r.width / 2
    const cy = r.top - box.top + r.height / 2

    let dx = cx - hcx
    let dy = cy - hcy
    const len = Math.hypot(dx, dy) || 1
    dx /= len
    dy /= len

    // 射线与矩形边界的交点：连线从卡片边缘出发，不压在卡片上
    const hit = (halfW: number, halfH: number) => {
      const tx = dx === 0 ? Number.POSITIVE_INFINITY : halfW / Math.abs(dx)
      const ty = dy === 0 ? Number.POSITIVE_INFINITY : halfH / Math.abs(dy)
      return Math.min(tx, ty)
    }

    const t1 = hit(hw, hh) + 5
    const sx = hcx + dx * t1
    const sy = hcy + dy * t1
    const t2 = hit(r.width / 2, r.height / 2) + 5
    const ex = cx - dx * t2
    const ey = cy - dy * t2

    const bow = (ex - sx) * 0.22
    return {
      delay: i * 0.6,
      d: `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${(sx + bow).toFixed(1)} ${sy.toFixed(1)}, ${(ex - bow).toFixed(1)} ${ey.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}`,
    }
  })

  return { w, h, wires }
}

function renderGhost(initial: boolean) {
  const data = buildGhostWires()
  if (!data) return
  if (initial) {
    ghostSize.value = { w: data.w, h: data.h }
    ghostWires.value = data.wires
    return
  }
  const svg = ghostSvgRef.value
  if (!svg) return
  svg.querySelectorAll<SVGPathElement>('.ghost-wire').forEach((p, i) => {
    const wire = data.wires[i]
    if (wire) p.setAttribute('d', wire.d)
  })
}

let ghostLoop = 0
function startGhostLoop() {
  if (ghostLoop) return
  const tick = () => {
    ghostLoop = requestAnimationFrame(tick)
    renderGhost(false)
  }
  ghostLoop = requestAnimationFrame(tick)
}
function stopGhostLoop() {
  if (ghostLoop) {
    cancelAnimationFrame(ghostLoop)
    ghostLoop = 0
  }
}

const backPos = ref({ left: 0, top: 0 })

/** 返回键钉在「查看入口」原来的位置上，进出不会跳 */
function positionBack() {
  const content = contentRef.value
  if (!content) return
  const chip = content.querySelector<HTMLElement>('.arch-archive-chip')
  if (!chip) return
  const c = content.getBoundingClientRect()
  const r = chip.getBoundingClientRect()
  backPos.value = { left: Math.round(r.left - c.left), top: Math.round(r.top - c.top) }
}

/**
 * 归档卡片均匀排布在主城服四周：按数量等分极角，
 * 以后再加服务器也是自动均分，不会有的近有的远。
 */
function slotStyle(i: number): Record<string, string> {
  const n = archivedServers.length || 1
  // 起始角让首张卡从「正上方偏半格」开始：底部正中也会有一张，
  // 同时避开右下角「查看入口 / 返回」所在的位置
  const theta = ((-90 + 180 / n + (360 / n) * i) * Math.PI) / 180
  const rx = 30
  const ry = 29
  return {
    left: `${(50 + rx * Math.cos(theta)).toFixed(2)}%`,
    top: `${(50 + ry * Math.sin(theta)).toFixed(2)}%`,
  }
}

const TILTS = [-3.5, 2.5, -2, 3.5, -4, 1.8, -2.6]

function floatStyle(i: number): Record<string, string> {
  return {
    '--rot': `${TILTS[i % TILTS.length] ?? 0}deg`,
    '--dur': `${7.4 + (i % 3) * 1.4}s`,
    '--delay': `${-i * 1.9}s`,
    '--in-delay': `${i * 90}ms`,
  }
}

function openArchive() {
  view.value = 'archive'
  onLeave()
  setGhost('')
  stopWireLoop()
  stopGhostLoop()
  nextTick(() => {
    positionBack()
    renderGhost(true)
    setTimeout(() => {
      positionBack()
      renderGhost(true)
      startGhostLoop()
    }, 70)
  })
}

function closeArchive() {
  view.value = 'tree'
  setGhost('')
  stopGhostLoop()
  ghostWires.value = []
  nextTick(() => {
    scheduleMeasure()
    if (isDesktop.value) startWireLoop()
  })
}

function onGhostResize() {
  if (view.value !== 'archive') return
  positionBack()
  renderGhost(true)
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
  window.addEventListener('resize', onGhostResize)
  window.addEventListener('load', scheduleMeasure)
  window.addEventListener('keydown', onDetailKey)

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
  window.removeEventListener('resize', onGhostResize)
  window.removeEventListener('load', scheduleMeasure)
  window.removeEventListener('keydown', onDetailKey)
  document.body.classList.remove('arch-detail-open')
  if (measureRaf) cancelAnimationFrame(measureRaf)
  if (moveRaf) cancelAnimationFrame(moveRaf)
  stopWireLoop()
  stopGhostLoop()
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
  transition: opacity 0.4s ease-out;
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
    transform: translate3d(6px, -11px, 0);
  }
  50% {
    transform: translate3d(-8px, -4px, 0);
  }
  75% {
    transform: translate3d(4px, 8px, 0);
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
.arch-col {
  display: flex;
  flex-direction: column;
  gap: 26px;
  flex-shrink: 0;
}

.arch-col > .arch-cell {
  width: 100%;
}

.arch-col.is-entry {
  position: relative;
  translate: 0 -16px;
}

/* 神秘服务器：绝对挂在登录服下方，不撑高这一列，
   因此登录服仍然与主城服并排（垂直居中对齐不变） */
.arch-col.is-entry > .arch-cell.is-mystery {
  position: absolute;
  left: 0;
  top: calc(100% + 58px);
  width: 100%;
}
.arch-col.is-hub {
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

/* ===================== 神秘服务器（游离） ===================== */
.arch-node.is-mystery-node {
  border-style: dashed;
  border-color: rgba(232, 238, 252, 0.26);
  background: rgba(10, 19, 34, 0.66);
  box-shadow: 6px 6px 0 0 rgba(0, 0, 0, 0.38);
  opacity: 0.9;
}

.arch-node.is-mystery-node :deep(.cn-name) {
  color: rgba(232, 238, 252, 0.8);
}

.arch-node.is-mystery-node :deep(.cn-port) {
  letter-spacing: 0.12em;
  color: rgba(232, 238, 252, 0.5);
}

/* ===================== 悬停：右下角半透明大图标 ===================== */
.arch-icon-ghost {
  position: absolute;
  right: -9%;
  bottom: -14%;
  z-index: 0;
  width: clamp(360px, 44vw, 700px);
  aspect-ratio: 1;
  pointer-events: none;
  opacity: 0;
  transform: translate3d(48px, 56px, 0) scale(0.9);
  transition:
    opacity 0.5s ease-out,
    transform 0.75s cubic-bezier(0.22, 1, 0.36, 1);
}

.arch-icon-ghost.is-on {
  opacity: 1;
  transform: none;
}

.arch-icon-ghost img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  opacity: 0.23;
  filter: saturate(0.85) blur(0.6px);
}

/* ===================== 归档时压暗原架构 ===================== */
.arch-tree.is-dimmed {
  pointer-events: none;
}

.arch-tree.is-dimmed .arch-cell:not(.is-anchor) {
  opacity: 0.2;
  filter: grayscale(0.75) brightness(0.7) blur(1.4px);
}

.arch-header.is-faded {
  opacity: 0;
  pointer-events: none;
}

.arch-tree.is-dimmed .arch-wires {
  opacity: 0.2;
}

/* 已经在这个视图里了，入口和分区标题一起退场 */
.arch-tree.is-dimmed .arch-archive-chip,
.arch-tree.is-dimmed .arch-branch-title {
  opacity: 0;
  pointer-events: none;
}

.arch-tree.is-dimmed .arch-cell.is-anchor {
  z-index: 3;
  opacity: 0.2;
  filter: none;
}

.arch-tree .arch-cell,
.arch-tree .arch-wires {
  transition:
    opacity 0.45s ease-out,
    filter 0.45s ease-out;
}

/* ===================== 归档入口 ===================== */
.arch-archive-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  align-self: flex-start;
  margin-top: 20px;
  padding: 8px 13px;
  border: 2px dashed rgba(167, 139, 250, 0.45);
  background: rgba(10, 19, 34, 0.6);
  color: rgba(232, 238, 252, 0.72);
  font-family: var(--font-inter), sans-serif;
  font-size: 12px;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition:
    color 0.18s ease-out,
    border-color 0.18s ease-out,
    background 0.18s ease-out;
}

.arch-archive-chip:hover {
  color: #fff;
  border-color: rgba(167, 139, 250, 0.95);
  background: rgba(167, 139, 250, 0.16);
}

.arch-archive-chip b {
  color: #ffd166;
  font-weight: 700;
}

.chip-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #a78bfa;
  box-shadow: 0 0 8px rgba(167, 139, 250, 0.6);
}

.chip-arrow {
  margin-left: 2px;
  font-size: 14px;
  line-height: 1;
}

.ghost-wires {
  position: absolute;
  inset: 0;
  z-index: 2;
  overflow: visible;
  pointer-events: none;
}

.ghost-wire {
  fill: none;
  stroke: rgba(167, 139, 250, 0.62);
  stroke-width: 1.8;
  stroke-dasharray: 6 10;
  animation: ghostFade 4.2s ease-in-out infinite;
}

@keyframes ghostFade {
  0%,
  100% {
    opacity: 0.05;
    stroke-dashoffset: 0;
  }
  50% {
    opacity: 0.62;
    stroke-dashoffset: -34;
  }
}

/* ===================== 归档视图（浮现在原架构之上） ===================== */
.arch-archive {
  position: absolute;
  inset: 0;
  z-index: 4;
  display: flex;
  flex-direction: column;
  padding: clamp(104px, 12vh, 126px) clamp(20px, 4.5vw, 64px) 0;
  pointer-events: none;
}

.arch-archive .archive-head,
.arch-archive .archive-field {
  pointer-events: auto;
}

.archive-head {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-shrink: 0;
  padding-top: 4px;
}

.archive-back {
  position: absolute;
  z-index: 5;
  /* 覆盖层整体 pointer-events:none（让底下的架构图可交互），按钮要单独捞回来 */
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border: 2px solid rgba(232, 238, 252, 0.28);
  background: #0a1322;
  color: rgba(232, 238, 252, 0.9);
  font-family: var(--font-inter), sans-serif;
  font-size: 12px;
  letter-spacing: 0.06em;
  cursor: pointer;
  transition:
    border-color 0.18s ease-out,
    color 0.18s ease-out;
}

.archive-back:hover {
  border-color: #8ef0c0;
  color: #8ef0c0;
}

.archive-titles h3 {
  font-family: var(--font-space), sans-serif;
  font-weight: 700;
  font-size: clamp(1.05rem, 1.6vw, 1.35rem);
  letter-spacing: -0.01em;
  color: var(--color-brand-gold);
}

.archive-titles p {
  margin-top: 2px;
  font-family: var(--font-jetbrains), monospace;
  font-size: 10px;
  letter-spacing: 0.18em;
  color: rgba(180, 150, 255, 0.7);
}

.archive-field {
  position: relative;
  flex: 1;
  min-height: 0;
  margin-top: 12px;
}

.archive-slot {
  position: absolute;
  transform: translate(-50%, -50%);
}

.archive-float {
  position: relative;
  width: clamp(252px, 21vw, 300px);
  /* 浮现：opacity / translate / scale / blur 各自独立，不与漂浮的 transform 打架 */
  opacity: 0;
  translate: 0 16px;
  scale: 0.96;
  filter: blur(6px);
  animation:
    emergeIn 0.62s cubic-bezier(0.22, 1, 0.36, 1) var(--in-delay, 0s) forwards,
    floatFree var(--dur, 8s) ease-in-out var(--delay, 0s) infinite;
  will-change: transform, opacity;
}

@keyframes emergeIn {
  to {
    opacity: 0.98;
    translate: 0 0;
    scale: 1;
    filter: blur(0);
  }
}

@keyframes floatFree {
  0%,
  100% {
    transform: translate3d(0, 0, 0) rotate(var(--rot, 0deg));
  }
  25% {
    transform: translate3d(10px, -14px, 0) rotate(calc(var(--rot, 0deg) + 1.2deg));
  }
  50% {
    transform: translate3d(-12px, -6px, 0) rotate(calc(var(--rot, 0deg) - 1.2deg));
  }
  75% {
    transform: translate3d(6px, 10px, 0) rotate(calc(var(--rot, 0deg) + 0.6deg));
  }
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
  .arch-col,
  .arch-tree > .arch-cell:nth-child(1),
  .arch-tree > .arch-cell:nth-child(2),
  .arch-branch-list > .arch-cell:nth-child(n) {
    translate: none;
  }

  .arch-col {
    width: 100%;
    gap: 10px;
  }

  .arch-archive-chip {
    margin-top: 12px;
  }

  .arch-archive {
    overflow-y: auto;
  }

  .archive-head {
    gap: 10px;
    padding-top: 2px;
  }

  .archive-field {
    display: flex;
    flex-direction: column;
    gap: 14px;
    margin-top: 14px;
    padding-bottom: 14px;
    /* 右侧给固定页指示器让位 */
    padding-right: 12px;
  }

  .archive-slot {
    position: static;
    width: 100%;
    transform: none;
  }

  .archive-float {
    position: static;
    width: 100%;
    /* 竖排时不倾斜、不漂浮，否则会互相压住 */
    --rot: 0deg !important;
    animation: emergeIn 0.62s cubic-bezier(0.22, 1, 0.36, 1) var(--in-delay, 0s) forwards;
  }

  .archive-back {
    position: static;
    margin-bottom: 12px;
  }

  /* 手机端神秘服务器回到文档流，竖排时间线才连续 */
  .arch-col.is-entry > .arch-cell.is-mystery {
    position: static;
    margin-top: 10px;
  }

  .arch-icon-ghost {
    right: -8%;
    bottom: 2%;
    width: 62vw;
  }

  .arch-archive {
    /* 右侧留够，别和固定的页指示器叠上 */
    padding: 66px 22px 0 16px;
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
/* ===================== 卡片详情 ===================== */
.arch-detail {
  position: fixed;
  inset: 0;
  z-index: 80;
  background: transparent;
  animation: detailScrim 0.26s ease-out both;
}

@keyframes detailScrim {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* 被点中的卡片：从原位飞到左上角 */
.detail-card {
  position: fixed;
  left: 0;
  top: 0;
  z-index: 4;
  will-change: transform;
  transition: transform 0.58s cubic-bezier(0.22, 1, 0.36, 1);
}

.detail-node {
  width: 100% !important;
  height: 100% !important;
}

.detail-node :deep(.cn) {
  height: 100%;
  border-color: rgba(232, 238, 252, 0.5);
  box-shadow: 14px 14px 0 0 rgba(0, 0, 0, 0.85);
  background: #0b1524;
}

.detail-node :deep(.cn-hint) {
  display: none;
}

/* 满屏黑底详情面板 */
.detail-panel {
  position: fixed;
  inset: 0;
  z-index: 3;
  background: transparent;
  pointer-events: none;
  overflow-y: auto;
  /* 羽化：中心纯黑，向四周渐隐到透明，没有一条硬边 */
  --panel-ink: rgba(5, 7, 12, 0.74);
  transform: translateY(18px);
  opacity: 0;
  transition:
    transform 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.1s,
    opacity 0.4s ease-out 0.1s;
}

.detail-panel.is-open {
  transform: none;
  opacity: 1;
}

/* 半透明黑底只铺在右半边，左缘斜切并羽化到全透明 */
.detail-panel::before {
  content: '';
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  z-index: 0;
  background: linear-gradient(
    101deg,
    rgba(5, 7, 12, 0) 21%,
    rgba(5, 7, 12, 0.34) 28%,
    rgba(5, 7, 12, 0.68) 35%,
    var(--panel-ink) 43%,
    var(--panel-ink) 100%
  );
  pointer-events: none;
}

.dp-sheet {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: clamp(18px, 2.2vh, 28px);
  min-height: 100%;
  padding: clamp(92px, 11vh, 132px) max(24px, 4vw) clamp(26px, 4vh, 44px) 46%;
  pointer-events: none;
}

.dp-sheet > * {
  pointer-events: auto;
}

.dp-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: clamp(12px, 1.2vw, 18px);
  position: relative;
  padding-bottom: clamp(14px, 1.6vw, 22px);
  border-bottom: 0;
}

.dp-head::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1px;
  background: linear-gradient(90deg, rgba(232, 238, 252, 0.2), rgba(232, 238, 252, 0));
}

.dp-icon-box {
  display: grid;
  place-items: center;
  width: clamp(64px, 6vw, 84px);
  height: clamp(64px, 6vw, 84px);
  flex-shrink: 0;
  border: 2px solid rgba(232, 238, 252, 0.22);
  background: #0a1322;
}

.dp-icon-box img {
  width: 78%;
  height: 78%;
  object-fit: contain;
  image-rendering: pixelated;
}

.dp-icon-fallback {
  font-family: var(--font-jetbrains), monospace;
  font-size: 26px;
  color: rgba(232, 238, 252, 0.4);
}

.dp-title {
  min-width: 0;
  flex: 1;
}

.dp-title h3 {
  font-family: var(--font-noto), sans-serif;
  font-weight: 900;
  font-size: clamp(26px, 2.9vw, 44px);
  line-height: 1.1;
  color: #fff;
}

.dp-sub {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-top: 7px;
  font-family: var(--font-jetbrains), monospace;
  font-size: 11px;
  letter-spacing: 0.08em;
  color: rgba(232, 238, 252, 0.55);
}

.dp-sub em {
  font-style: normal;
  opacity: 0.4;
}

.dp-dot {
  width: 8px;
  height: 8px;
  background: #3ddc84;
}

.dp-dot.is-archived {
  background: #a78bfa;
}

.dp-dot.is-offline {
  background: #7c8494;
}

.dp-close {
  align-self: flex-start;
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border: 2px solid rgba(232, 238, 252, 0.28);
  background: transparent;
  color: rgba(232, 238, 252, 0.8);
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  transition:
    border-color 0.18s ease-out,
    color 0.18s ease-out,
    background 0.18s ease-out;
}

.dp-close:hover {
  border-color: #ff6b6b;
  color: #ff6b6b;
  background: rgba(255, 107, 107, 0.08);
}

.dp-cols {
  display: flex;
  flex-direction: column;
  gap: clamp(18px, 2.4vh, 28px);
  margin-block: auto;
}

.dp-main {
  min-width: 0;
}

.dp-meta {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1px;
  background: rgba(232, 238, 252, 0.14);
  border: 1px solid rgba(232, 238, 252, 0.14);
}

.dp-meta > div {
  padding: 14px 18px 16px;
  background: #080b12;
}

.dp-meta dt {
  font-family: var(--font-jetbrains), monospace;
  font-size: 9px;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: rgba(232, 238, 252, 0.42);
}

.dp-meta dd {
  margin-top: 6px;
  font-family: var(--font-jetbrains), monospace;
  font-size: 14px;
  font-weight: 700;
  color: #e8eefc;
}

.dp-addr {
  font-size: 13px !important;
  color: #8ef0c0 !important;
}

.dp-body h4 {
  font-family: var(--font-jetbrains), monospace;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: #ffd166;
}

.dp-body p {
  margin-top: 14px;
  max-width: 74ch;
  font-family: var(--font-noto), sans-serif;
  font-size: clamp(15px, 1.15vw, 17.5px);
  line-height: 2;
  color: rgba(232, 238, 252, 0.8);
}

.dp-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: clamp(16px, 2vh, 24px);
  list-style: none;
}

.dp-tags li {
  padding: 4px 10px 3px;
  border: 1px solid rgba(142, 240, 192, 0.35);
  background: rgba(142, 240, 192, 0.08);
  font-family: var(--font-jetbrains), monospace;
  font-size: 10px;
  letter-spacing: 0.08em;
  color: #8ef0c0;
}

.dp-foot {
  position: fixed;
  left: max(20px, 4.5vw);
  bottom: clamp(20px, 3.2vh, 34px);
  z-index: 5;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 0;
  border-top: 0;
  font-family: var(--font-jetbrains), monospace;
  font-size: 10px;
  letter-spacing: 0.14em;
  color: rgba(232, 238, 252, 0.35);
}

.dp-foot-mobile {
  display: none;
}

.dp-key {
  padding: 2px 6px 1px;
  border: 1px solid rgba(232, 238, 252, 0.24);
  color: rgba(232, 238, 252, 0.6);
}

/* 详情态：其它卡片压暗、连线退后 */
.arch-tree.is-muted .arch-cell {
  opacity: 0.2;
  filter: grayscale(0.75) brightness(0.7) blur(1.4px);
}

.arch-tree.is-muted .arch-wires {
  opacity: 0.1;
}

@media (max-width: 767px) {
  .detail-card {
    display: none;
  }

  .dp-key,
  .dp-foot-desktop {
    display: none;
  }

  .dp-foot-mobile {
    display: inline;
  }

  .detail-panel::before {
    width: 100%;
    -webkit-mask-image: none;
    mask-image: none;
    background: rgba(5, 7, 12, 0.92);
  }

  .dp-sheet {
    gap: 16px;
    padding: 92px 20px 24px;
  }

  .dp-foot {
    position: static;
    margin-top: auto;
    padding-top: 14px;
    border-top: 1px solid rgba(232, 238, 252, 0.1);
  }

  .dp-cols {
    grid-template-columns: minmax(0, 1fr);
    gap: 22px;
  }

  .dp-meta > div:last-child {
    grid-column: 1 / -1;
  }

  .dp-title h3 {
    font-size: 24px;
  }
}
</style>
