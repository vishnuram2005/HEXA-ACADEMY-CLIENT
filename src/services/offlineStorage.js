/**
 * Offline Storage Helper — IndexedDB + Cache API for PWA offline access.
 * Allows students to download courses & videos for offline learning.
 */

const DB_NAME = 'HexaAcademyOffline';
const DB_VERSION = 1;
const STORES = {
    COURSES: 'courses',
    MODULES: 'modules',
    PROGRESS: 'progress',
};

/**
 * Open the IndexedDB database.
 */
function openDB() {
    return new Promise((resolve, reject) => {
        if (typeof window === 'undefined') return reject(new Error('Not in browser'));

        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains(STORES.COURSES)) {
                db.createObjectStore(STORES.COURSES, { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains(STORES.MODULES)) {
                const moduleStore = db.createObjectStore(STORES.MODULES, { keyPath: 'id' });
                moduleStore.createIndex('courseId', 'courseId', { unique: false });
            }
            if (!db.objectStoreNames.contains(STORES.PROGRESS)) {
                db.createObjectStore(STORES.PROGRESS, { keyPath: 'id' });
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

/**
 * Save data to a store.
 */
export async function saveOffline(storeName, data) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);

        if (Array.isArray(data)) {
            data.forEach((item) => store.put(item));
        } else {
            store.put(data);
        }

        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}

/**
 * Get data from a store.
 */
export async function getOffline(storeName, key = null) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readonly');
        const store = tx.objectStore(storeName);

        const request = key ? store.get(key) : store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

/**
 * Cache a video/asset URL for offline use via Cache API.
 */
export async function cacheAsset(url) {
    if (typeof window === 'undefined' || !('caches' in window)) return;
    const cache = await caches.open('hexaacademy-assets');
    await cache.add(url);
}

/**
 * Check if the user is online.
 */
export function isOnline() {
    if (typeof window === 'undefined') return true;
    return navigator.onLine;
}

export { STORES };
