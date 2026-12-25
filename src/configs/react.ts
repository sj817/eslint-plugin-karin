/**
 * React、React Hooks 与 Fast Refresh 规则构建器
 * @description 按需开启 @eslint-react 核心 DOM 安全规则、react-hooks 依赖项检查与 react-refresh 热更新守卫
 */

import reactHooks from 'eslint-plugin-react-hooks'
import eslintReact from '@eslint-react/eslint-plugin'
import reactRefreshPlugin from 'eslint-plugin-react-refresh'

import { JSX_TSX_FILES } from '../constants'

import type { Linter } from 'eslint'
import type { KarinEslintOptions, ReactOptions } from '../types'

/**
 * 构建 React、React Hooks 与 Fast Refresh 配置块
 * @param options 全局配置选项
 * @returns ESLint 扁平配置数组
 */
export const createReactConfig = (options: KarinEslintOptions = {}): Linter.Config[] => {
  if (!options.react) return []

  const prefix = options.prefix ?? 'karin'
  const reactOpts: ReactOptions = typeof options.react === 'object' ? options.react : {}
  const files = reactOpts.files ?? JSX_TSX_FILES
  const recommended = eslintReact.configs.recommended as {
    plugins?: Linter.Config['plugins']
    settings?: Linter.Config['settings']
  }

  const configs: Linter.Config[] = [
    {
      files,
      name: `${prefix}/react`,
      plugins: recommended.plugins,
      rules: {
        '@eslint-react/dom-no-dangerously-set-innerhtml-with-children': 'error',
        '@eslint-react/dom-no-render-return-value': 'error',
        '@eslint-react/dom-no-script-url': 'warn',
        '@eslint-react/dom-no-unsafe-iframe-sandbox': 'warn',
        '@eslint-react/dom-no-void-elements-with-children': 'error',
        '@eslint-react/jsx-no-children-prop-with-children': 'error',
        '@eslint-react/jsx-no-key-after-spread': 'error',
        '@eslint-react/jsx-no-namespace': 'error',
        '@eslint-react/no-direct-mutation-state': 'error',
        '@eslint-react/no-missing-key': 'error',
        ...reactOpts.overrides,
      },
      settings: recommended.settings,
    },
    {
      files,
      name: `${prefix}/react-hooks`,
      plugins: {
        'react-hooks': {
          meta: reactHooks.meta,
          rules: reactHooks.rules,
        } as unknown as NonNullable<Linter.Config['plugins']>[string],
      },
      rules: {
        'react-hooks/exhaustive-deps': 'warn',
        'react-hooks/rules-of-hooks': 'error',
      },
    },
  ]

  if (reactOpts.refresh !== false) {
    configs.push({
      files,
      name: `${prefix}/react-refresh`,
      plugins: {
        'react-refresh': reactRefreshPlugin,
      },
      rules: {
        'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      },
    })
  }

  return configs
}
