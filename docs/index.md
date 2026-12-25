---
layout: page
sidebar: false
title: 首页
---

<PortalHome>

<template #before>

```ts
import type { User, Role } from './types'
import { trim } from './fmt'
import path from 'path'
import { pad } from './fmt'
import yaml from 'yaml'

export const loadUser = (raw: string, ok: boolean) => {
  if (!ok) {
    return null
  }
  const limit = 30_000
  const file = path.resolve(raw)
  return yaml.parse(trim(pad(file, limit))) as User
}
```

</template>

<template #after>

```ts
import yaml from 'yaml'
import path from 'node:path'

import { pad, trim } from './fmt'

import type { Role, User } from './types'

export const loadUser = (raw: string, ok: boolean) => {
  if (!ok) return null

  const limit = 30000
  const file = path.resolve(raw)

  return yaml.parse(trim(pad(file, limit))) as User
}
```

</template>

<template #config>

```js
// @ts-check
import { defineConfig } from '@qwqo/eslint-plugin-karin'

export default defineConfig({
  internalPattern: ['^@/'],
  prettier: true,
  strictExports: true,
  vue: true,
})
```

</template>

</PortalHome>
