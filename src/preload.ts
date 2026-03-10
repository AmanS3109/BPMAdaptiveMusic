import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
    // File operations
    saveFile: (content: string) => ipcRenderer.send('request-save', content),
    openFile: () => ipcRenderer.send('request-open'),

    // Listen for responses from main process
    onSaveSuccess: (callback: (filePath: string) => void) => {
        ipcRenderer.on('save-success', (_event, filePath: string) => callback(filePath));
    },
    onFileOpened: (callback: (content: string) => void) => {
        ipcRenderer.on('open-file-content', (_event, content: string) => callback(content));
    },
    onThemeToggle: (callback: (theme: 'dark' | 'light') => void) => {
        ipcRenderer.on('theme-toggle', (_event, theme: 'dark' | 'light') => callback(theme));
    },

    // Listen for menu triggers
    onTriggerSave: (callback: () => void) => {
        ipcRenderer.on('trigger-save', () => callback());
    },
    onTriggerOpen: (callback: () => void) => {
        ipcRenderer.on('trigger-open', () => callback());
    },

    // Cleanup listeners
    removeAllListeners: (channel: string) => {
        ipcRenderer.removeAllListeners(channel);
    },
});
