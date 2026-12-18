import api from './api';
import * as storage from './persistence';

let pending: Promise<void> = Promise.resolve();

export function saveTheme(mode: string, userId?: string) {
    const update = pending.catch(() => {}).then(async () => {
        await storage.setItemAsync('theme.' + (userId || 'anonymous'), mode);
        if (userId) await api.patch('/activity', { theme: mode });
    });
    pending = update;
    return update;
}

export function flushThemeUpdates() {
    return pending.catch(() => {});
}
