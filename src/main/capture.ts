/**
 * Region screenshot, copied to the clipboard.
 *
 * The picture is taken BEFORE any selection window exists — otherwise the app
 * would photograph its own dimmer. Each monitor then gets a transparent window
 * showing that frozen frame, so the dim layer is never part of the result.
 *
 * The first drag wins; all overlays close together. Protected video windows
 * may capture black, which Windows decides, not us.
 */
import {
  BrowserWindow,
  clipboard,
  ClipboardItem,
  desktopCapturer,
  screen,
  type Display,
  type NativeImage,
} from 'electron';
import { join } from 'node:path';
import { cropRectFromDrag } from '../domain/capture-geometry';
import type { CaptureFrame, CaptureRect, OkResult } from '../shared/types';
import { hardenWebContents } from './hardening';
import { loadSurface } from './windows';

interface StoredFrame {
  image: NativeImage;
  frame: CaptureFrame;
  display: Display;
}

export class CaptureSession {
  private readonly windows: BrowserWindow[] = [];
  private readonly frames = new Map<number, StoredFrame>();
  private active = false;

  constructor(private readonly notify: (text: string, sticky?: boolean) => void) {}

  /** Only the capture windows may answer the capture IPC channels. */
  isSender(id: number): boolean {
    return this.windows.some((win) => !win.isDestroyed() && win.webContents.id === id);
  }

  async begin(): Promise<OkResult> {
    if (this.active) return { ok: false, error: 'A capture is already open.' };
    this.active = true;

    try {
      const displays = screen.getAllDisplays();
      for (const [index, display] of displays.entries()) {
        const wanted = {
          width: Math.max(1, Math.round(display.size.width * display.scaleFactor)),
          height: Math.max(1, Math.round(display.size.height * display.scaleFactor)),
        };
        const sources = await desktopCapturer.getSources({
          types: ['screen'],
          thumbnailSize: wanted,
        });
        // Windows sometimes reports a display id that does not match the
        // screen API's. The sources come back in display order, so use the
        // index when the id cannot be matched.
        const source =
          sources.find((item) => item.display_id === String(display.id)) ??
          sources[Math.min(index, sources.length - 1)];
        if (!source) continue;

        const image = source.thumbnail;
        const size = image.getSize();
        if (size.width <= 0 || size.height <= 0) continue;

        this.frames.set(display.id, {
          image,
          display,
          frame: {
            displayId: display.id,
            dataUrl: image.toDataURL(),
            width: display.size.width,
            height: display.size.height,
            imageWidth: size.width,
            imageHeight: size.height,
          },
        });
      }

      if (this.frames.size === 0) {
        this.active = false;
        return { ok: false, error: 'No screen could be captured.' };
      }

      for (const id of this.frames.keys()) this.openOverlay(id);
      return { ok: true };
    } catch {
      this.finish();
      this.notify('That screen could not be captured.', true);
      return { ok: false, error: 'Screen capture was blocked.' };
    }
  }

  private openOverlay(id: number): void {
    const entry = this.frames.get(id);
    if (!entry) return;
    const { display } = entry;

    const win = new BrowserWindow({
      x: display.bounds.x,
      y: display.bounds.y,
      width: display.size.width,
      height: display.size.height,
      show: false,
      frame: false,
      transparent: true,
      backgroundColor: '#00000000',
      hasShadow: false,
      resizable: false,
      movable: false,
      minimizable: false,
      maximizable: false,
      fullscreenable: false,
      skipTaskbar: true,
      alwaysOnTop: true,
      focusable: true,
      webPreferences: {
        preload: join(__dirname, '../preload/index.js'),
        contextIsolation: true,
        sandbox: true,
        nodeIntegration: false,
        backgroundThrottling: false,
        devTools: false,
        spellcheck: false,
        safeDialogs: true,
        disableDialogs: true,
      },
    });

    win.setAlwaysOnTop(true, 'screen-saver');
    win.setMenu(null);
    hardenWebContents(win);
    this.windows.push(win);
    win.on('closed', () => {
      const index = this.windows.indexOf(win);
      if (index >= 0) this.windows.splice(index, 1);
    });

    win.webContents.once('did-finish-load', () => {
      if (!this.active || win.isDestroyed()) return;
      win.webContents.send('capture:frame', entry.frame);
      win.show();
      win.focus();
    });
    loadSurface(win, 'capture', { display: String(id) });
  }

  async commit(displayId: unknown, rect: unknown): Promise<OkResult> {
    if (!this.active || typeof displayId !== 'number') return { ok: false };
    const entry = this.frames.get(displayId);
    if (!entry || !isCaptureRect(rect)) return { ok: false };

    const size = { width: entry.frame.imageWidth, height: entry.frame.imageHeight };
    const crop = cropRectFromDrag(
      { x: rect.x, y: rect.y },
      { x: rect.x + rect.width, y: rect.y + rect.height },
      {
        x: size.width / Math.max(1, entry.frame.width),
        y: size.height / Math.max(1, entry.frame.height),
      },
      size,
    );

    try {
      const png = entry.image.crop(crop).toPNG();
      const item = new ClipboardItem({ 'image/png': new Blob([new Uint8Array(png)], { type: 'image/png' }) });
      await clipboard.write([item]);
      this.finish();
      this.notify('Copied to clipboard.');
      return { ok: true };
    } catch {
      this.finish();
      this.notify('Could not copy that screenshot.', true);
      return { ok: false, error: 'The clipboard refused the image.' };
    }
  }

  cancel(): OkResult {
    this.finish();
    return { ok: true };
  }

  stop(): void {
    this.finish();
  }

  private finish(): void {
    this.active = false;
    for (const win of [...this.windows]) {
      if (!win.isDestroyed()) win.close();
    }
    this.windows.length = 0;
    this.frames.clear();
  }
}

function isCaptureRect(value: unknown): value is CaptureRect {
  if (typeof value !== 'object' || value === null) return false;
  const rect = value as Record<string, unknown>;
  return (
    typeof rect.x === 'number' &&
    Number.isFinite(rect.x) &&
    typeof rect.y === 'number' &&
    Number.isFinite(rect.y) &&
    typeof rect.width === 'number' &&
    Number.isFinite(rect.width) &&
    rect.width > 0 &&
    typeof rect.height === 'number' &&
    Number.isFinite(rect.height) &&
    rect.height > 0
  );
}
