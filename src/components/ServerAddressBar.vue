<template>
  <div
      class="addr-bar flex h-[89px] w-full items-center rounded-xl bg-brand-card shadow-[0_4px_10px_0_rgba(0,0,0,0.3)]"
      :style="{ zIndex: 20, padding: '0 clamp(16px, 2vw, 28px)' }"
  >
    <!-- 状态圆（左侧） -->
    <div class="addr-dot-wrap flex h-[60px] w-[60px] flex-shrink-0 items-center justify-center rounded-full">
      <div class="h-5 w-5 rounded-full bg-brand-online/70"></div>
    </div>

    <!-- 中间信息区：三块均匀分布，不再靠左 -->
    <div class="addr-info flex flex-1 items-center" style="justify-content: space-between; min-width: 0; margin-left: clamp(14px, 1.5vw, 22px);">
      <span class="addr-label font-outfit text-[18px] leading-6 tracking-[1px] text-[var(--color-text-gray)] shrink-0">
        {{ label }}
      </span>

      <!-- 移动端把「地址 + 复制」组成一行（桌面端 display:contents 不改变原有排版） -->
      <div class="addr-row">
      <!-- 地址文本可点击复制（深色，解决奶白底上白色字看不清） -->
      <span
          class="addr-value font-outfit cursor-pointer text-[16px] font-bold leading-9 tracking-[1px] text-brand-dark transition-all hover:underline"
          style="margin: 0 clamp(8px, 1vw, 16px); text-align: center;"
          @click="copyAddress"
      >
        {{ address }}
      </span>

      <!-- 复制按钮 -->
      <button
          class="addr-copy flex h-[35px] w-[35px] flex-shrink-0 items-center justify-center rounded-lg shadow-[0_4px_10px_0_rgba(0,0,0,0.3)] transition-colors duration-200"
          :class="copied ? 'bg-green-500/30' : 'bg-brand-red/20'"
          @click="copyAddress"
          :aria-label="copied ? '已复制' : '复制地址'"
      >
        <img v-if="!copied" :src="copyIconSrc" alt="复制" class="h-4 w-4" />
        <span v-else class="text-xl leading-none text-green-600">✓</span>
      </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = withDefaults(
    defineProps<{
      address?: string
      label?: string
      copyIconSrc?: string
    }>(),
    {
      address: 'mc.redstarmc.top',
      label: '服务器地址',
      copyIconSrc:
          'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80902099440/4ead/6abc/0db9/8b0f77c4f4aa0c2799291255e54f0a27.png',
    },
)

const emit = defineEmits<{ (e: 'copied', address: string): void }>()

const copied = ref(false)

async function copyAddress() {
  try {
    await navigator.clipboard.writeText(props.address)
    copied.value = true
    emit('copied', props.address)
    setTimeout(() => (copied.value = false), 1500)
  } catch (err) {
    console.error('复制失败', err)
  }
}
</script>

<style scoped>
/* 桌面端：让 .addr-row 不参与布局，保持原有 flex 排版不变 */
.addr-row {
  display: contents;
}

/* 移动端：标签一行、地址 + 复制按钮一行，避免卡片被挤出屏幕 */
@media (max-width: 767px) {
  .addr-bar {
    height: auto !important;
    padding: 10px 14px !important;
    gap: 10px;
  }

  .addr-dot-wrap {
    width: 34px !important;
    height: 34px !important;
  }

  .addr-dot-wrap > div {
    width: 16px;
    height: 16px;
  }

  .addr-info {
    flex-wrap: wrap;
    margin-left: 0 !important;
    row-gap: 2px;
  }

  .addr-row {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
  }

  .addr-label {
    width: 100%;
    font-size: 12px !important;
    line-height: 1.2 !important;
    letter-spacing: 0.08em !important;
  }

  .addr-value {
    margin: 0 !important;
    font-size: 16px !important;
    line-height: 1.4 !important;
    text-align: left !important;
    flex: 1;
    min-width: 0;
  }

  .addr-copy {
    width: 30px !important;
    height: 30px !important;
  }
}
</style>