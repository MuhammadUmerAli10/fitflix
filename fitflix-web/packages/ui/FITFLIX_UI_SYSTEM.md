# FitFlix UI System Specification

Version: 1.0.0
Status: AUTHORITATIVE
Purpose: Shared design and UI standards for all FitFlix web apps
Last Updated: 2026-02-07

---

## 1. Purpose and Scope

This document defines the shared UI system for FitFlix web apps. It ensures visual consistency, accessibility, and reusable components across customer, studio, and admin apps.

---

## 2. Brand Alignment

- The landing page theme in apps/landing/src/theme/theme.ts is the baseline.
- Keep the brand feel, but improve readability and data density for app UIs.
- Default to light mode for apps, with optional dark mode for parity.

---

## 3. Color Tokens

Light theme tokens:
- surface.background: #F7F8FA
- surface.card: #FFFFFF
- surface.elevated: #F1F3F6
- text.primary: #0F172A
- text.secondary: #475569
- border.default: #E2E8F0
- brand.primary: #6D28D9
- brand.primaryHover: #5B21B6
- brand.accent: #0EA5E9
- status.success: #16A34A
- status.warning: #D97706
- status.error: #DC2626
- status.info: #2563EB

Dark theme tokens:
- surface.background: #12161F
- surface.card: #1E2532
- surface.elevated: #232C3A
- text.primary: #F8FAFC
- text.secondary: #CBD5E1
- border.default: #334155
- brand.primary: #8B5CF6
- brand.primaryHover: #7C3AED
- brand.accent: #38BDF8
- status.success: #22C55E
- status.warning: #F59E0B
- status.error: #EF4444
- status.info: #60A5FA

---

## 4. Typography

Primary font:
- Inter for body and UI text.

Optional display font:
- Sora for headings in marketing and high impact headers.

Type scale:
- H1: 40 to 48
- H2: 32 to 36
- H3: 24 to 28
- H4: 20 to 22
- Body: 16
- Small: 14
- Caption: 12

---

## 5. Spacing and Layout

Spacing scale:
- 4, 8, 12, 16, 24, 32, 40, 48, 64

Layout:
- Desktop max width: 1200 to 1440
- Use 12 column grid for complex pages
- Forms use 1 or 2 column layout depending on width

---

## 6. Radius and Elevation

Radius:
- Small: 6
- Medium: 10
- Large: 16

Elevation:
- Card: soft shadow
- Modal: stronger shadow
- AppBar: subtle shadow only

---

## 7. Component Inventory

Shared components in @fitflix/ui:
- AppShell, Sidebar, TopNav
- Button, IconButton, LinkButton
- TextInput, Select, DatePicker, TimePicker
- Checkbox, Switch, RadioGroup
- Card, StatCard, InfoPanel
- DataTable, Pagination, EmptyState
- Chip, Badge, StatusPill
- Modal, Drawer, ConfirmDialog
- Tabs, Accordion
- Toast, Alert
- Skeleton, Spinner
- MapContainer, MapMarker, MapControls

---

## 8. Interaction and Motion

- Standard transition: 150 to 250 ms ease-out.
- Avoid motion for critical system alerts.
- Use staggered reveal for large lists only.

---

## 9. Accessibility

- Minimum contrast ratio 4.5:1 for text.
- Visible focus ring on all interactive elements.
- All icons require accessible labels when used as buttons.

---

## 10. Implementation Notes

- Implement theme and tokens in packages/ui and export to all apps.
- Do not fork theme per app unless required for role-specific UI.
- All apps use the same typography and color tokens.

---

## Document Control

Created: 2026-02-07
Author: FitFlix UI System
Status: Ready for implementation
