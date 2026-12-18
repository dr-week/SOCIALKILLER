# Landing Page — App Design & Asset Reuse

| Landing Element | Reused App Resource |
| :--- | :--- |
| **Background Aurora Bloom** | `src/styles/_premium-surfaces.scss` radial-gradient ellipse blooms + `var(--bg)` |
| **Primary CTA & Glow** | `src/styles/_design-tokens.scss` (`--accent-gradient`, `--accent-glow`, `--accent-primary`) |
| **Glassmorphic Cards & Nav** | `src/styles/_guided-flow.scss` (`backdrop-filter: blur(14px)` + `var(--surface-raised)`) |
| **Text & Card Motion** | `src/shared/motion/surfaces.ts` (`vMotion="'floatUp'"`) |
| **Brand Logo** | `src/assets/branding/the-social-base-logo-source.png` |
