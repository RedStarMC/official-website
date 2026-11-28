<template>
  <nav class="nav-bar animate-nav-drop fixed top-0 left-0 z-50 w-full">
    <div class="nav-inner flex items-center justify-between">
      <!-- Logo -->
      <a href="#" class="flex items-center gap-3">
        <div
          class="nav-logo-box flex items-center justify-center rounded-2xl bg-brand-red shadow-sm"
          style="width: clamp(48px, 3.47vw, 56px); height: clamp(48px, 3.47vw, 56px);"
        >
          <img
            src="https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80902098673/4055/0d4c/e047/80908cf29da28a539c89ccc224d02549.png"
            alt="logo"
            class="nav-logo-img"
            style="width: clamp(28px, 2.08vw, 34px); height: clamp(28px, 2.08vw, 34px);"
          />
        </div>
        <div
          class="nav-brand flex items-center font-bebas tracking-[1px] text-brand-dark"
          style="font-size: clamp(26px, 2.22vw, 34px); line-height: 1;"
        >
          <span class="text-brand-red">RED</span>
          <span class="text-brand-yellow">STAR</span>
          <span class="text-brand-dark">MC</span>
        </div>
      </a>

      <div class="nav-actions flex items-center gap-8 lg:gap-10">
        <!-- 导航链接 -->
        <ul class="hidden md:flex items-center gap-8 lg:gap-9">
          <li v-for="(item, index) in navItems" :key="item.id">
            <a
              href="#"
              class="animate-nav-item group relative flex flex-col items-center font-outfit text-[15px] leading-5 transition-colors duration-300"
              :class="
                activeId === item.id
                  ? 'font-bold text-brand-red'
                  : 'font-semibold text-brand-dark/80 hover:text-brand-red'
              "
              :style="{ animationDelay: `${0.2 + index * 0.08}s` }"
              @click.prevent="handleNavClick(index)"
            >
              <span>{{ item.label }}</span>
              <span
                class="mt-[4px] h-[3px] w-5 rounded-full bg-brand-red transition-all duration-300"
                :class="
                  activeId === item.id
                    ? 'opacity-100 scale-x-100'
                    : 'opacity-0 scale-x-0 group-hover:opacity-60 group-hover:scale-x-75'
                "
              ></span>
            </a>
          </li>
        </ul>
<!---->
        <!-- 分隔线 -->
        <div class="hidden md:block h-5 w-px bg-brand-dark/15">
</div>



        <!-- 图标按钮 -->
        <div class="flex items-center gap-3">
          <button
            v-for="(icon, i) in iconButtons"
            :key="i"
            class="nav-icon animate-icon-pop flex h-10 w-10 items-center justify-center rounded-full bg-black/5 transition duration-300 hover:bg-black/10 hover:scale-105 active:scale-95"
            :style="{ animationDelay: `${0.5 + i * 0.08}s` }"
          >
            <img :src="icon.src" :alt="icon.alt" class="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
interface NavItem {
  label: string
  id: string
}

defineProps<{ activeId: string }>()

const navItems: NavItem[] = [
  { label: '首页', id: 'hero' },
  { label: '详情', id: 'community' },
  { label: '架构', id: 'architecture' },
  { label: '管理组', id: 'staff' },
]

const iconButtons = [
  {
    src: 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80902102140/69bf/7b4a/ccd1/f46f5de0c1689352b0d10c20a6ec8936.png',
    alt: 'music',
  },
  {
    src: 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/80902102959/1a85/6c4f/bd71/f4ac03281327948be4363e45690afba5.png',
    alt: 'menu',
  },
]

const emit = defineEmits<{
  navigate: [index: number]
}>()

function handleNavClick(index: number) {
  emit('navigate', index)
}
</script>


<style scoped>
/* 白色胶囊底上的图标原本是白色，压成深色才看得见 */
.nav-icon img {
  filter: brightness(0);
  opacity: 0.72;
  transition: opacity 0.25s ease;
}

.nav-icon:hover img {
  opacity: 1;
}

/* ===== 悬浮胶囊导航（替代原来的白色渐变） ===== */
.nav-bar {
  padding: 14px 3vw 0;
}

.nav-inner {
  height: 72px;
  max-width: 1220px;
  margin: 0 auto;
  padding: 0 clamp(16px, 2.2vw, 30px);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.94);
  border: 1px solid rgba(18, 18, 28, 0.06);
  box-shadow:
    0 10px 30px -12px rgba(12, 16, 28, 0.35),
    0 2px 6px rgba(12, 16, 28, 0.06),
    inset 0 1px 0 rgba(255, 255, 255, 0.7);
}
@keyframes navDropIn {
  from {
    opacity: 0;
    transform: translateY(-100%);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-nav-drop {
  animation: navDropIn 0.6s ease-out both;
}

@keyframes navItemFadeIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes iconPop {
  from {
    opacity: 0;
    transform: scale(0.5);
  }
  70% {
    transform: scale(1.1);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.animate-nav-item {
  animation: navItemFadeIn 0.5s ease-out both;
}

.animate-icon-pop {
  animation: iconPop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

/* ===== 移动端：导航压到 64px，避免按钮被裁切 ===== */
@media (max-width: 767px) {
  .nav-bar {
    padding: 10px 3.5vw 0;
  }

  .nav-inner {
    height: 56px !important;
    padding-left: 14px !important;
    padding-right: 14px !important;
    border-radius: 999px;
    max-width: none;
  }

  .nav-logo-box {
    width: 38px !important;
    height: 38px !important;
    border-radius: 10px !important;
  }

  .nav-logo-img {
    width: 22px !important;
    height: 22px !important;
  }

  .nav-brand {
    font-size: 20px !important;
    letter-spacing: 0.06em !important;
  }

  .nav-actions {
    gap: 8px !important;
  }

  .nav-icon {
    width: 34px !important;
    height: 34px !important;
  }

  .nav-icon img {
    width: 16px !important;
    height: 16px !important;
  }
}
</style>
