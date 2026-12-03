<template>
  <article class="cn" :class="[`is-${status}`, { 'is-plain': plain, 'is-active': active }]">
    <img v-if="icon" class="cn-icon" :src="icon" alt="" loading="lazy" />
    <div class="cn-body">
      <div class="cn-head">
        <h3 class="cn-name">{{ name }}</h3>
        <span v-if="tag" class="cn-tag">{{ tag }}</span>
      </div>
      <p class="cn-id">{{ id }}</p>
      <p v-if="role" class="cn-role">{{ role }}</p>
    </div>
    <div class="cn-meta">
      <i class="cn-dot" :class="`is-${status}`" />
      <span class="cn-port">{{ port }}</span>
      <span class="cn-port-label">port</span>
    </div>

    <span class="cn-hint" :class="{ 'is-visible': active }">点击查看详情<b>›</b></span>
  </article>
</template>

<script setup lang="ts">
export type NodeStatus = 'online' | 'archived' | 'offline'

withDefaults(
  defineProps<{
    name: string
    id: string
    port?: number | string
    role?: string
    status?: NodeStatus
    icon?: string
    tag?: string
    plain?: boolean
    active?: boolean
  }>(),
  {
    port: '',
    role: '',
    status: 'online',
    icon: '',
    tag: '',
    plain: false,
    active: false,
  },
)
</script>

<style scoped>
/*
  深色粗野主义：直角、硬边、无模糊、无渐变的实心偏移阴影。
  点缀色只用站点已有的两种：在线绿 / 归档紫 / 离线灰，外加警示黄。
*/
.cn {
  --accent: #3ddc84;
  --ink: #e8eefc;
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  /* 底部永久留出提示栏的位置，避免 hover 时才出现导致跳动 */
  padding: 16px 18px 34px 24px;
  border-radius: 0;
  border: 2px solid rgba(232, 238, 252, 0.34);
  background: #0a1322;
  box-shadow: 6px 6px 0 0 rgba(0, 0, 0, 0.62);
  overflow: hidden;
  transition:
    transform 0.18s ease-out,
    border-color 0.18s ease-out,
    box-shadow 0.18s ease-out;
}

/* 左侧状态块：实心直角，不做渐变 */
.cn::after {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 7px;
  background: var(--accent);
}

.cn.is-online {
  --accent: #3ddc84;
}
.cn.is-archived {
  --accent: #a78bfa;
}
.cn.is-offline {
  --accent: #7c8494;
}

/* 吸附：边框换成点缀色，硬阴影顶出来 */
.cn.is-active {
  border-color: var(--accent);
  box-shadow: 10px 10px 0 0 rgba(0, 0, 0, 0.72);
}

.cn-icon {
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 0;
  object-fit: cover;
  opacity: 0.9;
  image-rendering: pixelated;
}

.cn-body {
  min-width: 0;
  flex: 1;
}

.cn-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.cn-name {
  font-family: var(--font-noto), sans-serif;
  font-weight: 800;
  font-size: clamp(1rem, 1.12vw, 1.14rem);
  line-height: 1.15;
  letter-spacing: 0.01em;
  color: #fff;
  white-space: nowrap;
}

/* 角标做成实心贴纸 */
.cn-tag {
  font-family: var(--font-jetbrains), monospace;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.16em;
  padding: 2px 5px 1px;
  border-radius: 0;
  color: #0a1322;
  background: #ffd166;
  border: 0;
  white-space: nowrap;
}

.cn-id {
  margin-top: 3px;
  font-family: var(--font-jetbrains), monospace;
  font-size: 9px;
  letter-spacing: 0.26em;
  text-transform: uppercase;
  color: rgba(232, 238, 252, 0.4);
}

.cn-role {
  margin-top: 7px;
  font-family: var(--font-noto), sans-serif;
  font-size: clamp(0.68rem, 0.78vw, 0.76rem);
  line-height: 1.4;
  color: rgba(232, 238, 252, 0.62);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: opacity 0.18s ease-out;
}

.cn-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  flex-shrink: 0;
  padding-left: 8px;
}

/* 方块状态点，不用圆形发光点 */
.cn-dot {
  width: 8px;
  height: 8px;
  border-radius: 0;
  flex-shrink: 0;
  background: var(--accent);
}

.cn-port {
  font-family: var(--font-jetbrains), monospace;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: var(--ink);
}

.cn-port-label {
  font-family: var(--font-jetbrains), monospace;
  font-size: 8px;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: rgba(232, 238, 252, 0.3);
}

/* 吸附后：底部整条硬边提示栏 */
.cn-hint {
  position: absolute;
  left: -2px;
  right: -2px;
  bottom: -2px;
  padding: 6px 0 5px;
  border-radius: 0;
  text-align: center;
  font-family: var(--font-jetbrains), monospace;
  font-size: 10.5px;
  letter-spacing: 0.14em;
  color: var(--accent);
  background: #050b14;
  border-top: 2px solid var(--accent);
  opacity: 0;
  transform: translateY(100%);
  transition:
    opacity 0.16s ease-out,
    transform 0.16s ease-out;
  pointer-events: none;
  white-space: nowrap;
}

.cn-hint b {
  margin-left: 4px;
  font-weight: 700;
}

.cn-hint.is-visible {
  opacity: 1;
  transform: translateY(0);
}

.cn.is-active .cn-role {
  opacity: 0.35;
}
@media (max-width: 767px) {
  /* 手机没有 hover，收掉提示栏与底部预留，卡片更紧凑 */
  .cn {
    padding: 11px 13px 11px 17px;
  }

  .cn-hint {
    display: none;
  }

  .cn-icon {
    width: 38px;
    height: 38px;
  }

  .cn-port {
    font-size: 13px;
  }

  .cn-role {
    font-size: 0.66rem;
  }
}
</style>
