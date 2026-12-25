/**
 * VitePress 定制门户主题入口
 * @description 挂载 webui-consumer 珠光灰玻璃主题布局并注册自定义门户首页组件
 */

import DefaultTheme from 'vitepress/theme'

import PortalHome from './PortalHome.vue'
import PortalLayout from './PortalLayout.vue'

import './custom.css'

import type { Theme } from 'vitepress'

const theme: Theme = {
  enhanceApp ({ app }) {
    app.component('PortalHome', PortalHome)
  },
  extends: DefaultTheme,
  Layout: PortalLayout,
}

export default theme
