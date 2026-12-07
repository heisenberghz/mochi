/**
 * The one place Mochi asks Windows about windows and input.
 *
 * The fullscreen check used to own a private set of bindings. Usage tracking
 * and the coding-tool watcher need the same questions, and koffi registers
 * type names for the whole process — a second module declaring `MochiRECT`
 * would throw. So every binding lives here, is registered once, and every
 * failure is answered with null rather than an exception.
 *
 * The helpers that only do arithmetic are exported for tests. Nothing here
 * throws at a caller: a machine without these APIs simply gets the fallback.
 */
import koffi from 'koffi';

export interface Win32Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface ForegroundWindowInfo {
  className: string;
  style: number;
  exStyle: number;
  rect: Win32Rect;
  /** The display the window sits on, in physical pixels. */
  monitor: Win32Rect;
}

const GWL_STYLE = -16;
const GWL_EXSTYLE = -20;
const MONITOR_DEFAULTTONEAREST = 2;
const PROCESS_QUERY_LIMITED_INFORMATION = 0x1000;
/** 32k UTF-16 units is far beyond Windows' own maximum path length. */
const PATH_BUFFER_CHARS = 32_768;
const TH32CS_SNAPPROCESS = 0x0000_0002;

interface Bindings {
  rectType: unknown;
  monitorInfoType: unknown;
  lastInputType: unknown;
  foregroundWindow(): unknown;
  windowProcessId(hwnd: unknown, pid: number[]): number;
  windowRect(hwnd: unknown, rect: object): boolean;
  monitorFromWindow(hwnd: unknown, flags: number): unknown;
  monitorInfo(monitor: unknown, info: object): boolean;
  windowLong(hwnd: unknown, index: number): number;
  className(hwnd: unknown, buffer: string[], max: number): number;
  openProcess(access: number, inherit: boolean, pid: number): unknown;
  closeHandle(handle: unknown): boolean;
  processImageName(handle: unknown, flags: number, buffer: string[], size: number[]): boolean;
  lastInput(info: object): boolean;
  tickCount(): number;
  processSnapshot(flags: number, pid: number): unknown;
  processFirst(snapshot: unknown, entry: object): boolean;
  processNext(snapshot: unknown, entry: object): boolean;
  processTimes(
    handle: unknown,
    creation: object,
    exit: object,
    kernel: object,
    user: object,
  ): boolean;
  processEntryType: unknown;
}

export interface RunningProcess {
  pid: number;
  name: string;
}

let bindings: Bindings | null = null;
/** Type registration may only be attempted once, even if loading fails. */
let attempted = false;

function loadBindings(): Bindings | null {
  if (bindings !== null) return bindings;
  if (attempted) return null;
  attempted = true;

  try {
    const user32 = koffi.load('user32.dll');
    const kernel32 = koffi.load('kernel32.dll');

    koffi.pointer('MochiHWND', koffi.opaque());
    const RECT = koffi.struct('MochiRECT', {
      left: 'long',
      top: 'long',
      right: 'long',
      bottom: 'long',
    });
    const MONITORINFO = koffi.struct('MochiMonitorInfo', {
      cbSize: 'uint32_t',
      rcMonitor: RECT,
      rcWork: RECT,
      dwFlags: 'uint32_t',
    });
    const LASTINPUTINFO = koffi.struct('MochiLastInputInfo', {
      cbSize: 'uint32_t',
      dwTime: 'uint32_t',
    });
    // The type name is registered for the GetProcessTimes prototype below.
    koffi.struct('MochiFileTime', {
      low: 'uint32_t',
      high: 'uint32_t',
    });
    const PROCESSENTRY = koffi.struct('MochiProcessEntry', {
      dwSize: 'uint32_t',
      cntUsage: 'uint32_t',
      th32ProcessID: 'uint32_t',
      th32DefaultHeapID: 'uintptr_t',
      th32ModuleID: 'uint32_t',
      cntThreads: 'uint32_t',
      th32ParentProcessID: 'uint32_t',
      pcPriClassBase: 'int32_t',
      dwFlags: 'uint32_t',
      szExeFile: koffi.array('char16', 260, 'String'),
    });

    bindings = {
      rectType: RECT,
      monitorInfoType: MONITORINFO,
      lastInputType: LASTINPUTINFO,
      foregroundWindow: user32.func('MochiHWND __stdcall GetForegroundWindow()'),
      windowProcessId: user32.func(
        'uint32_t __stdcall GetWindowThreadProcessId(MochiHWND hwnd, _Out_ uint32_t *pid)',
      ),
      windowRect: user32.func(
        'bool __stdcall GetWindowRect(MochiHWND hwnd, _Out_ MochiRECT *rect)',
      ),
      monitorFromWindow: user32.func(
        'MochiHWND __stdcall MonitorFromWindow(MochiHWND hwnd, uint32_t flags)',
      ),
      monitorInfo: user32.func(
        'bool __stdcall GetMonitorInfoW(MochiHWND monitor, _Inout_ MochiMonitorInfo *info)',
      ),
      windowLong: user32.func('int __stdcall GetWindowLongW(MochiHWND hwnd, int index)'),
      className: user32.func(
        'int __stdcall GetClassNameW(MochiHWND hwnd, _Out_ char16 *name, int max)',
      ),
      openProcess: kernel32.func(
        'void * __stdcall OpenProcess(uint32_t access, bool inherit, uint32_t pid)',
      ),
      closeHandle: kernel32.func('bool __stdcall CloseHandle(void *handle)'),
      processImageName: kernel32.func(
        'bool __stdcall QueryFullProcessImageNameW(void *process, uint32_t flags, _Out_ char16 *name, _Inout_ uint32_t *size)',
      ),
      lastInput: user32.func(
        'bool __stdcall GetLastInputInfo(_Inout_ MochiLastInputInfo *info)',
      ),
      tickCount: kernel32.func('uint32_t __stdcall GetTickCount()'),
      processSnapshot: kernel32.func(
        'void * __stdcall CreateToolhelp32Snapshot(uint32_t flags, uint32_t pid)',
      ),
      processFirst: kernel32.func(
        'bool __stdcall Process32FirstW(void *snapshot, _Inout_ MochiProcessEntry *entry)',
      ),
      processNext: kernel32.func(
        'bool __stdcall Process32NextW(void *snapshot, _Inout_ MochiProcessEntry *entry)',
      ),
      processTimes: kernel32.func(
        'bool __stdcall GetProcessTimes(void *process, _Out_ MochiFileTime *creation, _Out_ MochiFileTime *exit, _Out_ MochiFileTime *kernel, _Out_ MochiFileTime *user)',
      ),
      processEntryType: PROCESSENTRY,
    };
    return bindings;
  } catch {
    return null;
  }
}

/** True when the Windows bridge is usable. False on other systems or a broken install. */
export function win32Available(): boolean {
  return loadBindings() !== null;
}

/** The window in front, or null when there is none (or no bridge). */
export function foregroundWindow(): unknown | null {
  const api = loadBindings();
  if (!api) return null;
  try {
    return api.foregroundWindow() || null;
  } catch {
    return null;
  }
}

/** Which program owns a window. Null when Windows will not say. */
export function windowProcessId(hwnd: unknown): number | null {
  const api = loadBindings();
  if (!api || !hwnd) return null;
  try {
    const pid = [0];
    const thread = api.windowProcessId(hwnd, pid);
    const value = Number(pid[0] ?? 0);
    return thread > 0 && Number.isFinite(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

/** Strip the NUL padding a Win32 wide-string buffer comes back with. */
export function trimNul(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const end = value.indexOf('\0');
  const text = (end >= 0 ? value.slice(0, end) : value).trim();
  return text.length > 0 ? text : null;
}

/** Full path of a program, or null if it has gone away or refuses to be named. */
export function processPath(pid: number): string | null {
  const api = loadBindings();
  if (!api || !Number.isInteger(pid) || pid <= 0) return null;

  let handle: unknown = null;
  try {
    handle = api.openProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid);
    if (!handle) return null;
    const buffer = ['\0'.repeat(PATH_BUFFER_CHARS)];
    const size = [PATH_BUFFER_CHARS];
    if (!api.processImageName(handle, 0, buffer, size)) return null;
    return trimNul(buffer[0]);
  } catch {
    return null;
  } finally {
    if (handle) {
      try {
        api.closeHandle(handle);
      } catch {
        // A handle we could not close costs nothing once the process exits.
      }
    }
  }
}

/**
 * Milliseconds since the last mouse or keyboard input.
 *
 * GetTickCount wraps every 49.7 days, so the subtraction is done in unsigned
 * 32-bit arithmetic — the same way Windows itself does it.
 */
export function elapsedSince(lastTick: number, nowTick: number): number {
  return (nowTick - lastTick) >>> 0;
}

export function lastInputAgeMs(): number | null {
  const api = loadBindings();
  if (!api) return null;
  try {
    const info = { cbSize: koffi.sizeof(api.lastInputType as never) };
    if (!api.lastInput(info)) return null;
    return elapsedSince(Number((info as { dwTime?: number }).dwTime ?? 0), api.tickCount());
  } catch {
    return null;
  }
}

/**
 * Everything the fullscreen check needs about the window in front.
 * Pass a window from `foregroundWindow()`; omit it to ask for the current one.
 */
export function foregroundWindowInfo(hwnd?: unknown): ForegroundWindowInfo | null {
  const api = loadBindings();
  if (!api) return null;
  const target = hwnd ?? foregroundWindow();
  if (!target) return null;

  try {
    const nameBuffer = ['\0'.repeat(256)];
    api.className(target, nameBuffer, 256);
    const className = trimNul(nameBuffer[0]) ?? '';
    const style = api.windowLong(target, GWL_STYLE);
    const exStyle = api.windowLong(target, GWL_EXSTYLE);

    const rect = {};
    if (!api.windowRect(target, rect)) return null;

    const monitor = api.monitorFromWindow(target, MONITOR_DEFAULTTONEAREST);
    if (!monitor) return null;
    const info = { cbSize: koffi.sizeof(api.monitorInfoType as never) };
    if (!api.monitorInfo(monitor, info)) return null;

    return {
      className,
      style,
      exStyle,
      rect: rect as Win32Rect,
      monitor: (info as unknown as { rcMonitor: Win32Rect }).rcMonitor,
    };
  } catch {
    return null;
  }
}

/** Every running process name, or null if Windows will not provide a list. */
export function runningProcesses(): RunningProcess[] | null {
  const api = loadBindings();
  if (!api) return null;
  const snapshot = api.processSnapshot(TH32CS_SNAPPROCESS, 0);
  if (!snapshot || Number(snapshot) === -1) return null;

  const result: RunningProcess[] = [];
  try {
    const entry = { dwSize: koffi.sizeof(api.processEntryType as never) };
    if (!api.processFirst(snapshot, entry)) return null;
    do {
      const name = trimNul((entry as { szExeFile?: unknown }).szExeFile);
      const pid = Number((entry as { th32ProcessID?: number }).th32ProcessID ?? 0);
      if (name && pid > 0) result.push({ pid, name });
    } while (api.processNext(snapshot, entry));
    return result;
  } catch {
    return null;
  } finally {
    try {
      api.closeHandle(snapshot);
    } catch {
      // A snapshot handle we cannot close is released when the process exits.
    }
  }
}

/** Total time a process has spent on the CPU, in milliseconds. Null on denial. */
export function processCpuMs(pid: number): number | null {
  const api = loadBindings();
  if (!api || !Number.isInteger(pid) || pid <= 0) return null;
  let handle: unknown = null;
  try {
    handle = api.openProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid);
    if (!handle) return null;
    const creation = {};
    const exit = {};
    const kernel = {};
    const user = {};
    if (!api.processTimes(handle, creation, exit, kernel, user)) return null;
    const ticks = (value: object): bigint => {
      const parts = value as { low?: number; high?: number };
      return (BigInt(parts.high ?? 0) << 32n) | BigInt(parts.low ?? 0);
    };
    const total100ns = ticks(kernel) + ticks(user);
    return Number(total100ns / 10_000n);
  } catch {
    return null;
  } finally {
    if (handle) {
      try {
        api.closeHandle(handle);
      } catch {
        // Nothing useful to do with a handle we cannot close.
      }
    }
  }
}
