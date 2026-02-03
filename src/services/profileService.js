// Mock avatars
export const AVATARS = [
    { id: 1, url: "https://api.dicebear.com/7.x/personas/svg?seed=Felix" },
    { id: 2, url: "https://api.dicebear.com/7.x/personas/svg?seed=Aneka" },
    { id: 3, url: "https://api.dicebear.com/7.x/personas/svg?seed=Luna" },
    { id: 4, url: "https://api.dicebear.com/7.x/personas/svg?seed=Max" },
    { id: 5, url: "https://api.dicebear.com/7.x/personas/svg?seed=Bella" },
    { id: 6, url: "https://api.dicebear.com/7.x/personas/svg?seed=Charlie" }
];

// Default profile data
const defaultProfile = {
    name: "John Doe",
    email: "john@example.com",
    avatarId: 1,
    createdAt: "2024-01-15"
};

// Get profile from localStorage or return default
const getStoredProfile = () => {
    try {
        const stored = localStorage.getItem('userProfile');
        return stored ? JSON.parse(stored) : { ...defaultProfile };
    } catch (err) {
        return { ...defaultProfile };
    }
};

// Save profile to localStorage
const saveToStorage = (profile) => {
    try {
        localStorage.setItem('userProfile', JSON.stringify(profile));
    } catch (err) {
        console.error('Failed to save profile:', err);
    }
};

export const getProfile = async () => {
    return new Promise((resolve) => {
        setTimeout(() => resolve(getStoredProfile()), 100);
    });
};

export const updateProfile = async (data) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            saveToStorage(data);
            resolve(data);
        }, 100);
    });
};

export const updatePassword = async (passwordData) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (passwordData.currentPassword === "wrong") {
                reject({ message: "Current password is incorrect" });
            } else {
                resolve({ success: true });
            }
        }, 100);
    });
};
