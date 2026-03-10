export interface ElectronAPI {
    saveFile: (content: string) => void;
    openFile: () => void;
    onSaveSuccess: (callback: (filePath: string) => void) => void;
    onFileOpened: (callback: (content: string) => void) => void;
    onThemeToggle: (callback: (theme: 'dark' | 'light') => void) => void;
    onTriggerSave: (callback: () => void) => void;
    onTriggerOpen: (callback: () => void) => void;
    removeAllListeners: (channel: string) => void;
}

declare global {
    interface Window {
        electronAPI: ElectronAPI;
    }

    // Electron Forge Vite plugin globals
    const MAIN_WINDOW_VITE_DEV_SERVER_URL: string | undefined;
    const MAIN_WINDOW_VITE_NAME: string;
}
