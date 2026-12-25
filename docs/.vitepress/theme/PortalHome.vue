<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'

interface ModuleCard {
  readonly badge: string
  readonly desc: string
  readonly group: '工程接入' | '框架实战' | '核心规则'
  readonly hue: string
  readonly icon: string
  readonly id: string
  readonly link: string
  readonly title: string
}

const CARDS: ModuleCard[] = [
  {
    badge: '内置',
    desc: '外部、项目、类型三段正金字塔，同源合并，多行沉底',
    group: '核心规则',
    hue: '#4b32c3',
    icon: 'eslint',
    id: 'smart-imports',
    link: '/rules/smart-imports',
    title: '智能导入金字塔',
  },
  {
    badge: '自动修复',
    desc: '早退收拢为 if (!ok) return，逻辑段落自动留空行',
    group: '核心规则',
    hue: '#2563eb',
    icon: 'guard',
    id: 'layout-guards',
    link: '/rules/layout-and-guards',
    title: '单行守卫与留白',
  },
  {
    badge: '41 条',
    desc: '剔除 258 条主观洁癖，只留并发、共享引用与协议防坑',
    group: '核心规则',
    hue: '#9333ea',
    icon: 'unicorn',
    id: 'unicorn',
    link: '/rules/unicorn',
    title: 'Unicorn 精选集',
  },
  {
    badge: '类型感知',
    desc: '拦截悬空 Promise 与错排数组，约束只读私有与具名导出',
    group: '核心规则',
    hue: '#3178c6',
    icon: 'ts',
    id: 'typescript',
    link: '/rules/typescript',
    title: 'TypeScript 契约',
  },
  {
    badge: 'SFC',
    desc: '内嵌 TS 解析、编译宏顺序与十大模板反模式拦截',
    group: '框架实战',
    hue: '#41b883',
    icon: 'vue',
    id: 'vue3',
    link: '/frameworks/vue3',
    title: 'Vue 3.5 单文件组件',
  },
  {
    badge: 'Hooks',
    desc: '守护顶层 Hooks 顺序、闭包依赖、稳定 Key 与 DOM 安全',
    group: '框架实战',
    hue: '#087ea4',
    icon: 'react',
    id: 'react19',
    link: '/frameworks/react',
    title: 'React 19 & Hooks',
  },
  {
    badge: '工作区',
    desc: '前后端全局量隔离、内部包归组与多 tsconfig 路径解析',
    group: '框架实战',
    hue: '#d97706',
    icon: 'pnpm',
    id: 'monorepo',
    link: '/frameworks/monorepo',
    title: 'Monorepo 治理',
  },
  {
    badge: '双引擎',
    desc: '原生极速排版或内置 Prettier 一键切换，支持子路径复用',
    group: '工程接入',
    hue: '#ea5e5e',
    icon: 'prettier',
    id: 'prettier',
    link: '/guide/prettier',
    title: '双排版与 Prettier',
  },
]

const TABS = ['全部', '核心规则', '框架实战', '工程接入'] as const

const activeGroup = ref<(typeof TABS)[number]>('全部')
const activePreview = ref<'config' | 'fix'>('fix')
const copied = ref(false)

const INSTALL_CMD = 'pnpm add -D @qwqo/eslint-plugin-karin'

const visibleCards = computed(() =>
  activeGroup.value === '全部'
    ? CARDS
    : CARDS.filter(card => card.group === activeGroup.value),
)

const countOf = (tab: (typeof TABS)[number]): number =>
  tab === '全部' ? CARDS.length : CARDS.filter(c => c.group === tab).length

const copyInstall = async (): Promise<void> => {
  try {
    await navigator.clipboard.writeText(INSTALL_CMD)
    copied.value = true
    window.setTimeout(() => {
      copied.value = false
    }, 1800)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div class="portal-home">
    <section class="hero">
      <div class="hero-copy">
        <p class="hero-eyebrow">@QWQO/ESLINT-PLUGIN-KARIN · FLAT CONFIG</p>
        <h1 class="hero-title">
          <span class="hero-hello">克制而锋利，</span>一套规则管好全栈代码
        </h1>
        <p class="hero-sub">
          单包内置 TypeScript、Vue 3、React 19 与 Prettier，零拼装，保存即整理
        </p>

        <div class="hero-actions">
          <a class="p-btn p-btn--primary" :href="withBase('/guide/getting-started')">
            快速开始
          </a>
          <a class="p-btn" :href="withBase('/showcase/examples')">
            真实样板库
          </a>
          <button class="cmd-pill" title="点击复制安装命令" type="button" @click="copyInstall">
            <code>{{ INSTALL_CMD }}</code>
            <span class="cmd-pill__state">{{ copied ? '已复制' : '复制' }}</span>
          </button>
        </div>
      </div>

      <div aria-hidden="true" class="hero-visual glass-card">
        <div class="hv-top">
          <div class="hv-dots">
            <i /><i /><i />
          </div>
          <span class="hv-file">eslint --fix</span>
          <span class="hv-status">0 errors</span>
        </div>

        <div class="hv-pyramid">
          <div class="hv-group">
            <span class="hv-label">external</span>
            <div class="hv-bars">
              <span class="hv-bar hv-bar--ext" style="width: 44%" />
              <span class="hv-bar hv-bar--ext" style="width: 66%" />
            </div>
          </div>
          <div class="hv-group">
            <span class="hv-label">project</span>
            <div class="hv-bars">
              <span class="hv-bar hv-bar--proj" style="width: 52%" />
              <span class="hv-bar hv-bar--proj" style="width: 84%" />
            </div>
          </div>
          <div class="hv-group">
            <span class="hv-label">type</span>
            <div class="hv-bars">
              <span class="hv-bar hv-bar--type" style="width: 72%" />
            </div>
          </div>
        </div>

        <div class="hv-tags">
          <span>TS 5</span>
          <span>Vue 3.5</span>
          <span>React 19</span>
          <span>Prettier</span>
        </div>
      </div>
    </section>

    <div class="group-tabs" role="tablist">
      <button
        v-for="tab in TABS"
        :key="tab"
        :aria-selected="activeGroup === tab"
        class="group-tab"
        :class="{ on: activeGroup === tab }"
        role="tab"
        type="button"
        @click="activeGroup = tab"
      >
        {{ tab }}<span>{{ countOf(tab) }}</span>
      </button>
    </div>

    <div :key="activeGroup" class="app-grid">
      <a
        v-for="(card, index) in visibleCards"
        :key="card.id"
        class="app-card glass-card"
        :href="withBase(card.link)"
        :style="{ '--hue': card.hue, '--i': index }"
      >
        <div class="app-head">
          <div class="app-icon">
            <!-- ESLint 官方双色六边形 Logo -->
            <svg v-if="card.icon === 'eslint'" viewBox="0 0 256 225" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M124.2 52.8L75.4 81c-2.3 1.3-3.8 3.9-3.8 6.6v56.3c0 2.7 1.4 5.2 3.8 6.6l48.8 28.2c2.3 1.4 5.2 1.4 7.6 0l48.8-28.2c2.3-1.4 3.8-3.9 3.8-6.6V87.6c0-2.7-1.4-5.2-3.8-6.6l-48.8-28.2c-2.4-1.3-5.3-1.3-7.6 0z"
                fill="#4B32C3"
              />
              <path
                d="M254.2 106.5L197.8 8.7c-2.5-4.3-7.1-7-12.1-7H70.3c-5 0-9.6 2.7-12.1 7L1.8 106.5c-2.5 4.3-2.5 9.7 0 14l56.4 97.8c2.5 4.3 7.1 7 12.1 7h115.4c5 0 9.6-2.7 12.1-7l56.4-97.8c2.5-4.3 2.5-9.7 0-14zm-50.6 46.8c0 2.4-1.3 4.6-3.3 5.8l-69 39.8c-2.1 1.2-4.6 1.2-6.7 0l-69-39.8c-2.1-1.2-3.3-3.4-3.3-5.8V73.7c0-2.4 1.3-4.6 3.3-5.8l69-39.8c2.1-1.2 4.6-1.2 6.7 0l69 39.8c2.1 1.2 3.3 3.4 3.3 5.8v79.6z"
                fill="#8080F2"
              />
            </svg>
            <!-- 单行守卫与留白：双色代码折叠徽标 -->
            <svg v-else-if="card.icon === 'guard'" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg">
              <rect fill="#DBEAFE" height="24" rx="6" width="24" x="2" y="2" />
              <path d="M8 10h12M8 14.5h8" stroke="#2563EB" stroke-linecap="round" stroke-width="2.2" />
              <path d="M18.5 14.5l3 3-3 3" fill="none" stroke="#1D4ED8" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" />
              <path d="M8 19h5" stroke="#60A5FA" stroke-linecap="round" stroke-width="2.2" />
            </svg>
            <!-- eslint-plugin-unicorn 彩色独角兽徽标 -->
            <svg v-else-if="card.icon === 'unicorn'" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
              <path d="M21.5 3.2L15.2 11l3.6 1.8z" fill="#F59E0B" />
              <path d="M12.2 10.6c-3.8.5-6.8 3.6-7.2 7.5-.3 2.8.8 5.2 2.4 6.9h4.6c-.8-1.5-1.1-3.2-.6-4.9l1.8-5.4 1.1-4.1h-2.1z" fill="#C084FC" />
              <path d="M10.4 12.2c-1.8 1.5-2.8 3.8-2.6 6.2.1 1.5.7 2.8 1.5 3.9l2.6-6.2 1.2-3.9h-2.7z" fill="#EC4899" />
              <path d="M14.5 9.8l-1.8 1.6-2.5 7.4c-.7 2.1.3 4.4 2.3 5.3l1.2.5h9.6c1.5 0 2.7-1.1 2.9-2.6l.4-2.8c.2-1.5-.8-2.9-2.3-3.2l-3.9-.8-1.5-4.2c-.5-1.4-2.1-2-3.4-1.2h-1z" fill="#6366F1" />
              <circle cx="19.8" cy="16.2" fill="#FFFFFF" r="1.3" />
            </svg>
            <!-- TypeScript 官方蓝底白字 Logo -->
            <svg v-else-if="card.icon === 'ts'" viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
              <rect fill="#3178C6" height="128" rx="18" width="128" />
              <path
                d="M22.67 64.2h46.2v10.6H52.5v42.8H39.1V74.8H22.67V64.2zm51.1 41.3c3.9 2.3 8.7 3.7 13.7 3.7 5.7 0 9.1-2.2 9.1-5.8 0-3.3-2.5-5.2-10-8-10.2-3.7-16.6-9.1-16.6-17.8 0-10.1 8.4-17.5 21.3-17.5 6.3 0 11.4 1.4 15.1 3.3l-3.3 10.2c-2.6-1.4-6.7-2.9-11.9-2.9-5.4 0-8.2 2.4-8.2 5.3 0 3.3 2.9 4.9 10.6 7.8 10.6 4 16.1 9.5 16.1 18.1 0 10.2-7.8 18-22.8 18-6.8 0-13.2-1.8-16.7-4l3.6-10.4z"
                fill="#FFFFFF"
              />
            </svg>
            <!-- Vue.js 官方双色 Logo -->
            <svg v-else-if="card.icon === 'vue'" viewBox="0 0 261.76 226.69" xmlns="http://www.w3.org/2000/svg">
              <path d="M161.096.001l-30.225 52.351L100.647.001H-.005l130.877 226.688L261.749.001z" fill="#41B883" />
              <path d="M161.096.001l-30.225 52.351L100.647.001H52.346l78.526 136.01L209.398.001z" fill="#34495E" />
            </svg>
            <!-- React 19 官方原子 Logo -->
            <svg v-else-if="card.icon === 'react'" viewBox="-11.5 -10.23174 23 20.46348" xmlns="http://www.w3.org/2000/svg">
              <circle cx="0" cy="0" fill="#087EA4" r="2.05" />
              <g fill="none" stroke="#087EA4" stroke-width="1">
                <ellipse rx="11" ry="4.2" />
                <ellipse rx="11" ry="4.2" transform="rotate(60)" />
                <ellipse rx="11" ry="4.2" transform="rotate(120)" />
              </g>
            </svg>
            <!-- pnpm 官方 Workspace Logo -->
            <svg v-else-if="card.icon === 'pnpm'" viewBox="0 0 164 164" xmlns="http://www.w3.org/2000/svg">
              <rect fill="#F9AD00" height="46" rx="4" width="46" x="4" y="4" />
              <rect fill="#F9AD00" height="46" rx="4" width="46" x="59" y="4" />
              <rect fill="#F9AD00" height="46" rx="4" width="46" x="114" y="4" />
              <rect fill="#F9AD00" height="46" rx="4" width="46" x="114" y="59" />
              <rect fill="#4E4E4E" height="46" rx="4" width="46" x="59" y="59" />
              <rect fill="#4E4E4E" height="46" rx="4" width="46" x="4" y="114" />
              <rect fill="#4E4E4E" height="46" rx="4" width="46" x="59" y="114" />
              <rect fill="#4E4E4E" height="46" rx="4" width="46" x="114" y="114" />
            </svg>
            <!-- Prettier 官方多彩代码条 Logo -->
            <svg v-else viewBox="0 0 210 210" xmlns="http://www.w3.org/2000/svg">
              <rect fill="#56B3B4" height="12" rx="6" width="130" x="10" y="10" />
              <rect fill="#EA5E5E" height="12" rx="6" width="80" x="10" y="34" />
              <rect fill="#F7B93E" height="12" rx="6" width="75" x="102" y="34" />
              <rect fill="#BF85BF" height="12" rx="6" width="52" x="10" y="58" />
              <rect fill="#56B3B4" height="12" rx="6" width="48" x="74" y="58" />
              <rect fill="#F7B93E" height="12" rx="6" width="60" x="134" y="58" />
              <rect fill="#F7B93E" height="12" rx="6" width="94" x="10" y="82" />
              <rect fill="#EA5E5E" height="12" rx="6" width="78" x="116" y="82" />
              <rect fill="#56B3B4" height="12" rx="6" width="40" x="10" y="106" />
              <rect fill="#BF85BF" height="12" rx="6" width="88" x="62" y="106" />
              <rect fill="#4D616E" height="12" rx="6" width="36" x="162" y="106" />
              <rect fill="#EA5E5E" height="12" rx="6" width="118" x="10" y="130" />
              <rect fill="#4D616E" height="12" rx="6" width="42" x="140" y="130" />
              <rect fill="#F7B93E" height="12" rx="6" width="68" x="10" y="154" />
              <rect fill="#56B3B4" height="12" rx="6" width="46" x="90" y="154" />
              <rect fill="#BF85BF" height="12" rx="6" width="74" x="10" y="178" />
            </svg>
          </div>

          <span aria-hidden="true" class="app-go">
            <svg fill="none" height="14" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" width="14">
              <path d="M7 17L17 7M9 7h8v8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
        </div>

        <div class="app-name">
          <span class="app-name-text">{{ card.title }}</span>
        </div>
        <p class="app-desc">{{ card.desc }}</p>

        <div class="app-foot">
          <span class="app-group"><i />{{ card.group }}</span>
          <span class="app-tag">{{ card.badge }}</span>
        </div>
      </a>
    </div>

    <section class="preview-shell glass-card">
      <div class="preview-head">
        <div>
          <h2 class="preview-title">一瞥：保存即自动整理</h2>
          <p class="preview-sub">同源合并、三段正金字塔、清爽单行守卫与分段空行一次到位</p>
        </div>
        <div class="preview-switch">
          <button
            class="preview-switch__btn"
            :class="{ on: activePreview === 'fix' }"
            type="button"
            @click="activePreview = 'fix'"
          >
            修复前后对比
          </button>
          <button
            class="preview-switch__btn"
            :class="{ on: activePreview === 'config' }"
            type="button"
            @click="activePreview = 'config'"
          >
            极简接入配置
          </button>
        </div>
      </div>

      <div v-show="activePreview === 'fix'" class="preview-compare vp-doc">
        <div class="shiki-card">
          <div class="shiki-card__bar">
            <span class="dot dot--warn" />保存前
          </div>
          <div class="shiki-card__body">
            <slot name="before" />
          </div>
        </div>
        <div class="shiki-card shiki-card--good">
          <div class="shiki-card__bar">
            <span class="dot dot--ok" />eslint --fix 后
          </div>
          <div class="shiki-card__body">
            <slot name="after" />
          </div>
        </div>
      </div>

      <div v-show="activePreview === 'config'" class="preview-single vp-doc">
        <div class="shiki-card shiki-card--good">
          <div class="shiki-card__bar">
            <span class="dot dot--ok" />eslint.config.mjs
          </div>
          <div class="shiki-card__body">
            <slot name="config" />
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.portal-home {
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
  padding: 12px 20px 24px;
}

.hero {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  padding: 28px 2px 38px;
}

.hero-copy {
  position: relative;
  min-width: 0;
  flex: 1;
  animation: rise 0.7s var(--p-ease) both;
}

.hero-eyebrow {
  margin: 0 0 10px;
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: var(--p-accent);
}

.hero-title {
  margin: 0;
  font-size: clamp(27px, 3.1vw, 39px);
  font-weight: 650;
  line-height: 1.25;
  letter-spacing: -0.015em;
  color: var(--p-ink);
}

.hero-hello {
  font-weight: 300;
  color: var(--p-ink-mute);
}

.hero-sub {
  margin: 14px 0 0;
  font-size: 16px;
  font-weight: 400;
  line-height: 1.68;
  color: var(--p-ink-mute);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 22px;
}

.cmd-pill {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  height: 39px;
  padding: 0 8px 0 15px;
  border: 1px solid var(--p-line-on);
  border-radius: 10px;
  background: var(--p-glass-bg-strong);
  color: var(--p-ink-mute);
  font-size: 13px;
  cursor: pointer;
  transition: border-color 0.18s ease, color 0.18s ease;
}

.cmd-pill:hover {
  border-color: var(--p-accent);
  color: var(--p-ink);
}

.cmd-pill code {
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  background: transparent;
  padding: 0;
  color: inherit;
}

.cmd-pill__state {
  padding: 3px 9px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  color: var(--p-accent);
  background: var(--p-accent-ring);
}

/* 右侧原创 AST 代码金字塔微缩透视卡 */
.hero-visual {
  width: 288px;
  flex: none;
  padding: 15px 16px;
  border-radius: 18px;
  animation: rise 0.8s var(--p-ease) 0.08s both;
}

.hv-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 11px;
  border-bottom: 1px solid var(--p-line);
}

.hv-dots {
  display: flex;
  gap: 5px;
}

.hv-dots i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--p-line-on);
}

.hv-file {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--p-ink-faint);
}

.hv-status {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  color: var(--p-new);
  background: var(--p-new-ring);
}

.hv-pyramid {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 13px 0;
}

.hv-group {
  display: grid;
  grid-template-columns: 58px 1fr;
  align-items: center;
  gap: 8px;
}

.hv-label {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--p-ink-faint);
}

.hv-bars {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.hv-bar {
  display: block;
  height: 6px;
  border-radius: 999px;
}

.hv-bar--ext {
  background: linear-gradient(90deg, #5568c0, #7c8ee6);
}

.hv-bar--proj {
  background: linear-gradient(90deg, #0d9f7e, #34d399);
}

.hv-bar--type {
  background: linear-gradient(90deg, #7c5dfa, #a78bfa);
}

.hv-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  padding-top: 10px;
  border-top: 1px solid var(--p-line);
}

.hv-tags span {
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  color: var(--p-ink-mute);
  background: var(--p-line);
}

.group-tabs {
  display: flex;
  gap: 6px;
  margin: 0 -4px 16px;
  padding: 0 4px;
  overflow-x: auto;
  scrollbar-width: none;
}

.group-tabs::-webkit-scrollbar {
  display: none;
}

.group-tab {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 35px;
  flex: none;
  padding: 0 15px;
  border: 1px solid transparent;
  border-radius: 999px;
  background: transparent;
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  color: var(--p-ink-mute);
  cursor: pointer;
  transition: color 0.2s ease, background 0.2s ease, border-color 0.2s ease;
}

.group-tab span {
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
  color: var(--p-ink-faint);
}

.group-tab:hover {
  color: var(--p-ink);
  background: var(--p-glass-bg);
}

.group-tab:focus,
.preview-switch__btn:focus,
.cmd-pill:focus {
  outline: none;
}

.group-tab:focus-visible,
.preview-switch__btn:focus-visible,
.cmd-pill:focus-visible {
  outline: 2px solid var(--p-accent);
  outline-offset: 2px;
}

.group-tab.on {
  color: var(--p-ink);
  background: var(--p-glass-bg-strong);
  border-color: var(--p-line-on);
  box-shadow: 0 4px 12px -8px rgba(20, 28, 60, 0.3);
}

.app-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(250px, 100%), 1fr));
  gap: 14px;
}

.app-card {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  padding: 18px 18px 15px;
  border-radius: 18px;
  overflow: hidden;
  color: inherit;
  text-decoration: none !important;
  cursor: pointer;
  animation: rise 0.55s var(--p-ease) both;
  animation-delay: calc(var(--i) * 32ms + 60ms);
  transition:
    transform 0.35s var(--p-ease),
    border-color 0.35s var(--p-ease),
    box-shadow 0.35s var(--p-ease);
}

.app-card::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: radial-gradient(
    90% 80% at 100% 0%,
    color-mix(in srgb, var(--hue) 15%, transparent) 0%,
    transparent 62%
  );
  opacity: 0;
  transition: opacity 0.35s var(--p-ease);
}

@media (hover: hover) {
  .app-card:hover {
    transform: translateY(-3px);
    border-color: color-mix(in srgb, var(--hue) 34%, transparent);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.5),
      0 20px 38px -24px color-mix(in srgb, var(--hue) 50%, transparent);
  }

  .app-card:hover::before {
    opacity: 1;
  }

  .app-card:hover .app-go {
    color: #ffffff;
    background: var(--hue);
    border-color: transparent;
    transform: translate(2px, -2px);
  }
}

.app-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.app-icon {
  width: 44px;
  height: 44px;
  flex: none;
  border-radius: 12px;
  background: #ffffff;
  color: var(--hue);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow:
    0 0 0 1px rgba(14, 22, 48, 0.06),
    0 8px 16px -10px rgba(20, 28, 60, 0.35);
}

:global(html.dark) .app-icon {
  background: rgba(255, 255, 255, 0.94);
}

.app-icon svg {
  width: 26px;
  height: 26px;
  display: block;
}

.app-go {
  width: 28px;
  height: 28px;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--p-line);
  border-radius: 50%;
  color: var(--p-ink-faint);
  transition:
    transform 0.35s var(--p-ease),
    color 0.2s ease,
    background 0.2s ease,
    border-color 0.2s ease;
}

.app-name {
  margin-top: 14px;
}

.app-name-text {
  font-size: 16.5px;
  font-weight: 600;
  line-height: 23px;
  color: var(--p-ink);
}

.app-desc {
  display: -webkit-box;
  min-height: 40px;
  margin: 6px 0 0;
  font-size: 13.5px;
  font-weight: 400;
  line-height: 20px;
  color: var(--p-ink-mute);
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
}

.app-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
  padding-top: 14px;
}

.app-group {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: var(--p-ink-faint);
}

.app-group i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--hue);
}

.app-tag {
  padding: 1px 7px;
  border-radius: 5px;
  font-size: 12px;
  font-weight: 500;
  line-height: 20px;
  color: color-mix(in srgb, var(--hue) 88%, var(--p-ink));
  background: color-mix(in srgb, var(--hue) 13%, transparent);
}

/* 底部 Shiki 原生高亮对比面板 */
.preview-shell {
  margin-top: 24px;
  padding: 22px 24px 24px;
  border-radius: 18px;
}

.preview-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 20px;
  margin-bottom: 16px;
}

.preview-title {
  margin: 0;
  font-size: 17.5px;
  font-weight: 600;
  line-height: 25px;
  color: var(--p-ink);
  border: 0;
  padding: 0;
}

.preview-sub {
  margin: 3px 0 0;
  font-size: 13.5px;
  font-weight: 400;
  color: var(--p-ink-mute);
}

.preview-switch {
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  border-radius: 10px;
  background: var(--p-line);
}

.preview-switch__btn {
  height: 31px;
  padding: 0 13px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  color: var(--p-ink-mute);
  cursor: pointer;
  transition: color 0.18s ease, background 0.18s ease;
}

.preview-switch__btn.on {
  color: var(--p-ink);
  background: var(--p-glass-bg-strong);
  box-shadow: 0 1px 4px rgba(20, 28, 60, 0.15);
}

.preview-compare {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.shiki-card {
  border: 1px solid var(--bg-console-hover);
  border-radius: var(--radius-lg);
  background: var(--bg-console);
  box-shadow: 0 8px 24px -16px rgba(15, 23, 42, 0.55);
  overflow: hidden;
}

.shiki-card--good {
  border-color: rgba(125, 143, 226, 0.32);
}

.shiki-card__bar {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 9px 15px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  background: var(--bg-console-bar);
  font-size: 12.5px;
  font-weight: 500;
  color: var(--text-console-muted);
}

.shiki-card__body :deep(div[class*='language-']) {
  margin: 0 !important;
  border: 0 !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.dot--warn {
  background: #f59e0b;
}

.dot--ok {
  background: var(--p-new);
}

@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
}

@media (max-width: 860px) {
  .preview-compare {
    grid-template-columns: 1fr;
  }

  .hero-visual {
    display: none;
  }
}
</style>
