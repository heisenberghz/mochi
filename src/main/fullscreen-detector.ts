/**
 * Is something genuinely fullscreen above the desktop?
 *
 * The size-based check (`work area equals the raw screen size`) cannot tell a
 * fullscreen game from a taskbar that simply hides itself; on such a desktop
 * the two numbers always agree, so the pet would think it is always in a game
 * and stay hidden forever. This detector asks Windows which window is at the
 * front and measures that window instead: a borderless window that covers a
 * whole display is fullscreen, while shell chrome and normal framed windows
 * are not.
 *
 * The Windows questions live in `win32.ts`, shared with the other features
 * that need them. This file keeps only the rule, which is pure and testable.
 */
import {
  foregroundWindow,
  foregroundWindowInfo,
  win32Available,
  type Win32Rect,
} from './win32';

interface WindowStyle {
  /** Bitfield from GWL_STYLE. */
  style: number;
  /** Bitfield from GWL_EXSTYLE. */
  exStyle: number;
  /** The window's registered class name. */
  className: string;
  /** The window's rectangle, in physical pixels. */
  rect: Win32Rect;
}

/** A window with a caption has a title bar — a maximized app, not a game. */
const WS_CAPTION = 0x00c00000;

/** Tool windows (tooltips, floating palettes) never count as fullscreen. */
const WS_EX_TOOLWINDOW = 0x80;

/** Class names of Windows' own desktop furniture, never games. */
const SHELL_CLASS_NAMES = new Set([
  'Shell_TrayWnd', // the taskbar
  'Shell_SecondaryTrayWnd', // taskbars on other monitors
  'Progman', // the desktop wallpaper
  'WorkerW', // the desktop icon layer
  'Windows.UI.Core.CoreWindow', // charms, toasts, and similar overlays
  'ApplicationFrameWindow', // modern app hosts
  'XamlExplorerHostIslandWindow',
]);

/**
 * Pure testable rule: does this window describe a fullscreen game?
 *
 * A fullscreen window is frameless (no title bar), not a tool window, not
 * shell furniture, and covers the bounds of the display it sits on.
 */
export function looksLikeFullScreen(win: WindowStyle, monitor: Win32Rect): boolean {
  if (win.style & WS_CAPTION) return false;
  if (win.exStyle & WS_EX_TOOLWINDOW) return false;
  if (SHELL_CLASS_NAMES.has(win.className)) return false;
  return (
    win.rect.left <= monitor.left &&
    win.rect.top <= monitor.top &&
    win.rect.right >= monitor.right &&
    win.rect.bottom >= monitor.bottom
  );
}

/**
 * Ask Windows about whichever window is in front right now.
 *
 * Null means the bridge itself is unavailable, so the caller can fall back to
 * the old size-based check. A window that cannot be measured is simply not
 * treated as fullscreen.
 */
export function isRealFullScreen(): boolean | null {
  if (!win32Available()) return null;
  const hwnd = foregroundWindow();
  if (!hwnd) return false;

  const info = foregroundWindowInfo(hwnd);
  if (!info) return false;

  return looksLikeFullScreen(
    {
      style: info.style,
      exStyle: info.exStyle,
      className: info.className,
      rect: info.rect,
    },
    info.monitor,
  );
}
