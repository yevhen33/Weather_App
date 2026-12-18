---
title: Defer Non-Critical Third-Party Libraries
impact: MEDIUM
impactDescription: keeps monitoring out of the initial bundle
tags: bundle, third-party, analytics, defer
---

## Defer Non-Critical Third-Party Libraries

Analytics, logging, and error tracking don't block user interaction. Load them in the background with a dynamic import.

**Incorrect (in the initial bundle):**

```ts
import * as Sentry from '@sentry/react'

Sentry.init({ dsn })
```

**Correct (separate chunk, the app works without it):**

```ts
void import('./sentry')
  .then(module => module.start(dsn))
  .catch((error: unknown) => console.warn('Error reporting is unavailable', error))
```

In this project: `src/lib/monitoring/index.ts`.
