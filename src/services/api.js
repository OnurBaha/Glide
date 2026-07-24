import defaultDb from '../../db.json';

export const BASE_URL = '/api';

const CACHE_KEY = 'glide_db_backup_v4';
const QUEUE_KEY = 'glide_offline_queue';

const getLocalDb = () => {
    const saved = localStorage.getItem(CACHE_KEY);
    if (!saved) {
        localStorage.setItem(CACHE_KEY, JSON.stringify(defaultDb));
        return defaultDb;
    }
    try {
        const parsed = JSON.parse(saved);
        if (!parsed.projects || parsed.projects.length === 0) {
            localStorage.setItem(CACHE_KEY, JSON.stringify(defaultDb));
            return defaultDb;
        }
        return parsed;
    } catch {
        localStorage.setItem(CACHE_KEY, JSON.stringify(defaultDb));
        return defaultDb;
    }
};

const saveLocalDb = (db) => {
    localStorage.setItem(CACHE_KEY, JSON.stringify(db));
};

const getQueue = () => {
    try { return JSON.parse(localStorage.getItem(QUEUE_KEY)) || []; } 
    catch { return []; }
};

const saveQueue = (queue) => {
    try { localStorage.setItem(QUEUE_KEY, JSON.stringify(queue)); } 
    catch (e) { console.error('Queue limit exceeded', e); }
};

export const syncPendingQueue = async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;

    const queue = getQueue();
    if (queue.length === 0) return;

    console.log(`[Offline Sync] Kuyruktaki ${queue.length} işlem sunucuya gönderiliyor...`);
    const remainingQueue = [];
    
    for (const item of queue) {
        try {
            const response = await fetch(item.url, {
                ...item.options,
                headers: { 'Content-Type': 'application/json', ...item.options?.headers }
            });
            if (!response.ok && response.status >= 500) {
                remainingQueue.push(item);
            }
        } catch (err) {
            remainingQueue.push(item);
        }
    }

    saveQueue(remainingQueue);
};

if (typeof window !== 'undefined') {
    window.addEventListener('online', syncPendingQueue);
    setTimeout(syncPendingQueue, 2000);
}

const executeLocalBackup = (endpoint, options) => {
    const db = getLocalDb();
    const urlObj = new URL(endpoint.startsWith('http') ? endpoint : `http://mock${BASE_URL}${endpoint}`);
    const pathParts = urlObj.pathname.replace(BASE_URL, '').split('/').filter(Boolean);
    
    const collectionName = pathParts[0];
    const id = pathParts[1];
    const method = options.method || 'GET';

    if (!collectionName) return Object.keys(db);
    if (!(collectionName in db)) return method === 'GET' ? (id ? null : []) : null;

    let collection = db[collectionName];
    const isArray = Array.isArray(collection);

    if (method === 'GET') {
        if (id && isArray) {
            const item = collection.find(i => String(i.id) === String(id));
            if (!item) throw new Error('Not found in local cache');
            return item;
        }
        if (isArray) {
            let data = [...collection];
            urlObj.searchParams.forEach((val, key) => {
                data = data.filter(item => String(item[key]) === String(val));
            });
            return data;
        }
        return collection;
    }

    if (method === 'POST') {
        const body = JSON.parse(options.body);
        const newItem = { id: String(Date.now()), ...body };
        db[collectionName].push(newItem);
        saveLocalDb(db);
        return newItem;
    }

    if (method === 'PUT' || method === 'PATCH') {
        const body = JSON.parse(options.body);
        if (isArray) {
            const index = collection.findIndex(i => String(i.id) === String(id));
            if (index !== -1) {
                db[collectionName][index] = method === 'PUT' ? { id, ...body } : { ...collection[index], ...body };
                saveLocalDb(db);
                return db[collectionName][index];
            }
        } else {
            db[collectionName] = method === 'PUT' ? { ...body } : { ...collection, ...body };
            saveLocalDb(db);
            return db[collectionName];
        }
    }

    if (method === 'DELETE') {
        if (isArray) {
            const index = collection.findIndex(i => String(i.id) === String(id));
            if (index !== -1) {
                const [deleted] = db[collectionName].splice(index, 1);
                saveLocalDb(db);
                return deleted;
            }
        }
    }
    
    throw new Error('Unsupported local operation');
};

const executeRollback = (endpoint, method, id, originalData) => {
    if (method === 'POST') return; 
    
    const db = getLocalDb();
    const urlObj = new URL(endpoint.startsWith('http') ? endpoint : `http://mock${BASE_URL}${endpoint}`);
    const pathParts = urlObj.pathname.replace(BASE_URL, '').split('/').filter(Boolean);
    const collectionName = pathParts[0];

    if (!collectionName || !(collectionName in db)) return;

    if (method === 'DELETE' && originalData) {
        db[collectionName].push(originalData);
    } else if (method === 'PATCH' || method === 'PUT') {
        if (Array.isArray(db[collectionName])) {
            const index = db[collectionName].findIndex(i => String(i.id) === String(id));
            if (index !== -1) db[collectionName][index] = originalData;
        } else {
            db[collectionName] = originalData;
        }
    }
    saveLocalDb(db);
    console.warn(`[Rollback] ${method} işlemi API'de başarısız olduğu için geri alındı.`);
};

export const apiFetch = async (endpoint, options = {}) => {
    const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;
    const method = options.method || 'GET';
    const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
    if (isOffline) {
        if (method !== 'GET') {
            const queue = getQueue();
            queue.push({ url, options });
            saveQueue(queue);
            console.info(`[Queue] Çevrimdışı mod: İşlem kuyruğa alındı.`);
            return executeLocalBackup(endpoint, options);
        }
    }

    let originalDataForRollback = null;
    let mockResult = null;
    
    if (method !== 'GET') {
        try {
            if (method === 'DELETE' || method === 'PATCH' || method === 'PUT') {
                originalDataForRollback = executeLocalBackup(endpoint, { method: 'GET' }); 
            }
            mockResult = executeLocalBackup(endpoint, options); 
        } catch(e) {}
    }

    try {
        const response = await fetch(url, { 
            ...options, 
            headers: { 'Content-Type': 'application/json', ...options.headers } 
        });
        
        if (!response.ok) throw new Error(`Sunucu Hatası: ${response.status}`);

        const data = await response.json();
        
        if (method === 'GET') {
            try { executeLocalBackup(endpoint, { ...options, method: 'PATCH', body: JSON.stringify(data) }); } catch(e) {}
        }
        
        return method === 'GET' ? data : (data || mockResult);
        
    } catch (error) {
        try {
            const backup = executeLocalBackup(endpoint, options);
            if (backup !== undefined && backup !== null) {
                return backup;
            }
        } catch (e) {}

        if (method === 'POST') {
            const queue = getQueue();
            queue.push({ url, options });
            saveQueue(queue);
            return mockResult || {};
        } else if (method === 'DELETE' || method === 'PATCH' || method === 'PUT') {
            const pathParts = new URL(url).pathname.replace(BASE_URL, '').split('/').filter(Boolean);
            executeRollback(endpoint, method, pathParts[1], originalDataForRollback);
            throw error;
        }
        
        return [];
    }
};
