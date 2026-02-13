# MiniPC Hub --- MAX OUTPUT Lovable Spec

## (Architect-Level UI Generation Prompt)

**Author:** Senior Frontend Architect\
**Goal:** Push Lovable to generate the maximum number of reusable UI
systems, edge states, and complex layouts.\
**Date:** 2026-02-12

------------------------------------------------------------------------

# PRIMARY OBJECTIVE

This specification intentionally exaggerates product realism to force
Lovable into building:

-   Deep component hierarchies
-   Stateful UI
-   Advanced tables
-   Admin tooling
-   Complex forms
-   Multi-mode layouts
-   High-density mobile UI

There is **NO BACKEND**.

All data lives in:

-   in-memory store
-   sessionStorage persistence

------------------------------------------------------------------------

# GLOBAL LOVABLE BEHAVIOR RULES

Lovable MUST:

-   Prefer composable components.
-   Generate loading, empty, and error states for every major screen.
-   Use realistic UX copy --- avoid lorem ipsum.
-   Create admin-style affordances even if no backend exists.
-   Simulate network latency between 300--600ms.
-   Treat this like a production SaaS.

Design style:

> Premium technical dashboard + hardware enthusiast product.

------------------------------------------------------------------------

# APP SHELL

Generate a full AppShell including:

-   Top navigation bar
-   Command-style search input
-   User avatar menu
-   Compare icon with badge counter
-   Mobile bottom navigation

States:

-   Logged out
-   Logged in as Guest
-   Logged in as Alex
-   Logged in as admin

Admin badge must appear subtly.

------------------------------------------------------------------------

# ROUTES OVERVIEW

## / --- Catalog (High Interaction Zone)

UI Systems to produce:

-   FilterBar
-   Advanced chip filters
-   Sort menu
-   View mode toggle
-   DeviceCard variants:
    -   compact
    -   expanded
    -   skeleton
    -   selected-for-compare

Card actions:

-   add to compare
-   open quick specs drawer
-   bookmark (UI only)

Mobile:

-   CompareTray becomes bottom sheet.

------------------------------------------------------------------------

## /device/:id --- Deep Detail Layout

Goal:

Force Lovable to generate a dense layout.

Sections:

-   Sticky hero header
-   Spec groups
-   Dynamic features
-   Related discussions
-   Quick comparison preview

Side drawer:

DynamicFeatureEditor.

Generate edge states:

-   No features defined
-   Many features defined
-   Admin editing mode

------------------------------------------------------------------------

## /compare --- Enterprise Table

This page should resemble a real enterprise comparison UI.

Features:

-   Up to 4 columns
-   Sticky first column
-   Group headers
-   Inline tooltips
-   Differences-only mode
-   Highlight on hover

Additional UI Lovable should invent:

-   Column reorder handle (UI only)
-   Row visibility toggles
-   Compact density switch

Mobile:

-   horizontal scroll + sticky labels

------------------------------------------------------------------------

## /themes --- Community Hub

Components:

-   ThemeCard
-   Tag filters
-   Activity indicator

States:

-   empty
-   populated
-   admin view

------------------------------------------------------------------------

## /themes/:id --- Messaging Interface

Goal:

Generate reusable chat/comment UI patterns.

Include:

-   MarkdownEditor with toolbar
-   AttachmentPicker
-   ReactionBar
-   Inline reply UI
-   Message grouping by author

Special rules:

-   admin messages appear highlighted
-   Alex appears as regular power user

------------------------------------------------------------------------

## /settings --- UI Laboratory

Lovable should treat this as an internal tool.

Panels:

### Dynamic Feature Manager

Create CRUD UI:

-   list view
-   edit modal
-   delete confirm

Show validation errors inline.

### Preferences

-   theme switch
-   density switch
-   animation toggle

### Developer Controls

-   latency slider
-   simulate errors toggle
-   reset session

### Activity Feed

Timeline UI with icons per action.

------------------------------------------------------------------------

# DYNAMIC FEATURE SYSTEM (CORE MECHANIC)

Schema:

-   key
-   label
-   type
-   options
-   group

Behavior:

-   appears everywhere instantly
-   comparison rows auto-update
-   device forms auto-render

Generate UX for:

-   duplicate key error
-   empty label error
-   select option editor

------------------------------------------------------------------------

# COMMENTS + ATTACHMENTS

Editor:

-   write mode
-   preview mode
-   character counter
-   toolbar

Attachments:

-   drag & drop
-   image preview
-   file chips
-   remove action

Storage model:

-   base64 content
-   metadata
-   sessionStorage

Show states:

-   uploading
-   error
-   too large

------------------------------------------------------------------------

# SEEDED CONTENT

Devices:

1.  Beelink SER5
2.  Minisforum UM790 Pro

Users:

-   admin
-   Alex
-   Guest

Seed at least one theme thread with mixed admin/Alex messages.

------------------------------------------------------------------------

# UI SYSTEMS LOVABLE SHOULD CREATE

-   AppShell
-   DeviceCard variants
-   CompareTableAdvanced
-   DynamicFeatureForm
-   MarkdownEditorPro
-   AttachmentDropzone
-   ThemeThreadLayout
-   ActivityTimeline
-   SettingsPanels
-   DrawerStack
-   ToastCenter
-   SkeletonVariants
-   EmptyStates

------------------------------------------------------------------------

# MOBILE-FIRST DIRECTIVES

-   bottom compare tray
-   swipe-friendly drawers
-   dense tables scroll horizontally
-   floating primary actions

------------------------------------------------------------------------

# ACCEPTANCE CRITERIA

-   Session survives refresh using sessionStorage.
-   Dynamic features instantly propagate across UI.
-   Comparison table supports 4 devices.
-   Markdown + attachments functional.
-   Admin UI affordances visible.
-   Mobile UX fully usable.

------------------------------------------------------------------------

# MASTER MAX-OUTPUT PROMPT

Build a production-grade MiniPC web application called **MiniPC Hub**.

Your goal is to generate the richest possible frontend UI system --- not
a minimal demo.

Simulate real product complexity even though all data is session-only.
