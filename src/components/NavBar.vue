<template>
  <nav class="nav-bar animate-nav-drop fixed top-0 left-0 z-50 w-full">
    <div class="nav-inner flex items-center justify-between">
      <!-- Logo -->
      <a href="#" class="flex items-center gap-3">
        <div
          class="nav-logo-box nav-logo-hard flex items-center justify-center rounded-md bg-brand-red"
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
          <span class="text-white">MC</span>
        </div>
      </a>

      <div class="nav-actions flex items-center gap-8 lg:gap-10">
        <!-- 导航链接 -->
        <ul class="nav-links hidden md:flex items-center">
          <li v-for="(item, index) in navItems" :key="item.id">
            <a
              href="#"
              class="animate-nav-item group relative flex flex-col items-center font-outfit text-[15px] leading-5 transition-colors duration-300"
              :class="
                activeId === item.id
                  ? 'is-active font-bold text-white'
                  : 'font-semibold text-white/70 hover:text-white'
              "
              :style="{ animationDelay: `${0.2 + index * 0.08}s` }"
              @click.prevent="handleNavClick(index)"
            >
              <span>{{ item.label }}</span>
            </a>
          </li>
        </ul>
<!---->
        <!-- 分隔线 -->
        <div class="hidden md:block h-6 w-px bg-white/15">
</div>



        <!-- 图标按钮 -->
        <div class="flex items-center gap-3">
          <button
            v-for="(icon, i) in iconButtons"
            :key="i"
            class="nav-icon animate-icon-pop flex h-10 w-10 items-center justify-center rounded-sm bg-white/10 transition duration-300 hover:bg-white/20 hover:scale-105 active:scale-95"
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
/* ===== 深色游戏风导航条（方块 / 硬边，不用胶囊） ===== */
.nav-bar {
  padding: 0;
  background: linear-gradient(180deg, #171a21 0%, #0f1217 100%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 8px 24px -14px rgba(0, 0, 0, 0.9);
}

/* 顶部像素高光条：红 / 黄 / 透明 交替 */
.nav-bar::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 3px;
  background: repeating-linear-gradient(90deg, #e63946 0 12px, #ffd166 12px 24px, transparent 24px 36px);
  opacity: 0.4;
  pointer-events: none;
}

.nav-inner {
  height: 72px;
  max-width: 1320px;
  margin: 0 auto;
  padding: 0 clamp(16px, 3vw, 44px);
}

/* logo 方块：硬阴影代替柔和投影 */
.nav-logo-hard {
  box-shadow: 3px 3px 0 0 #7d1a20;
}

.nav-links {
  gap: 6px;
}

.nav-links a {
  padding: 9px 15px;
  border-radius: 3px;
  transition: background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
}

.nav-links a:not(.is-active):hover {
  background: rgba(255, 255, 255, 0.08);
}

/* 选中项：实心红块 + 硬阴影 */
.nav-links a.is-active {
  background: #e63946;
  box-shadow: 3px 3px 0 0 #7d1a20;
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
    padding: 0;
  }

  .nav-inner {
    height: 60px !important;
    padding-left: 14px !important;
    padding-right: 14px !important;
    max-width: none;
  }

  .nav-logo-box {
    width: 36px !important;
    height: 36px !important;
    border-radius: 6px !important;
    box-shadow: 2px 2px 0 0 #7d1a20;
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
