<template>
  <article class="cn" :class="[`is-${status}`, { 'is-plain': plain }]">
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
  }>(),
  {
    port: '',
    role: '',
    status: 'online',
    icon: '',
    tag: '',
    plain: false,
  },
)
</script>

<style scoped>
.cn {
  --accent: #4ade80;
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 15px 16px 15px 19px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(9, 20, 38, 0.72);
  box-shadow:
    0 10px 30px -18px rgba(0, 0, 0, 0.9),
    inset 0 1px 0 rgba(255, 255, 255, 0.05);
  overflow: hidden;
  transition: border-color 0.25s ease, transform 0.25s ease, box-shadow 0.25s ease;
}

.cn:hover {
  transform: translateY(-2px);
  border-color: rgba(255, 255, 255, 0.22);
  box-shadow:
    0 16px 34px -18px rgba(0, 0, 0, 0.95),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

/* 左侧状态条 */
.cn::after {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: linear-gradient(180deg, var(--accent), transparent 130%);
}

.cn.is-online {
  --accent: #4ade80;
}
.cn.is-archived {
  --accent: #a78bfa;
}
.cn.is-offline {
  --accent: #8a8f98;
}

.cn-icon {
  width: 46px;
  height: 46px;
  flex-shrink: 0;
  border-radius: 8px;
  object-fit: cover;
  opacity: 0.92;
}

.cn-body {
  min-width: 0;
  flex: 1;
}

.cn-head {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.cn-name {
  font-family: var(--font-noto), sans-serif;
  font-weight: 700;
  font-size: clamp(0.98rem, 1.05vw, 1.08rem);
  line-height: 1.2;
  letter-spacing: 0.02em;
  color: #fff;
  white-space: nowrap;
}

.cn-tag {
  font-family: var(--font-jetbrains), monospace;
  font-size: 9px;
  letter-spacing: 0.14em;
  padding: 2px 5px;
  border-radius: 4px;
  color: rgba(255, 209, 102, 0.9);
  background: rgba(255, 209, 102, 0.1);
  border: 1px solid rgba(255, 209, 102, 0.22);
  white-space: nowrap;
}

.cn-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 3px;
  flex-shrink: 0;
  padding-left: 6px;
}

.cn-port {
  font-family: var(--font-jetbrains), monospace;
  font-size: 12px;
  letter-spacing: 0.04em;
  color: rgba(242, 232, 213, 0.78);
}

.cn-port-label {
  font-family: var(--font-jetbrains), monospace;
  font-size: 8px;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.28);
}

.cn-id {
  margin-top: 1px;
  font-family: var(--font-jetbrains), monospace;
  font-size: 9.5px;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: rgba(168, 213, 186, 0.7);
}

.cn-role {
  margin-top: 5px;
  font-family: var(--font-noto), sans-serif;
  font-size: clamp(0.66rem, 0.76vw, 0.74rem);
  line-height: 1.35;
  color: rgba(255, 255, 255, 0.56);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.cn-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.cn-dot.is-online {
  background: #4ade80;
  box-shadow: 0 0 8px rgba(74, 222, 128, 0.75);
}

.cn-dot.is-archived {
  background: #a78bfa;
  box-shadow: 0 0 8px rgba(167, 139, 250, 0.65);
}

.cn-dot.is-offline {
  background: #8a8f98;
}
</style>
