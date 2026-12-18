---
name: pick-ui-library
description: Decide whether a UI task in this project needs a library, and which one fits its stack and bundle budget. Only runs when explicitly invoked; it does not trigger on its own.
disable-model-invocation: true
---

# Picking a UI library

The default answer here is "no new library". Initial JS is close to its 125 kB budget, and the app has its own components and tokens (see the root `CLAUDE.md`).

## Steps

1. Name the task, not the library the user mentioned.
2. Check what the project already has (table below).
3. Check what the browser can do: `<dialog>`, the `popover` attribute, CSS transitions, `Intl`.
4. Only then recommend **one** library. Say what it adds in kB gzip, whether it can load lazily, and whether it works with our CSP (no inline scripts, no `<style>` tags added at runtime).

## Already decided

| Task | Use |
| --- | --- |
| Server data, caching | TanStack Query |
| Client state | Zustand |
| Forms and validation | react-hook-form + zod |
| Theme, without a flash on load | `themeStore` + `public/theme-init.js` |
| Buttons, fields, icons, menus | `src/components/` |
| Autocomplete | `PlaceSearch` |
| Hourly temperature chart | `HourlyChart` (own SVG) |
| Transitions | CSS with the project's motion tokens |
| Conditional class names | template strings |

## If something new is really needed

| Task | Candidate |
| --- | --- |
| Complex accessible widgets (combobox, nested menus, focus-trapped sheets) | [Base UI](https://base-ui.com), only the parts used |
| Lists over 100 items | [@tanstack/react-virtual](https://tanstack.com/virtual) |
| Springs, layout animation, gestures | [Motion](https://motion.dev), in a lazy chunk |
| Toasts, once there are several kinds | [Sonner](https://sonner.emilkowal.ski), after checking its styles against our CSP |
| Larger or interactive charts | extend `HourlyChart` first; then compare options by size |

Not in the current code: Tailwind and its helpers (`cva`, `shadcn/ui`). They arrive with the redesign (#81); from then on, look in the shared components first. Never in the weather app: `next-themes` and anything that needs Next.js.

If the task isn't listed, say so and recommend from your own knowledge.
