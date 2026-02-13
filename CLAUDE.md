# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Dev Commands

```bash
npm run dev     # Start Vite dev server
npm run build   # Production build (TypeScript + Vite)
npm run preview # Preview production build locally
```

## Project Overview

**MiniPC Hub** is a frontend-only web application for browsing, comparing, and discussing mini PCs. There is no backend — all data lives in an in-memory store with sessionStorage persistence. Simulated network latency (300-600ms) is used throughout.

The full specification lives in `MiniPC_Hub_Lovable_Spec_MAXOUTPUT.md`.

## Architecture

- **No backend/API** — all state is client-side (in-memory store + sessionStorage)
- **Tailwind CSS v4** — uses `@import "tailwindcss"` and `@theme` block in `src/index.css` (no `tailwind.config.js`)
- **Design style:** Premium technical dashboard + hardware enthusiast product
- **Mobile-first:** Bottom compare tray, swipe drawers, horizontal-scroll tables, floating actions

### Routes

| Route | Purpose |
|---|---|
| `/` | Device catalog with filters, sort, view modes, device cards |
| `/device/:id` | Dense device detail with spec groups, features, related discussions |
| `/compare` | Enterprise-style comparison table (up to 4 devices) with diff coloring |
| `/themes` | Community discussion hub with theme cards and tag filters |
| `/themes/:id` | Thread view with markdown editor, attachments, reactions |
| `/settings` | Admin tooling: feature manager CRUD, preferences, dev controls, activity feed |

### Component Directory Structure

```
src/components/
  layout/         AppShell, TopNav, BottomNav, CompareTray
  devices/        DeviceCard, AddDeviceDialog, QuickSpecsDrawer, DeviceEditDrawer
  threads/        MarkdownEditor, CommentCard, ReactionPicker
  settings/       FeatureManagerPanel, PreferencesPanel, DeveloperPanel, ActivityPanel
  shared/         EmptyState, ErrorState, SkeletonCard
  ui/             shadcn/ui primitives (button, dialog, sheet, etc.)
```

### Core Mechanic: Dynamic Feature System

Features are defined with schema `{ key, label, type, options, group }` and propagate instantly across all UI (catalog cards, device detail, comparison table, forms). This is the central data model that drives most views.

### Settings That Affect UI

- **Density** (`comfortable` | `compact`): Applied via `data-density` attribute on `<html>`. Compact mode reduces padding, gaps, and text size globally via CSS overrides in `index.css`.
- **Animations** (`enabled` | `disabled`): Applied via `.no-animations` class on `<html>`. When disabled, all CSS transitions and animations are suppressed via `!important` overrides.
- **Theme** (`light` | `dark`): Toggled via `.dark` class on `<html>`. Smooth 300ms transition on background-color and color.

### Users

Three seeded personas: **admin** (highlighted, has admin badge and editing powers), **Alex** (power user), **Guest** (logged out). Auth states affect UI affordances throughout.

### Seeded Devices

1. Beelink SER5
2. Minisforum UM790 Pro

### Key UI Systems

Every major screen must have loading (skeleton), empty, and error states. Key components: AppShell, DeviceCard (grid/list variants with hover scale and bookmark animations), CompareTable (sticky column, group headers, diff mode, green/red diff coloring), MarkdownEditor (write/preview modes, toolbar, character counter, useRef-based insertion), CommentCard (staggered entrance animations, reactions), AttachmentDropzone (drag-drop, base64 storage), ActivityTimeline, ToastCenter.
