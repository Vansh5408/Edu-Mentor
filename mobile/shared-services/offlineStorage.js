
const memoryStore = {};

export const setAuthToken = async (token) => {
    memoryStore['auth_token'] = token;
};

export const getAuthToken = async () => {
    return memoryStore['auth_token'];
};

export const clearAuthData = async () => {
    delete memoryStore['auth_token'];
    delete memoryStore['user_profile'];
};

export const saveOfflineData = async (key, data) => {
    memoryStore[key] = JSON.stringify(data);
};

export const getOfflineData = async (key) => {
    const data = memoryStore[key];
    return data ? JSON.parse(data) : null;
};

export const enqueueMutation = async (mutation) => {
    const queue = (await getOfflineData('sync_queue')) || [];
    queue.push(mutation);
    await saveOfflineData('sync_queue', queue);
};
