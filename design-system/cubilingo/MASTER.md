# Design System Master File — CubiLingo (Duolingo Dark)

> **CANONICAL SOURCE**: Token values below match `apps/web/src/app/globals.css` (`@theme inline`) and `rubiks-learn/src/constants/designTokens.ts` (`Colors.duo`).
> Legacy light-mode Claymorphism drafts have been retired in favor of **Duolingo Dark ("Cubilingo")**.

---

**Project:** CubiLingo
**Theme:** Duolingo Dark — Tactile Gamified Learning
**Updated:** 2026-12-05

---

## Global Rules

### Color Palette (`apps/web/src/app/globals.css`)

#### Core Dark Surfaces
| Token | Hex | CSS Variable | Usage |
| --- | --- | --- | --- |
| Canvas / Background | `#131F24` | `--color-duo-bg` | Root body & sidebar background |
| Card | `#182228` | `--color-duo-card` | Primary card & container surface |
| Card Elevated | `#1F2D38` | `--color-duo-card-light` | Interactive/highlighted cards & modals |
| Border | `#202F36` | `--color-duo-border` | Default 2px card & divider borders |
| Border Light | `#2A3F4F` | `--color-duo-card-light-border` | Elevated card & input borders |
| Card Bevel | `#141B20` | `--color-duo-card-bevel` | 3D tactile bottom bevel for neutral cards |
| Locked Surface | `#2B3942` | `--color-duo-locked` | Locked curriculum nodes |
| Locked Border | `#1E282F` | `--color-duo-locked-border` | Locked node bevel |

#### Typography Colors
| Token | Hex | CSS Variable | Usage |
| --- | --- | --- | --- |
| Text Primary | `#FFFFFF` | `--color-duo-text` | Headings, active labels, timer digits |
| Text Body | `#E5E7EB` | `--color-duo-text-body` | Explanations & long-form copy |
| Text Muted | `#8B9EA8` | `--color-duo-text-muted` | Subtitles, metadata, inactive nav |
| Text Subtle | `#52656D` | `--color-duo-text-subtle` | Placeholders, disabled captions |

#### Semantic 3D Face / Bevel Pairs
| Semantic Role | Face Hex | Bevel Hex | CSS Variables |
| --- | --- | --- | --- |
| Primary / Mastery (Green) | `#58CC02` | `#46A302` | `--color-duo-green` / `--color-duo-green-dark` |
| Focus / Info (Blue) | `#1CB0F6` | `#1899D6` | `--color-duo-blue` / `--color-duo-blue-dark` |
| Reward / Streak / Gems (Gold) | `#FFC800` | `#D9A700` | `--color-duo-gold` / `--color-duo-gold-dark` |
| Warning / Inspection (Orange) | `#FF9600` | `#CC7800` | `--color-duo-orange` / `--color-duo-orange-dark` |
| Error / Hearts / DNF (Red) | `#FF4B4B` | `#EA2B2B` | `--color-duo-red` / `--color-duo-red-dark` |
| Special / OLL / Pro (Purple) | `#A855F7` | `#7E22CE` | `--color-duo-purple` / `--color-duo-purple-dark` |

### Typography
- **Display / Heading Font**: `Rubik` (`--font-display`, weights 600–900)
- **Body Font**: `Nunito Sans` (`--font-sans`, weights 400–700)
- **Monospace / Timer / Notation Font**: `JetBrains Mono` (`--font-mono`, `tabular-nums` for WCA timer)

### Tactile 3D Physics (Zero-Layout-Shift)
Buttons and interactive cards use bottom-only `box-shadow` bevels (`0 4px 0 <bevel>`), compressing to `translateY(2px)` + `0 2px 0 <bevel>` on `:active` so surrounding layout never shifts.

### Layout Dimensions
- **Desktop Sidebar**: `256px` (`--spacing-sidebar`)
- **Top Header Bar**: `64px` (`--spacing-header`, `rgba(19, 31, 36, 0.94)` backdrop)
- **Mobile Bottom Navigation**: Fixed bottom bar below `md` breakpoint
- **Icons & Assets**: `lucide-react` icons + mascot/chest illustrations in `apps/web/public/images/`
- **Accessibility**: Respect `@media (prefers-reduced-motion: reduce)` across all animations and 3D transitions.
