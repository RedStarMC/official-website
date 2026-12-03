<template>
  <section
    id="architecture"
    class="arch-section relative flex h-screen w-full min-w-[320px] flex-col overflow-hidden"
    :style="{ background: 'linear-gradient(180deg, #1a1a2e 0%, #003972 77.86%, #003972 100%)' }"
  >
    <!-- 背景大图 -->
    <img :src="bgImage" alt="" class="arch-bg pointer-events-none absolute object-cover" />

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
      <div class="arch-tree">
        <!-- 01 认证入口 -->
        <div class="arch-stage">
          <ArchNode v-bind="entry" tag="入口" class="arch-node is-root" />
        </div>

        <div class="arch-link">
          <span class="arch-link-label">认证通过</span>
        </div>

        <!-- 02 中转主城 -->
        <div class="arch-stage">
          <ArchNode v-bind="hub" tag="中转" class="arch-node is-hub" />
        </div>

        <div class="arch-link">
          <span class="arch-link-label">选择分区</span>
        </div>

        <!-- 03 分区子服 -->
        <div class="arch-branch">
          <span class="arch-branch-title">分区子服</span>
          <div class="arch-branch-list">
            <ArchNode
              v-for="item in subServers"
              :key="item.id"
              v-bind="item"
              class="arch-node is-child"
            />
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
import ArchNode from '../components/ArchNode.vue'
import ScrollIndicator from '../components/ScrollIndicator.vue'

defineProps<{ currentIndex: number }>()

const emit = defineEmits<{
  next: []
  prev: []
  navigate: [index: number]
}>()

const CDN = 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-'

const bgImage = `${CDN}/80949253850/75a0/8bd9/1d4a/87af4a345b5db191e820f6dfaaabdd13.png`
const headerIcon = `${CDN}/80902109267/9dc7/03a5/f124/95f6a783a53e9ace06c7a22ed9395bed.png`
const scrollIcon = `${CDN}/80902103878/960d/f0c6/06b7/58cd0a7c4894408ebe3fcad8f8f33fd9.png`
const blockIcon = `${CDN}/80902111096/282e/b5c2/31f2/edd7c9b546b828f37f3d3b28a0243d7b.png`
const loginIcon = `${CDN}/80902109149/2c0f/f36a/2edf/20c282c0448f4a1db93aed4369f2cd67.png`

const entry = {
  name: '登录服',
  id: 'login',
  role: '账号验证 · 反压测入口',
  port: 1234,
  status: 'offline' as const,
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
</script>

<style scoped>
/* ===================== 色板 ===================== */
.arch-section {
  --flow-gap: clamp(28px, 3vw, 54px);
  --link: rgba(148, 197, 255, 0.4);
  --link-strong: rgba(168, 213, 186, 0.8);
  --child-h: 98px;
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

.arch-bg {
  left: -41.46%;
  top: -61.62%;
  width: 115.49%;
  height: 157.81%;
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
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--flow-gap);
  min-height: 0;
  padding-bottom: clamp(4px, 1vh, 12px);
}

.arch-stage {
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

.arch-node.is-root,
.arch-node.is-hub {
  width: clamp(248px, 20.5vw, 292px);
}

.arch-node.is-child {
  width: clamp(252px, 21vw, 300px);
  min-height: var(--child-h);
}

/* 连线 */
.arch-link {
  position: relative;
  flex-shrink: 0;
  width: var(--flow-gap);
  height: 3px;
  border-radius: 3px;
  background: linear-gradient(90deg, rgba(148, 197, 255, 0.08), var(--link-strong));
}

/* 箭头 */
.arch-link::after {
  content: '';
  position: absolute;
  right: -9px;
  top: 50%;
  transform: translateY(-50%);
  border-left: 8px solid var(--link-strong);
  border-top: 5px solid transparent;
  border-bottom: 5px solid transparent;
  opacity: 0.85;
}

.arch-link::before {
  content: '';
  position: absolute;
  right: 4px;
  top: 50%;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  transform: translateY(-50%);
  background: var(--link-strong);
  box-shadow: 0 0 12px rgba(168, 213, 186, 0.9);
  animation: archPulse 2.6s ease-in-out infinite;
}

.arch-link-label {
  position: absolute;
  left: 50%;
  bottom: 9px;
  transform: translateX(-50%);
  font-family: var(--font-inter), sans-serif;
  font-size: 10px;
  letter-spacing: 0.2em;
  color: rgba(255, 255, 255, 0.34);
  white-space: nowrap;
}

@keyframes archPulse {
  0%,
  100% {
    opacity: 0.35;
    transform: translateY(-50%) scale(0.85);
  }
  50% {
    opacity: 1;
    transform: translateY(-50%) scale(1.15);
  }
}

/* 分支：竖脊 + 每个子服一段横肢 */
.arch-branch {
  position: relative;
  flex-shrink: 0;
}

.arch-branch-list {
  position: relative;
  display: grid;
  gap: 14px;
  padding-left: 26px;
  /* 竖脊正好从第一个子服中心到最后一个子服中心 */
  margin-block: calc(var(--child-h) / 2);
}

.arch-branch-list::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  border-radius: 3px;
  background: linear-gradient(180deg, rgba(148, 197, 255, 0.1), var(--link), rgba(148, 197, 255, 0.1));
}

.arch-node.is-child::before {
  content: '';
  position: absolute;
  left: -26px;
  top: 50%;
  width: 26px;
  height: 3px;
  transform: translateY(-50%);
  background: var(--link);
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
  .arch-node.is-root,
  .arch-node.is-hub {
    width: 190px;
  }

  .arch-node.is-child {
    width: 208px;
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
    /* 给右侧固定的页面指示器留位，避免压住端口号 */
    padding-right: 22px;
    position: relative;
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

  .arch-stage,
  .arch-node.is-root,
  .arch-node.is-hub,
  .arch-node.is-child {
    width: 100%;
  }

  .arch-node.is-child {
    min-height: 78px;
  }

  /* 每个节点指向导轨的横肢 */
  .arch-stage {
    position: relative;
  }

  .arch-stage::before,
  .arch-node.is-child::before {
    content: '';
    position: absolute;
    left: -20px;
    top: 50%;
    width: 20px;
    height: 2px;
    transform: translateY(-50%);
    background: var(--link);
  }

  /* 竖排时不需要横向连线与竖脊 */
  .arch-link {
    display: none;
  }

  .arch-branch {
    width: 100%;
    margin-top: 14px;
  }

  .arch-branch-title {
    position: static;
    display: block;
    margin-bottom: 8px;
  }

  .arch-branch-title {
    left: 0;
  }

  .arch-branch-list {
    padding-left: 0;
    margin-block: 0;
    gap: 10px;
  }

  .arch-branch-list::before {
    display: none;
  }

  .arch-scroll {
    padding: 16px 0 20px;
  }
}
</style>
