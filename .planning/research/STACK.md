# Stack Research

**Domain:** AI-powered enquiry orchestration SPA with 3D visuals
**Researched:** 2026-04-15
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| React | ^19.0.0 (latest 19.2.5) | UI framework | Current stable major. Required for R3F v9 compatibility. React 19 concurrent features help with smooth animations during AI processing. |
| Vite | ^6.0.0 (latest 6.x LTS) | Build tool & dev server | Battle-tested, fast HMR, excellent React plugin. Vite 8 (released 2026-03-12) uses Rolldown which is too new for a portfolio piece that must not break. Vite 6 still receives security patches. |
| TypeScript | ^5.7.0 | Type safety | Strict typing for agent pipeline schemas, Groq response types, and component props. Essential for demonstrating engineering rigor in a portfolio piece. |
| Tailwind CSS | ^3.4.19 | Utility-first CSS | v3 is specified in the brief and is stable. v4 (current 4.2.2) changes the config model entirely (CSS-native @theme instead of tailwind.config.js). Stick with v3 -- it works, the ecosystem knows it, and migration to v4 adds zero value for a demo project. |
| Framer Motion | ^12.0.0 (latest 12.38.0) | Animation library | Industry standard for React animations. Supports layout animations, spring physics, stagger effects, and typing animations needed for the agent pipeline UI. Note: package is now "motion" internally but `framer-motion` npm package still works and re-exports from `motion/react`. |
| Three.js | ^0.172.0 | 3D rendering engine | Required by @react-three/fiber. Pin to a version compatible with your R3F version. |
| @react-three/fiber | ^9.0.0 (latest 9.5.0) | React renderer for Three.js | v9 is required for React 19 compatibility (v8 only works with React 18). Declarative Three.js with React component model. |
| @react-three/drei | ^10.0.0 (latest 10.7.7) | R3F helper components | Provides Points, shaderMaterial, and other utilities needed for the neural network particle background. Must be v10+ for R3F v9 compatibility. |
| groq-sdk | ^1.1.0 (latest 1.1.2) | Groq API client | Official TypeScript SDK. Supports `dangerouslyAllowBrowser: true` for client-side usage. Provides typed responses, streaming support, and JSON mode integration. |
| Lucide React | ^1.8.0 | Icon library | Clean, consistent SVG icons. Tree-shakeable (only imports icons you use). Replaces heavier alternatives like FontAwesome. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @vitejs/plugin-react | ^4.0.0 | Vite React plugin | Always -- enables JSX transform, Fast Refresh, and React-specific optimizations in Vite |
| autoprefixer | ^10.4.0 | CSS vendor prefixes | Always with Tailwind v3 -- required PostCSS plugin |
| postcss | ^8.4.0 | CSS processing | Always with Tailwind v3 -- the build pipeline that Tailwind runs through |
| clsx | ^2.1.0 | Conditional classnames | When combining Tailwind classes conditionally (agent states, responsive logic) |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| ESLint | Code linting | Use `eslint` with `@eslint/js` and `typescript-eslint`. Vite scaffold includes this. |
| Prettier | Code formatting | Add `prettier-plugin-tailwindcss` to auto-sort Tailwind classes |
| Vite Preview | Production preview | `vite preview` to test production build locally before Vercel deploy |

## Installation

```bash
# Scaffold
npm create vite@6 nsp-cases-ai -- --template react-ts

# Core dependencies
npm install react@^19 react-dom@^19 three @react-three/fiber @react-three/drei framer-motion groq-sdk lucide-react

# Styling
npm install tailwindcss@3 postcss autoprefixer
npx tailwindcss init -p

# Utilities
npm install clsx

# Dev dependencies (most come with Vite scaffold)
npm install -D @types/three prettier prettier-plugin-tailwindcss
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Vite 6 | Vite 8 (Rolldown) | When Vite 8 has had 3+ months of production usage and R3F/Three.js ecosystem confirms compatibility. Too new (released 2026-03-12) for a portfolio piece. |
| Tailwind CSS v3 | Tailwind CSS v4 | When starting a new project without a v3 spec. v4 is faster and uses CSS-native config, but the brief specifies v3 and migration adds no value here. |
| framer-motion | motion (new package name) | Both work -- `framer-motion` re-exports from `motion/react`. Using `framer-motion` because it matches the brief and has more community examples/tutorials. |
| groq-sdk | Direct fetch() to Groq REST API | If you want zero dependencies for API calls. The SDK adds typed responses, error handling, and streaming support that raw fetch does not provide. SDK is worth the ~50KB. |
| Lucide React | React Icons / Heroicons | Lucide is lighter (tree-shakeable individual imports) and has a consistent design language. React Icons bundles entire icon sets. |
| TypeScript | JavaScript | Never for a portfolio piece. TypeScript demonstrates engineering discipline and catches agent schema bugs at compile time. |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Next.js | SSR/SSG overhead is pointless for a client-side-only demo. Adds complexity, slower dev server, and the `VITE_` env var pattern does not apply. | Vite + React |
| @emotion/styled or styled-components | CSS-in-JS adds runtime overhead that conflicts with Three.js rendering performance. Tailwind is zero-runtime. | Tailwind CSS |
| react-spring | Overlaps with Framer Motion, less community adoption, fewer examples for the specific animations needed (typing effects, stagger reveals). | Framer Motion |
| vanilla Three.js (no R3F) | Imperative Three.js code in React leads to lifecycle management nightmares and memory leaks. R3F handles cleanup automatically. | @react-three/fiber |
| Vite 8 | Released 2026-03-12, uses entirely new Rolldown build engine. Risk of undiscovered bugs with Three.js/R3F chunking. Portfolio piece must not break. | Vite 6 (LTS) |
| Tailwind v4 | Brief specifies v3. Config model is completely different (CSS @theme vs JS config). Zero benefit for this project. | Tailwind CSS v3.4.19 |
| Axios | Unnecessary -- groq-sdk handles HTTP internally. Adding Axios for no reason bloats the bundle. | groq-sdk (built-in HTTP) |

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| react@^19 | @react-three/fiber@^9 | R3F v9 requires React 19. Do NOT use R3F v8 with React 19. |
| @react-three/fiber@^9 | @react-three/drei@^10 | Drei v10 is built for R3F v9. Drei v9 will NOT work with R3F v9. |
| @react-three/fiber@^9 | three@^0.160 - ^0.175 | R3F v9 supports a range of Three.js versions. Pin to avoid surprise breaks. |
| tailwindcss@^3 | postcss@^8, autoprefixer@^10 | Tailwind v3 requires PostCSS 8. This is different from Tailwind v4 which uses its own Rust engine. |
| groq-sdk@^1.1 | Browser (with dangerouslyAllowBrowser: true) | SDK is designed for Node.js but supports browser usage with this flag. Acceptable for a demo project where the API key is intentionally exposed. |
| framer-motion@^12 | react@^18 or react@^19 | Framer Motion 12 supports both React 18 and 19. No compatibility issues. |
| vite@^6 | @vitejs/plugin-react@^4 | Use the v4 React plugin with Vite 6. |

## Critical Notes

### Groq SDK Browser Usage

The groq-sdk is officially a server-side library. For this client-side demo, you MUST initialize it with `dangerouslyAllowBrowser: true`:

```typescript
import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
  dangerouslyAllowBrowser: true,
});
```

This is explicitly acceptable per the PROJECT.md constraints (demo project, no backend, API key exposure is acknowledged).

### Three.js Bundle Size

Three.js adds ~600KB to the bundle. Mitigate with:
- Vite's automatic code splitting (dynamic imports for the 3D background)
- Only import what you need from drei (tree-shakeable)
- Set `build.chunkSizeWarningLimit: 1000` in vite.config.ts to suppress warnings

### Font Loading

Google Fonts (JetBrains Mono + Outfit) should be loaded via `<link>` tags in index.html, not via npm packages. This avoids bundling font files and leverages Google's CDN caching.

## Sources

- [React versions](https://react.dev/versions) -- React 19.2.5 confirmed (HIGH confidence)
- [Vite releases](https://vite.dev/releases) -- Vite 8.0.8 latest, Vite 6 still receiving security patches (HIGH confidence)
- [Tailwind CSS npm](https://www.npmjs.com/package/tailwindcss?activeTab=versions) -- v3.4.19 latest v3 patch (HIGH confidence)
- [Framer Motion npm](https://www.npmjs.com/package/framer-motion) -- v12.38.0 latest (HIGH confidence)
- [@react-three/fiber npm](https://www.npmjs.com/package/@react-three/fiber) -- v9.5.0, React 19 compatible (HIGH confidence)
- [@react-three/drei npm](https://www.npmjs.com/package/@react-three/drei) -- v10.7.7 latest (HIGH confidence)
- [groq-sdk npm](https://www.npmjs.com/package/groq-sdk) -- v1.1.2, dangerouslyAllowBrowser confirmed (HIGH confidence)
- [Lucide React npm](https://www.npmjs.com/package/lucide-react) -- v1.8.0 latest (HIGH confidence)
- [groq-typescript GitHub](https://github.com/groq/groq-typescript) -- Browser usage with dangerouslyAllowBrowser (HIGH confidence)
- [Drei React 19 issue #2260](https://github.com/pmndrs/drei/issues/2260) -- R3F v9 / Drei v10 React 19 compatibility confirmed (HIGH confidence)

---
*Stack research for: NSP Cases AI Enquiry Orchestration System*
*Researched: 2026-04-15*
