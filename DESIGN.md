# DESIGN.md — CrossWorld Spain Design System

> **Official visual and aesthetic specification for CrossWorld Spain (`crossworldspain.com`).**  
> Formatted according to the Google Stitch & Awesome `DESIGN.md` specification.

---

## 1. Brand Identity & Atmosphere

- **Brand Name:** CrossWorld / CrossWorld Spain (كروس وورلد)
- **Domain:** `https://www.crossworldspain.com`
- **Core Industry:** Elite Legal & Immigration Consultancy in Madrid, Spain (Specializing in Digital Nomad Visa, Non-Lucrative Residency, Golden Visa, Student Visas, and Arraigo).
- **Design Personality:** **Authoritative, Trusted, Prestigious, and Welcoming.** It merges Spanish legal rigor with modern, frictionless digital hospitality for international expats and professionals.
- **Visual Modes:**
  - **Persuade (Landing & Services):** Deep oceanic navy `#032C48` with warm energetic saffron `#F15F22`, official government resolution seals, high-resolution lifestyle editorial photography.
  - **Read (Articles & Knowledge Base):** Ultra-legible dual-script typography (Arabic RTL & English LTR), structured table cards, isolated numeric data, clean margins.
  - **Operate (Admin CMS):** Zinc / Google Cloud dark-canvas styling (`#18181c`, `#202124`), compact high-density data tables, immediate status pills.

---

## 2. Color Palette & Semantic Tokens

### Primary Brand Colors
- **Navy Deep (Canvas/Header):** `#032C48`
- **Navy Dark Surface (Dark Mode):** `#01111d` / `#151518`
- **Saffron Orange (Primary Accent & CTAs):** `#F15F22`
- **Saffron Hover / Glow:** `#ff7033` / `rgba(241, 95, 34, 0.2)`
- **Spanish Gold / Amber (Trust & Decrees):** `#D97706` / `#F59E0B`

### Neutrals & Surfaces (Light Mode)
- **Base Canvas:** `#FFFFFF`
- **Secondary Canvas:** `#F9F9FA`
- **Card Surface:** `#FFFFFF` (with soft elevation shadow `0 4px 20px -2px rgba(3, 44, 72, 0.05)`)
- **Border / Hairline:** `#E2E8F0` / `#E1E8F5`
- **Text Main (Ink):** `#0F172A`
- **Text Muted:** `#475569`
- **Text Subtle:** `#64748B`

### Neutrals & Surfaces (Dark Mode)
- **Dark Canvas:** `#01111d`
- **Dark Surface 1:** `#0a1926`
- **Dark Surface 2:** `#112334`
- **Dark Hairline:** `#1e3851` / `#282A2C`
- **Dark Text Main:** `#F8FAFC`
- **Dark Text Muted:** `#94A3B8`

### Status Tokens
- **Success / Approved:** `#10B981` (Emerald) — Used for official decree stamps & 99% approval badges.
- **Warning / In Review:** `#F59E0B` (Amber) — Used for requirements, pending status.
- **Danger / Refusal:** `#EF4444` (Rose) — Used for rejection appeals & warning notices.
- **Informational:** `#0284C7` (Sky) — Used for consular requirements, UGE notes.

---

## 3. Typography & Scripts

- **Primary Latin Font:** `Inter`, system-ui, -apple-system, sans-serif
- **Primary Arabic Font:** `Readex Pro`, `Cairo`, 'Segoe UI', Tahoma, sans-serif
- **Bi-Directional Isolation Rule:** All mixed Arabic-English phrases must isolate Latin tokens with `<bdi dir="ltr">` or Unicode RLM `\u200F` markers to prevent punctuation reversal.

### Scale & Hierarchy
- **Hero Title (`display-xl`):** `clamp(2.25rem, 5vw, 3.5rem)` | Font-weight: `800` | Leading: `1.15`
- **Section Heading (`headline-lg`):** `2rem` (32px) | Font-weight: `700` | Leading: `1.25`
- **Card Title (`headline-md`):** `1.25rem` (20px) | Font-weight: `600` | Leading: `1.35`
- **Body Regular (`body-base`):** `1rem` (16px) | Font-weight: `400` | Leading: `1.7`
- **Caption / Meta (`caption`):** `0.8125rem` (13px) | Font-weight: `500` | Leading: `1.4`

---

## 4. Components & Interactive Patterns

### Primary Buttons
- **Style:** Pill or rounded-xl (`rounded-xl` or `rounded-full`).
- **Colors:** Vibrant saffron background `#F15F22` with crisp white text.
- **Hover:** Slight lift `-translate-y-0.5` + warm shadow `0 8px 24px -4px rgba(241, 95, 34, 0.4)`.

### Secondary / Outline Buttons
- **Style:** 1.5px border in Navy `#032C48` or White (on dark), text `#032C48`.
- **Hover:** Subtle tint background with 150ms ease transition.

### Legal & Trust Cards
- **Structure:** Crisp 1px hairline border with 16px corner radius (`rounded-2xl`).
- **Badge:** Top-aligned status pill with verified checkmark icon.
- **Shadow:** Never heavy drop-shadows; use multi-layer ambient glows.

---

## 5. Anti-Patterns & Quality Floor (What NOT to do)

- ❌ **No generic AI "purple-to-blue" gradients:** CrossWorld’s signature gradient is Navy `#032C48` to Deep Sky or subtle Saffron accents.
- ❌ **No unstyled raw Latin numbers inside Arabic sentences:** Always format currencies as `2,400 يورو` or wrap inside `<bdi>`.
- ❌ **No cluttered borders:** Prefer generous whitespace over nested boxes.
- ❌ **No un-optimized heavy images:** Always serve modern formats (`.webp`, `.png`, `.svg`) with explicit width/height.

