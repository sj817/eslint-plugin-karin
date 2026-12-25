/**
 * VitePress 静态文档站配置
 * @description 引入小米 MiSans VF 与 Google Fonts Inter / JetBrains Mono，关闭右侧本页大纲，并按四大路由解耦独立侧边栏
 */

import { defineConfig } from 'vitepress'

export default defineConfig({
  cleanUrls: true,
  description: '面向现代 TypeScript、Vue 3、React 19 与 Monorepo 的智能扁平化 ESLint 规则插件与配置工厂',
  head: [
    ['link', { href: 'https://fonts.googleapis.com', rel: 'preconnect' }],
    ['link', { crossorigin: '', href: 'https://fonts.gstatic.com', rel: 'preconnect' }],
    [
      'link',
      {
        href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap',
        rel: 'stylesheet',
      },
    ],
    [
      'link',
      {
        crossorigin: 'anonymous',
        href: 'https://cdn.jsdelivr.net/npm/misans@5.0.0/lib/Normal/MiSansVF.min.css',
        rel: 'stylesheet',
      },
    ],
  ],
  lang: 'zh-CN',
  lastUpdated: true,
  markdown: {
    attrs: { disable: true },
    lineNumbers: false,
    theme: 'github-dark',
  },
  themeConfig: {
    aside: false,
    docFooter: {
      next: '下一篇',
      prev: '上一篇',
    },
    lastUpdated: {
      text: '最后更新于',
    },
    nav: [
      { activeMatch: '^/guide/', link: '/guide/getting-started', text: '指南' },
      { activeMatch: '^/rules/', link: '/rules/overview', text: '核心规则' },
      { activeMatch: '^/frameworks/', link: '/frameworks/vue3', text: '框架实战' },
      { activeMatch: '^/showcase/', link: '/showcase/examples', text: '真实样板库' },
    ],
    returnToTopLabel: '回到顶部',
    search: {
      options: {
        translations: {
          button: {
            buttonAriaLabel: '搜索文档',
            buttonText: '搜索规则与示例',
          },
          modal: {
            backButtonTitle: '返回',
            displayDetails: '显示详细列表',
            footer: {
              closeText: '关闭',
              navigateText: '切换',
              selectText: '跳转',
            },
            noResultsText: '未找到相关内容',
            resetButtonTitle: '清除查询',
          },
        },
      },
      provider: 'local',
    },
    sidebar: {
      '/frameworks/': [
        {
          items: [
            { link: '/frameworks/vue3', text: 'Vue 3.5 & SFC 实战' },
            { link: '/frameworks/react', text: 'React 19 & Hooks 实战' },
            { link: '/frameworks/node-and-browser', text: 'Node 与浏览器隔离' },
            { link: '/frameworks/monorepo', text: 'Monorepo 分层治理' },
          ],
          text: '框架与工程实战',
        },
      ],
      '/guide/': [
        {
          items: [
            { link: '/guide/getting-started', text: '快速开始' },
            { link: '/guide/cli', text: '一键初始化 CLI' },
            { link: '/guide/options', text: '配置参数手册' },
            { link: '/guide/prettier', text: '排版与 Prettier 协同' },
            { link: '/guide/editor-and-ci', text: '编辑器与 CI 集成' },
            { link: '/guide/migration', text: '存量迁移与排错' },
          ],
          text: '使用指南',
        },
      ],
      '/rules/': [
        {
          collapsed: false,
          items: [
            { link: '/rules/overview', text: '规则体系总览' },
            { link: '/rules/smart-imports', text: 'smart-imports' },
            { link: '/rules/smart-exports', text: 'smart-exports' },
            { link: '/rules/concise-guard', text: 'concise-guard' },
          ],
          text: '内置自研 AST 规则',
        },
        {
          collapsed: false,
          items: [
            { link: '/rules/quotes', text: 'quotes 单引号' },
            { link: '/rules/semi', text: 'semi 无分号' },
            { link: '/rules/indent', text: 'indent 缩进' },
            { link: '/rules/comma-dangle', text: 'comma-dangle' },
            { link: '/rules/brace-style', text: 'brace-style' },
            { link: '/rules/curly', text: 'curly 花括号' },
            { link: '/rules/padding-line-between-statements', text: 'padding-line-between-statements' },
            { link: '/rules/lines-between-class-members', text: 'lines-between-class-members' },
            { link: '/rules/object-curly-spacing', text: 'object-curly-spacing' },
            { link: '/rules/space-before-function-paren', text: 'space-before-function-paren' },
            { link: '/rules/numeric-separators', text: 'numeric-separators-style' },
          ],
          text: '基础语法与格式风格',
        },
        {
          collapsed: true,
          items: [
            { link: '/rules/max-lines', text: 'max-lines' },
            { link: '/rules/complexity', text: 'complexity' },
            { link: '/rules/for-direction', text: 'for-direction' },
            { link: '/rules/no-constant-binary-expression', text: 'no-constant-binary-expression' },
            { link: '/rules/no-constructor-return', text: 'no-constructor-return' },
            { link: '/rules/no-dupe-else-if', text: 'no-dupe-else-if' },
            { link: '/rules/no-promise-executor-return', text: 'no-promise-executor-return' },
            { link: '/rules/no-unsafe-optional-chaining', text: 'no-unsafe-optional-chaining' },
            { link: '/rules/no-void', text: 'no-void' },
          ],
          text: '代码质量与防御性约束',
        },
        {
          collapsed: true,
          items: [
            { link: '/rules/ts-member-ordering', text: 'member-ordering' },
            { link: '/rules/ts-no-floating-promises', text: 'no-floating-promises' },
            { link: '/rules/ts-no-implied-eval', text: 'no-implied-eval' },
            { link: '/rules/ts-no-unused-private-class-members', text: 'no-unused-private-class-members' },
            { link: '/rules/ts-prefer-promise-reject-errors', text: 'prefer-promise-reject-errors' },
            { link: '/rules/ts-prefer-readonly', text: 'prefer-readonly' },
            { link: '/rules/ts-require-array-sort-compare', text: 'require-array-sort-compare' },
          ],
          text: 'TypeScript 与类型感知',
        },
        {
          collapsed: true,
          items: [
            { link: '/rules/import-no-unresolved', text: 'import-x/no-unresolved' },
            { link: '/rules/import-named', text: 'import-x/named' },
            { link: '/rules/import-namespace', text: 'import-x/namespace' },
            { link: '/rules/import-export', text: 'import-x/export' },
            { link: '/rules/import-no-default-export', text: 'import-x/no-default-export' },
            { link: '/rules/no-export-all', text: 'no-export-all' },
          ],
          text: '模块导入与导出边界',
        },
        {
          collapsed: true,
          items: [
            { link: '/rules/sort-interfaces', text: 'sort-interfaces' },
            { link: '/rules/sort-object-types', text: 'sort-object-types' },
            { link: '/rules/sort-union-types', text: 'sort-union-types' },
            { link: '/rules/sort-enums', text: 'sort-enums' },
            { link: '/rules/sort-classes', text: 'sort-classes' },
            { link: '/rules/sort-objects', text: 'sort-objects' },
          ],
          text: '结构声明自然排序',
        },
        {
          collapsed: true,
          items: [
            { link: '/rules/json', text: 'JSON & package.json' },
            { link: '/rules/markdown', text: 'Markdown GFM' },
            { link: '/rules/yaml', text: 'YAML 配置文件' },
            { link: '/rules/toml', text: 'TOML 配置文件' },
            { link: '/rules/css', text: 'CSS 样式校验' },
            { link: '/rules/smart-gitignore', text: '.gitignore 智能分组' },
            { link: '/rules/regexp', text: 'Regexp 正则安全' },
            { link: '/rules/jsdoc', text: 'JSDoc 注释契约' },
            { link: '/rules/test-rules', text: 'Vitest 测试治理' },
          ],
          text: '格式、安全与工程专项',
        },
        {
          collapsed: true,
          items: [
            { link: '/rules/unicorn-prefer-node-protocol', text: 'prefer-node-protocol' },
            { link: '/rules/unicorn-filename-case', text: 'filename-case' },
            { link: '/rules/unicorn-no-await-in-promise-methods', text: 'no-await-in-promise-methods' },
            { link: '/rules/unicorn-no-array-fill-with-reference-type', text: 'no-array-fill-with-reference-type' },
            { link: '/rules/unicorn-no-invalid-remove-event-listener', text: 'no-invalid-remove-event-listener' },
            { link: '/rules/unicorn-no-new-buffer', text: 'no-new-buffer' },
            { link: '/rules/unicorn-error-message', text: 'error-message' },
            { link: '/rules/unicorn-throw-new-error', text: 'throw-new-error' },
            { link: '/rules/unicorn-prefer-structured-clone', text: 'prefer-structured-clone' },
            { link: '/rules/unicorn', text: 'Unicorn 41 条全量索引' },
          ],
          text: 'Unicorn 现代防坑精选',
        },
      ],
      '/showcase/': [
        {
          items: [
            { link: '/showcase/examples', text: '全栈样板总览' },
            { link: '/showcase/node-ts', text: 'Node.js + TS 工程' },
            { link: '/showcase/react-ts', text: 'React 19 应用' },
            { link: '/showcase/vue3-prettier', text: 'Vue 3.5 + Prettier' },
          ],
          text: '真实过检样板库',
        },
      ],
    },
    sidebarMenuLabel: '导航菜单',
    socialLinks: [
      { icon: 'github', link: 'https://github.com/sj817/eslint-plugin-karin' },
    ],
  },
  title: 'eslint-plugin-karin',
})
