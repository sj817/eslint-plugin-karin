<script setup lang="ts">
import { useData, useRoute } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { nextTick, onBeforeUnmount, onMounted, reactive, watch } from 'vue'

import KarinLogo from './KarinLogo.vue'

interface GlideState {
  height: number
  immediate: boolean
  left: number
  top: number
  visible: boolean
  width: number
}

const { Layout } = DefaultTheme
const { frontmatter } = useData()
const route = useRoute()
const year = new Date().getFullYear()

const activeGlide = reactive<GlideState>({
  height: 0,
  immediate: true,
  left: 0,
  top: 0,
  visible: false,
  width: 0,
})

const hoverGlide = reactive<GlideState>({
  height: 0,
  immediate: false,
  left: 0,
  top: 0,
  visible: false,
  width: 0,
})

let boundSidebar: HTMLElement | null = null
let boundNav: HTMLElement | null = null
let hoveredItem: HTMLElement | null = null
let syncTimer: number | null = null

const isDesktop = (): boolean =>
  typeof window !== 'undefined' && window.innerWidth >= 960

const applyRect = (state: GlideState, el: HTMLElement | null, immediate = false): void => {
  if (!el || !isDesktop()) {
    state.visible = false
    return
  }

  const rect = el.getBoundingClientRect()
  if (rect.width === 0 || rect.height === 0) {
    state.visible = false
    return
  }

  state.immediate = immediate
  state.left = rect.left
  state.top = rect.top
  state.width = rect.width
  state.height = rect.height
  state.visible = true
}

const updateActiveGlide = (immediate = false): void => {
  if (typeof document === 'undefined' || !isDesktop()) {
    activeGlide.visible = false
    return
  }

  const activeItem = document.querySelector<HTMLElement>(
    '.VPSidebar .VPSidebarItem.level-1.is-active > .item',
  )
  applyRect(activeGlide, activeItem, immediate)
}

const unbindListeners = (): void => {
  if (boundNav) {
    boundNav.removeEventListener('pointerover', onPointerOver)
    boundNav.removeEventListener('pointerleave', onPointerLeave)
    boundNav.removeEventListener('click', onNavClick)
    boundNav = null
  }
  if (boundSidebar) {
    boundSidebar.removeEventListener('scroll', onSidebarScroll)
    boundSidebar = null
  }
  hoveredItem = null
}

const onPointerOver = (event: PointerEvent): void => {
  if (!isDesktop()) return
  const target = event.target as HTMLElement | null
  const item = target?.closest<HTMLElement>('.VPSidebarItem.level-1 > .item')
  if (!item || !boundNav?.contains(item)) return

  if (item.parentElement?.classList.contains('is-active')) {
    hoveredItem = null
    hoverGlide.visible = false
    return
  }

  hoveredItem = item
  applyRect(hoverGlide, item, !hoverGlide.visible)
}

const onPointerLeave = (): void => {
  hoveredItem = null
  hoverGlide.visible = false
}

const onSidebarScroll = (): void => {
  updateActiveGlide(true)
  if (hoveredItem) {
    applyRect(hoverGlide, hoveredItem, true)
  }
}

const onNavClick = (event: MouseEvent): void => {
  const target = event.target as HTMLElement | null
  if (!target?.closest('.VPSidebarItem.level-0.collapsible > .item')) return
  if (syncTimer !== null) window.clearTimeout(syncTimer)
  syncTimer = window.setTimeout(() => {
    updateActiveGlide(false)
  }, 40)
}

const bindSidebar = (immediate = false): void => {
  if (typeof document === 'undefined') return
  const sidebar = document.querySelector<HTMLElement>('.VPSidebar')
  const nav = document.querySelector<HTMLElement>('.VPSidebar .nav')

  if (sidebar !== boundSidebar || nav !== boundNav) {
    unbindListeners()
    if (sidebar && nav) {
      boundSidebar = sidebar
      boundNav = nav
      nav.addEventListener('pointerover', onPointerOver)
      nav.addEventListener('pointerleave', onPointerLeave)
      nav.addEventListener('click', onNavClick)
      sidebar.addEventListener('scroll', onSidebarScroll, { passive: true })
    }
  }

  updateActiveGlide(immediate)
}

const handleResize = (): void => {
  hoverGlide.visible = false
  bindSidebar(true)
}

const glideStyle = (state: GlideState): Record<string, string> => ({
  height: `${state.height}px`,
  opacity: state.visible ? '1' : '0',
  transform: `translate3d(${state.left}px, ${state.top}px, 0)`,
  transition: state.immediate ? 'none' : '',
  width: `${state.width}px`,
})

onMounted(async () => {
  await nextTick()
  bindSidebar(true)
  window.addEventListener('resize', handleResize, { passive: true })
})

onBeforeUnmount(() => {
  unbindListeners()
  if (syncTimer !== null) window.clearTimeout(syncTimer)
  window.removeEventListener('resize', handleResize)
})

watch(
  () => route.path,
  async () => {
    if (typeof document === 'undefined') return
    hoverGlide.visible = false
    hoveredItem = null
    await nextTick()
    bindSidebar(!activeGlide.visible)

    const container = document.querySelector<HTMLElement>('.VPDoc .content-container')
    if (!container) return
    container.classList.remove('doc-route-enter')
    void container.offsetWidth
    container.classList.add('doc-route-enter')
  },
)
</script>

<template>
  <div class="portal-surface">
    <div aria-hidden="true" class="portal-aurora"></div>
    <div aria-hidden="true" class="sidebar-hover-glide" :style="glideStyle(hoverGlide)"></div>
    <div aria-hidden="true" class="sidebar-active-glide" :style="glideStyle(activeGlide)"></div>

    <Layout>
      <template #nav-bar-title-before>
        <KarinLogo />
      </template>

      <template #layout-bottom>
        <footer
          class="portal-site-foot"
          :class="{ 'is-doc': frontmatter.layout !== 'home' }"
        >
          <div class="portal-site-foot__inner">
            <span>© {{ year }} @qwqo/eslint-plugin-karin · MIT License</span>
            <span>ESLint Flat Config · TypeScript · Vue 3 · React 19</span>
          </div>
        </footer>
      </template>
    </Layout>
  </div>
</template>

<style scoped>
.portal-site-foot {
  width: 100%;
  padding: 0 24px 32px;
}

.portal-site-foot__inner {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 20px;
  max-width: 1120px;
  margin: 24px auto 0;
  padding-top: 18px;
  font-size: 13px;
  line-height: 20px;
  color: var(--p-ink-faint);
}

.portal-site-foot.is-doc .portal-site-foot__inner {
  max-width: 1040px;
  margin-top: 4px;
}

@media (min-width: 960px) {
  .portal-site-foot.is-doc {
    padding-left: calc(var(--vp-sidebar-width) + 28px);
    padding-right: 32px;
  }
}

.portal-site-foot__inner::before {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  height: 1px;
  background: linear-gradient(90deg, var(--p-line-on) 0%, var(--p-line) 45%, transparent 100%);
}

@media (max-width: 680px) {
  .portal-site-foot__inner {
    justify-content: center;
    text-align: center;
  }
}
</style>
