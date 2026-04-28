/** Fixed bottom chrome (TikTok-style tab bar: icons + labels + home-indicator padding). Tune with BottomNav.tsx. */
export const BOTTOM_NAV_OFFSET_PX = 88

/**
 * Phone shell width — **iPhone 16** standard logical portrait width (393pt-class).
 * One source for centered chrome: app column, BottomNav, status bar, overlays.
 */
export const PHONE_SHELL_MAX_W_PX = 393

/**
 * Fixed **app canvas height** (logical px) — `852` matches iPhone 16-class portrait.
 * All routes render inside this box; the shell is letterboxed + scaled on larger viewports.
 */
export const IPHONE_16_APP_HEIGHT_PX = 852

/** Main content height when bottom tab bar is present (full canvas minus tab bar offset). */
export const IPHONE_16_MAIN_H_PX = IPHONE_16_APP_HEIGHT_PX - BOTTOM_NAV_OFFSET_PX

/** Creation sheet radius at top corners (below status bar matte) — TikTok slide-up sheet read. */
export const CREATE_SHEET_RADIUS_PX = 38

/** Inner horizontal padding aligned to SF-style ~16–20pt margins on 393 shells */
export const PHONE_SHELL_PAGE_GUTTER_PX = 16
