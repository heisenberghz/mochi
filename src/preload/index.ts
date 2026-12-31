import { contextBridge, ipcRenderer } from 'electron';
import type {
  AgentSessionRecord,
  AppSnapshot,
  BubbleSpec,
  CaptureFrame,
  CaptureRect,
  FocusAction,
  FocusConfig,
  FocusConfigResult,
  InsightsView,
  LookId,
  MochiApi,
  OkResult,
  Point,
  Settings,
  SettingsResult,
  WatchableAgent,
  WellbeingView,
} from '../shared/types';

function onState(cb: (snapshot: AppSnapshot) => void): () => void {
  const listener = (_event: Electron.IpcRendererEvent, snapshot: AppSnapshot): void => {
    cb(snapshot);
  };
  ipcRenderer.on('state:update', listener);
  return () => ipcRenderer.removeListener('state:update', listener);
}

function onBubble(cb: (bubble: BubbleSpec) => void): () => void {
  const listener = (_event: Electron.IpcRendererEvent, bubble: BubbleSpec): void => {
    cb(bubble);
  };
  ipcRenderer.on('pet:bubble', listener);
  return () => ipcRenderer.removeListener('pet:bubble', listener);
}

function onSound(cb: (sound: { kind: 'chime' }) => void): () => void {
  const listener = (_event: Electron.IpcRendererEvent, sound: { kind: 'chime' }): void => {
    cb(sound);
  };
  ipcRenderer.on('pet:sound', listener);
  return () => ipcRenderer.removeListener('pet:sound', listener);
}

function onCaptureFrame(cb: (frame: CaptureFrame) => void): () => void {
  const listener = (_event: Electron.IpcRendererEvent, frame: CaptureFrame): void => {
    cb(frame);
  };
  ipcRenderer.on('capture:frame', listener);
  return () => ipcRenderer.removeListener('capture:frame', listener);
}

function focus(action: FocusAction): Promise<OkResult> {
  switch (action) {
    case 'start':
      return ipcRenderer.invoke('focus:start');
    case 'pause':
      return ipcRenderer.invoke('focus:pause');
    case 'resume':
      return ipcRenderer.invoke('focus:resume');
    case 'skip':
      return ipcRenderer.invoke('focus:skip');
    case 'stop':
      return ipcRenderer.invoke('focus:stop');
  }
}

const api: MochiApi = {
  v: 1,
  bootstrap: () => ipcRenderer.invoke('app:bootstrap') as Promise<AppSnapshot>,
  onState,
  onBubble,
  onSound,
  onCaptureFrame,
  captureCommit: (displayId: number, rect: CaptureRect) =>
    ipcRenderer.invoke('capture:commit', displayId, rect) as Promise<OkResult>,
  captureCancel: () => ipcRenderer.invoke('capture:cancel') as Promise<OkResult>,
  getAgentHistory: () => ipcRenderer.invoke('agent:history') as Promise<AgentSessionRecord[]>,
  setAgentWatch: (source: WatchableAgent, enabled: boolean) =>
    ipcRenderer.invoke('agent:setWatch', source, enabled) as Promise<OkResult>,
  setAgentNotify: (enabled: boolean) =>
    ipcRenderer.invoke('agent:setNotify', enabled) as Promise<OkResult>,
  setAgentExactAlerts: (enabled: boolean) =>
    ipcRenderer.invoke('agent:setExactAlerts', enabled) as Promise<OkResult>,
  ackWelcome: () => ipcRenderer.invoke('app:ackWelcome') as Promise<OkResult>,
  setReducedMotion: (active: boolean) =>
    ipcRenderer.invoke('window:setReducedMotion', active) as Promise<OkResult>,
  setInteractive: (interactive: boolean) =>
    ipcRenderer.invoke('window:setInteractive', interactive) as Promise<OkResult>,
  setBubbleActive: (active: boolean) =>
    ipcRenderer.invoke('window:setBubbleActive', active) as Promise<OkResult>,
  poke: () => ipcRenderer.invoke('pet:poke') as Promise<OkResult>,
  dragStart: (cursor: Point) =>
    ipcRenderer.invoke('pet:dragStart', cursor) as Promise<OkResult>,
  dragEnd: (cursor: Point) =>
    ipcRenderer.invoke('pet:dragEnd', cursor) as Promise<OkResult>,
  contextMenu: (cursor: Point) =>
    ipcRenderer.invoke('pet:contextMenu', cursor) as Promise<OkResult>,
  openDen: () => ipcRenderer.invoke('window:openDen') as Promise<OkResult>,
  openDataFolder: () => ipcRenderer.invoke('app:openDataFolder') as Promise<OkResult>,
  focus,
  updateFocusConfig: (patch: Partial<FocusConfig>) =>
    ipcRenderer.invoke('focus:updateConfig', patch) as Promise<FocusConfigResult>,
  updateSettings: (patch: Partial<Settings>) =>
    ipcRenderer.invoke('settings:update', patch) as Promise<SettingsResult>,
  setLook: (look: LookId) => ipcRenderer.invoke('pet:setLook', look) as Promise<OkResult>,
  setPetVisible: (visible: boolean) =>
    ipcRenderer.invoke('window:setPetVisible', visible) as Promise<OkResult>,
  getInsights: () => ipcRenderer.invoke('insights:get') as Promise<InsightsView>,
  getWellbeing: () => ipcRenderer.invoke('wellbeing:get') as Promise<WellbeingView>,
  setWellbeingEnabled: (enabled: boolean) =>
    ipcRenderer.invoke('wellbeing:setEnabled', enabled) as Promise<OkResult>,
  clearWellbeing: () => ipcRenderer.invoke('wellbeing:clear') as Promise<OkResult>,
  getExportPayload: () => ipcRenderer.invoke('data:exportPayload') as Promise<string>,
  exportData: () =>
    ipcRenderer.invoke('data:exportSave') as Promise<OkResult & { path?: string }>,
  resetData: () => ipcRenderer.invoke('data:reset') as Promise<OkResult>,
  bringHere: () => ipcRenderer.invoke('window:bringHere') as Promise<OkResult>,
};

contextBridge.exposeInMainWorld('mochi', api);
