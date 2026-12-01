# FinSoft Ant Design System

This document is the authoritative UI standard for FinSoft. Read it before creating or modifying any page, component, form, table, navigation, modal, drawer, card, filter, status, responsive layout, or UI style.

## 1. Technology and principles

- Use React, TypeScript, Ant Design, and `@ant-design/icons` only.
- Prefer an Ant Design component over custom markup when an equivalent exists.
- Keep visible application text in Azerbaijani; sidebar navigation labels remain English.
- Reuse existing patterns before introducing a new visual treatment.
- Use Ant Design theme tokens and CSS variables instead of duplicating hardcoded colors.
- Every UI must work on mobile, tablet, and desktop.
- Preserve accessibility: labels, keyboard behavior, focus states, semantic controls, and ARIA names for icon-only actions.

## 2. Visual language

### Color

- Primary action: `var(--ant-color-primary)`.
- Brand color is modern blue `#2563eb`, set once in `App.tsx` (`brandSeedTokens`). Links and the `blue` preset palette use the same seed, so primary buttons, links, and blue tags match. In dark mode, `finsoftDarkAlgorithm` applies the brighter `#1967ff` fill and `#4d8dff` text and links. Never hardcode another brand hue; use the primary or `blue` tokens.
- Primary soft surface: `var(--ant-color-primary-bg)`.
- Page/container backgrounds: `var(--ant-color-bg-layout)` and `var(--ant-color-bg-container)`.
- Borders: `var(--ant-color-border-secondary)`.
- Secondary copy: Ant Design `Typography.Text type="secondary"`.
- Success, warning, and error states must use Ant Design semantic tokens/components.
- Excel icons use official Excel green `#217346`.
- Decorative icons use soft tinted backgrounds with a darker icon; avoid saturated blocks unless the element is a primary action.
- Every color must work in light and dark themes. Use `var(--ant-color-*)` tokens, palette variables such as `var(--ant-green-1)` / `var(--ant-green-7)`, or the app `--fs-*` variables; primary-colored text and icons use `var(--ant-color-primary-text)`. Rare dark-only overrides go under `:root[data-theme='dark']`, which also covers drawers and popups rendered outside the app shell.
- Dark mode follows a three-step near-black navy scale, defined in `App.tsx` (`darkThemeTokens`). Page, header and drawers use `#050811`. Cards and the sidebar use `#0a0e19`. Inner surfaces use `#151b2d`: filled inputs, the active menu item, and secondary borders. Popups use `#111729`. Text is `#eaf0ff` / `#8e94a3`, and the primary fill is `#1967ff` with `#4d8dff` text and links. Use the `--ant-color-bg-*`, `--ant-color-border*` and `--ant-color-text*` tokens; never hardcode gray dark surfaces.
- Dark palettes and status colors are rebuilt in `App.tsx` (`finsoftDarkAlgorithm`) so tinted backgrounds, tags and icons stay clearly colored on dark surfaces. Soft `color-mix` tints use `--fs-tint-surface`, `--fs-tint-header` and `--fs-tint-border` instead of fixed percentages, so they stay visible in dark mode.

### Spacing and radius

- Use the 4px spacing system. Common gaps: 8, 12, 16, 24, and 32px.
- Standard control radius follows the app theme (`10px`).
- Cards and major panels use 12–16px radius.
- Avoid dense layouts; group related fields into clear sections.

### Typography

- Font stack comes from the global Ant Design theme.
- Use `Typography.Title` and `Typography.Text`; do not create arbitrary heading styles.
- Page titles live in the application header. Avoid repeating the same page title inside content.
- Section titles should be concise and may use a small soft-background icon for scanning.

## 3. Canonical data table

All data tables must use Ant Design `Table` and follow this pattern:

- Provide a stable `rowKey`.
- Define columns with `ColumnsType<T>`; never use `any`.
- Use a toolbar above the table for search, filters, view controls, Excel, and create actions.
- Keep the search input first and the primary create action last.
- Use one visible **Excel** dropdown button with:
  - `Excel-ə ixrac et`
  - `Excel-dən idxal et`
- Excel actions use `FileExcelOutlined`, `DownloadOutlined`, and `UploadOutlined`.
- Use `Empty` for no results and an appropriate loading state when data is asynchronous.
- Use icon-only row actions only with `Tooltip` and an Azerbaijani `aria-label`.
- Table icons use soft backgrounds and clearly visible foreground colors.
- Use horizontal scrolling (`scroll={{ x: ... }}`) for narrow screens.
- Pagination is required for pageable datasets and must not be hidden merely because one page is currently present.
- Default pagination:
  - sensible default page size (5 or 10 depending on density),
  - `showSizeChanger: true`,
  - `showQuickJumper: true` where useful,
  - Azerbaijani `showTotal` text.
- Keep status values in semantic `Tag` components.

## 4. Forms and drawers

- Use Ant Design `Form` with a typed values interface.
- Use `Drawer` for create/edit flows that need context from the current page.
- Drawer title contains a soft icon, title, and short subtitle.
- Place close controls on the right.
- Footer actions align right: secondary **Ləğv et**, then primary save/create action.
- Group long forms into `Card`, `Tabs`, or `Collapse` sections.
- Section headers use meaningful Ant Design icons with the shared soft icon treatment.
- Use Azerbaijani validation messages.
- Optional inherited/default values use `allowClear` and an `İrsiyyət / Sistem standartı` placeholder.
- Explanatory alerts must be compact and actionable; avoid large description alerts for a single sentence.
- Disable or show loading on submit to prevent duplicate saves.

## 5. Trees, accordions, and hierarchy

- Use Ant Design `Tree` for hierarchical navigation and `Collapse` for accordion content.
- Expansion controls must be visually obvious using chevrons and hover/focus feedback.
- Use `blockNode` where the complete row is selectable.
- Selected nodes use the primary soft surface.
- Long node titles use ellipsis and retain an accessible title/tooltip.
- Parent-child hierarchy must remain visually readable through indentation and expand/collapse affordances.

## 6. Buttons and actions

- Use `Button type="primary"` only for the main action in a group.
- Secondary actions use default buttons; low-emphasis row actions use text buttons.
- Use meaningful `@ant-design/icons` icons.
- Destructive operations require `Popconfirm` and danger styling.
- Icon-only buttons require `Tooltip` and `aria-label`.

## 7. Cards, tags, and feedback

- Use `Card` for meaningful grouped content, not for every small element.
- Card hover effects indicate interactivity only.
- Use `Tag` for short statuses/classifications and `Badge` for compact state indicators.
- Use `message` or `notification` after imports, exports, creates, updates, and failures.
- Use compact `Alert` for persistent contextual guidance.

## 8. Navigation and responsive behavior

- Sidebar labels remain English; page content remains Azerbaijani.
- Sidebar collapse/expand must preserve smooth width and content transitions.
- Toolbars wrap on small screens; search becomes full width.
- Tables scroll horizontally rather than crushing columns.
- Drawers use viewport-safe responsive widths.
- Hide only nonessential decorative content on small screens, never required actions.

## 9. Mobile app (iOS and Android)

The App Store / Google Play app lives in `src/mobile/` and is separate from the web UI. The web layout is unchanged; the sidebar **MOBILE → Mobile App → Android version / iOS version** shows a live preview in a device frame.

- It reuses the web user flows, rules, and prototype data (Counterparties, Inbound payment, Nomenclature, profile settings). Mobile data lives in `src/mobile/data/`; keep it in step with the web pages.
- Still Ant Design only. Platform differences come from `src/mobile/theme.ts` (tokens) and `src/mobile/mobile.css` (scoped to `.fs-mobile`). Never style the web UI from mobile files.
- iOS follows the Human Interface Guidelines: tab bar, large titles that collapse on scroll, "+" and "Redaktə et" in the navigation bar, segmented controls, inset grouped lists with chevrons, form sheets with "Ləğv et" at the top, action sheets, centered alerts, and an edge swipe to go back.
- Android follows Material Design 3: navigation bar with an active indicator, top app bar, extended FAB for create, filter chips with counts, primary tabs, full-screen dialogs for forms, modal bottom sheets, segmented buttons, and snackbar feedback. The system back action closes the top layer, then returns to the first tab.
- Screens are built from the shared parts in `src/mobile/MobileChrome.tsx` (`MobileScreen`, `MobileLayer`, `FormSheet`, `ChoiceSheet`, `ListGroup` / `ListRow` / `DetailRow`, `SearchField`, `FilterBar`, `SectionSwitcher`) and the form fields in `src/mobile/MobileFields.tsx`.
- Usability rules, benchmarked against platform apps and leading accounting and banking apps:
  - Choices use `PickerField`, which opens a bottom-sheet picker with ✓ for the selected option and search for 8 or more options. Use `SegmentedField` for 2–3 short options. Do not use dropdown `Select` in mobile forms, except tag entry such as barcodes.
  - Forms use `FormSheet`. "Yadda saxla" sits in a fixed footer within thumb reach, and the payment footer shows the total being recorded. Closing with unsaved edits asks "Dəyişikliklər yadda saxlanmasın?". Validation scrolls to the first error, shows a short message, and marks sections that contain errors.
  - Optional or inherited settings use a collapsible `FormGroup` (`collapsible`) with a one-line summary. Its fields stay registered, so saved values are never lost.
  - Detail screens offer copy buttons for identifiers (VÖEN, IBAN, SWIFT, document and account numbers). Lists load more automatically, filters show counts, empty results offer a clear action, and payments are grouped by month.
  - Tapping the active tab again returns to the tab root and scrolls to the top. In the installed app, success and error feedback gives a haptic tap.
- Light mode uses iOS system grays and the Material 3 tonal scheme from the brand blue. Dark mode uses the FinSoft navy scale (`#050811`, `#0a0e19` / `#0f1526`, `#151b2d`). Users can pick Sistem, İşıqlı, or Tünd in Profil.
- Touch targets are at least 44 pt (iOS) or 48 dp (Android). Respect safe areas through `--fsm-safe-top` / `--fsm-safe-bottom` and reduced motion.
- Build with `npm run build:mobile` (mobile entry `src/mobile/main.tsx`, output `dist-mobile`, then `cap sync`). Open the native projects with `npm run open:android` or `npm run open:ios`. Icon and splash sources are in `resources/`; regenerate them with `npx @capacitor/assets generate --ios --android --assetPath resources`.

## 10. Required implementation workflow

Before changing UI:

1. Read this document.
2. Inspect nearby existing components and reuse their patterns.
3. Check whether Ant Design already provides the required component.
4. Implement the smallest consistent change.
5. Validate TypeScript, build, ESLint, responsive layout, empty states, and accessibility.
6. Visually verify the changed flow in the browser when available.

If existing code conflicts with this document, new and modified UI should move toward this standard without unrelated refactoring.
