---
title: Deduplicate Global Event Listeners
impact: LOW
impactDescription: single listener for N components
tags: client, event-listeners, subscription, useSyncExternalStore
---

## Deduplicate Global Event Listeners

When many component instances need the same global event, share one listener instead of adding one per instance.

**Incorrect (N instances = N listeners):**

```tsx
function useOnline() {
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])
  return online
}
```

**Correct (one listener, kept only while someone subscribes):**

```tsx
const callbacks = new Set<() => void>()
const notify = () => callbacks.forEach(callback => callback())

function subscribe(callback: () => void) {
  if (callbacks.size === 0) {
    window.addEventListener('online', notify)
    window.addEventListener('offline', notify)
  }
  callbacks.add(callback)
  return () => {
    callbacks.delete(callback)
    if (callbacks.size === 0) {
      window.removeEventListener('online', notify)
      window.removeEventListener('offline', notify)
    }
  }
}

function useOnline() {
  return useSyncExternalStore(subscribe, () => navigator.onLine)
}
```

With only one or two instances, the simple version is fine.
