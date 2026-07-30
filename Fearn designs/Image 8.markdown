---
name: Serene Ledger
colors:
  surface: '#f8f9ff'
  surface-dim: '#ccdbf2'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eef4ff'
  surface-container: '#e5efff'
  surface-container-high: '#dbe9ff'
  surface-container-highest: '#d4e4fa'
  on-surface: '#0d1c2d'
  on-surface-variant: '#44474c'
  inverse-surface: '#233143'
  inverse-on-surface: '#e9f1ff'
  outline: '#75777d'
  outline-variant: '#c5c6cd'
  surface-tint: '#515f74'
  primary: '#1d2b3e'
  on-primary: '#ffffff'
  primary-container: '#334155'
  on-primary-container: '#9eadc5'
  inverse-primary: '#b9c7e0'
  secondary: '#5c5f61'
  on-secondary: '#ffffff'
  secondary-container: '#e0e3e5'
  on-secondary-container: '#626567'
  tertiary: '#002b52'
  on-tertiary: '#ffffff'
  tertiary-container: '#004178'
  on-tertiary-container: '#70afff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d5e3fd'
  primary-fixed-dim: '#b9c7e0'
  on-primary-fixed: '#0d1c2f'
  on-primary-fixed-variant: '#3a485c'
  secondary-fixed: '#e0e3e5'
  secondary-fixed-dim: '#c4c7c9'
  on-secondary-fixed: '#191c1e'
  on-secondary-fixed-variant: '#444749'
  tertiary-fixed: '#d4e3ff'
  tertiary-fixed-dim: '#a4c9ff'
  on-tertiary-fixed: '#001c39'
  on-tertiary-fixed-variant: '#004883'
  background: '#f8f9ff'
  on-background: '#0d1c2d'
  surface-variant: '#d4e4fa'
typography:
  display-money:
    fontFamily: Manrope
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-money-mobile:
    fontFamily: Manrope
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Manrope
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Manrope
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Manrope
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-caps:
    fontFamily: Manrope
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.05em
  status-label:
    fontFamily: Manrope
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  container-padding-mobile: 20px
  container-padding-desktop: 40px
  gutter: 24px
  card-gap: 16px
  section-margin: 48px
---

## Brand & Style

The design system is built on the philosophy of "Financial Mindfulness." It prioritizes a calm, decluttered interface to reduce the cognitive load and anxiety often associated with personal finance. The aesthetic leans heavily into **Soft Minimalism**, utilizing a restricted palette and generous whitespace to create a sense of order and breathability.

The target audience seeks a fast, efficient way to track wealth without the aggressive "gamified" visuals of traditional fintech. The UI should feel like a premium stationary set—tactile, clean, and intentional. Every interaction is designed to be quiet and purposeful, fostering a sense of control and clarity.

## Colors

The palette is anchored by an **Off-White (#F8FAFC)** background to eliminate the harshness of pure white, while **White (#FFFFFF)** is reserved for elevated surfaces and cards to create subtle contrast.

- **Primary (Slate Grey):** Used for primary text, iconography, and high-emphasis actions. It provides enough weight to be legible without the starkness of pure black.
- **Accent (Muted Blue):** Reserved for interaction cues, selection states, and focus indicators.
- **Semantic Colors:** Green and Amber are used with high transparency or muted tones to indicate status without triggering alarm. There is no "Danger" or "Overdue" color; the system treats all financial states as data points rather than failures.

## Typography

This design system uses **Manrope** for its modern, geometric balance and exceptional legibility in numerical data. The typographic hierarchy follows a "Value First" approach:

1.  **Money (The Hero):** Large, bold display sizes for account balances and transaction amounts.
2.  **Context:** Medium-weight headings for client names or category headers.
3.  **Metadata:** Smaller, lighter labels for status and dates.

Letter spacing is tightened slightly on large numerical displays to keep currency symbols and digits cohesive.

## Layout & Spacing

The layout utilizes a **Fluid Grid** with fixed maximum widths for desktop (1120px) to maintain a focused, personal feel. 

- **Whitespace:** Emphasize vertical rhythm. Use large 48px - 64px margins between major sections to prevent information density from feeling overwhelming.
- **Mobile:** Single column layout with 20px side margins. Cards should span the full width minus margins.
- **Desktop:** Multi-column layout where sidebars or secondary charts occupy 33% of the width, while the primary transaction ledger occupies the remaining 66%.
- **Padding:** Internal card padding is consistently 24px to ensure content doesn't feel cramped near the rounded edges.

## Elevation & Depth

Depth is achieved through **Tonal Layering** and **Ambient Shadows** rather than heavy borders.

- **Base Layer:** Off-White (#F8FAFC) background.
- **Surface Layer:** White (#FFFFFF) cards.
- **Shadow Profile:** Use a single, very soft shadow for cards: `0px 4px 20px rgba(51, 65, 85, 0.05)`. This creates a "floating" effect that feels light and airy.
- **Interactive Depth:** On hover or tap, cards may lift slightly by increasing the shadow spread or undergo a subtle scale shift (1.01x).
- **Transitions:** All state changes (hover, focus, page transitions) must use a **200ms ease-out** curve to maintain the "calm" atmosphere. Avoid abrupt snaps.

## Shapes

The design system uses a high roundedness factor to evoke friendliness and safety. 

- **Primary Cards:** 16px corner radius.
- **Buttons & Inputs:** 12px corner radius.
- **Status Chips:** Fully rounded (pill-shaped) to distinguish them from structural elements.
- **Selection Indicators:** Use soft, rounded-rect focus rings with a 2px offset to maintain the shape language.

## Components

### Buttons
Primary buttons use the Slate Grey background with White text. Secondary buttons use a subtle Slate Grey ghost style (transparent background, 1px border at 10% opacity). Buttons should have a height of 48px for easy touch targets.

### Cards
The core of the system. Every card is White (#FFFFFF) with a 16px radius and the ambient shadow defined in Elevation. Content within cards should follow the Money → Client → Status hierarchy.

### Chips & Status
Status indicators (Received, Pending) are small, pill-shaped badges. Use a background color with 10% opacity of the semantic color (e.g., Soft Green at 10%) and the full-strength color for the text to ensure high legibility and a "muted" appearance.

### Input Fields
Inputs are minimal: a 1px border (#E2E8F0) that turns Muted Blue (#60A5FA) on focus. Labels sit above the field in `label-caps` style.

### Lists
Transaction lists should have generous 16px vertical spacing between items. Each list item should feel like a mini-card or be separated by a very faint 1px divider (#F1F5F9).

### Progress Bars
Used for budget tracking. Use a thick 8px track with a rounded cap. The track should be the background color (#F1F5F9) and the fill should be Muted Blue.