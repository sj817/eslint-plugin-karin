# Node 与浏览器运行时隔离实战

在现代前后端混合工程或全栈 Monorepo 中，服务端包运行于 Node.js，前端应用运行于浏览器，共享包则可能需要同时兼容两侧。若不区分运行时全局变量，服务端代码可能误用 `window` / `document` 到上线才报错，客户端代码也可能误引用 `process` / `Buffer` 导致打包失败

## 默认 Node.js 环境基线

`@qwqo/eslint-plugin-karin` 在 `src/configs/base.ts` 中通过 `neostandard` 注入运行时环境，默认值为 `env: ['node']`：

- `process`、`Buffer`、`__dirname`、`console` 等 Node.js 全局变量默认可用
- 所有源码文件（含开启 `vue: true` 时的 `.vue` 文件）均会受 Unicorn 精选规则保护

如需在纯浏览器单页应用或特殊运行时（如 Cloudflare Workers / Edge Runtime）中调整基础环境，可以显式传入 `env` 或 `globals`：

```ts
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  browser: true,
  // 若希望在纯浏览器项目中禁止未导入直接访问 Node 全局量，可将 env 置空
  env: [],
  globals: {
    __APP_VERSION__: 'readonly',
  },
})
```

## 强制使用 `node:` 协议导入内置模块

`src/configs/unicorn.ts` 默认开启了 `unicorn/prefer-node-protocol: 'error'`，强制所有 Node.js 内置模块使用显式 `node:` 前缀，避免与同名 npm 包产生歧义，并让构建工具与运行环境一目了然：

::: code-group

```ts [❌ 违规：裸模块名导入 Node 内置模块]
import path from 'path'
import { readFile } from 'fs/promises'
```

```ts [✅ 规范：显式使用 node: 协议]
import path from 'node:path'
import { readFile } from 'node:fs/promises'
```

:::

若存量项目暂不方便一次性迁移，可通过 `unicorn: { nodeProtocol: false }` 关闭该规则：

```ts
export default defineConfig({
  unicorn: {
    nodeProtocol: false,
  },
})
```

同时，Unicorn 白名单还默认包含以下与 Node.js 运行时安全直接相关的规则：

- `unicorn/no-new-buffer`：禁止已废弃的 `new Buffer()`，统一使用 `Buffer.from()` / `Buffer.alloc()`
- `unicorn/no-unsafe-buffer-conversion`：防止不安全的 `Buffer` 转换
- `unicorn/prefer-structured-clone`：优先使用原生 `structuredClone()` 替代手写深拷贝 hack

## 按目录精准注入浏览器 DOM 全局变量

`src/configs/browser.ts` 提供的 `createBrowserConfig` 支持两种 `browser` 传参模式：

- `browser: true`：为全部 `JS_TS_FILES`（`**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}`）注入 `globals.browser`，适合纯前端单包仓库
- `browser: string[]`：仅为匹配的路径模式注入 `globals.browser`，配置块名称为 `${prefix}/browser`

> [!WARNING]
> 在全栈仓库中切忌直接配置 `env: ['node', 'browser']` 全局混开。这会让纯 Node 服务端目录也能静默通过 `window`、`document`、`localStorage` 检查，失去静态拦截价值

推荐按前端目录显式圈定：

```ts
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  browser: [
    'apps/web/**/*.{ts,tsx,vue}',
    'packages/ui/**/*.{ts,tsx,vue}',
  ],
  vue: {
    files: ['apps/web/**/*.vue'],
  },
})
```

需要特别注意的是：

- 当开启 `vue: true` 时，`createVueConfig` 默认会为匹配到的 `.vue` 文件注入 `globals.browser`；如果某批 `.vue` 文件仅用于服务端渲染或需要严格控制全局变量，可传 `vue: { browser: false }`
- 当开启 `react: true` 时，`createReactConfig` 不会自动注入 `globals.browser`，必须通过 `browser: true` 或 `browser: string[]` 显式授权

## 防服务端误用 `window` / `document` 与客户端误用 `process` / `Buffer`

通过默认 `env: ['node']` + 按目录 `browser: string[]` 即可拦截服务端误用 DOM 全局变量；如果还希望在**纯浏览器目录**里进一步禁止误用 `process`、`Buffer`、`__dirname` 等 Node 全局变量（以及禁止导入 `node:*` 模块），可以在 `defineConfig` 的第二个参数中追加一条前端专属覆盖块：

```ts
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig(
  {
    browser: ['apps/web/**/*.{ts,tsx}'],
    internalPattern: ['^@acme/'],
  },
  {
    files: ['apps/web/**/*.{ts,tsx}'],
    name: 'acme/forbid-node-in-browser',
    rules: {
      'no-restricted-globals': [
        'error',
        { message: '浏览器端代码禁止直接访问 Node.js process 对象。', name: 'process' },
        { message: '浏览器端代码禁止直接访问 Node.js Buffer 对象。', name: 'Buffer' },
        { message: '浏览器端代码禁止使用 __dirname。', name: '__dirname' },
      ],
      'no-restricted-imports': [
        'error',
        {
          message: '浏览器端代码禁止导入 Node.js 内置模块。',
          patterns: ['node:*'],
        },
      ],
    },
  },
)
```

这样一来，同一份配置即可实现双向运行时防火墙：

| 目录角色 | 允许的运行时全局变量 | 静态拦截的越界行为 |
| --- | --- | --- |
| 服务端包（如 `apps/server/**`） | `node`（默认 `env: ['node']`） | 直接访问 `window`、`document`、`localStorage`（触发 `no-undef` 或 TS 类型报错） |
| 浏览器前端包（如 `apps/web/**`） | `globals.browser`（通过 `browser: string[]` 注入） | 直接访问 `process`、`Buffer`、`__dirname` 或导入 `node:*` 模块 |
| 同构共享包（如 `packages/shared/**`） | 仅标准 ECMAScript 与按需抽象 | 通过 `strictExports` 与类型边界避免泄露平台 API |
