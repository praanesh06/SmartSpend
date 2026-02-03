import { useState, useEffect } from 'react';
import Header from '../components/dashboard/Header';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import { getProfile, updateProfile, updatePassword, AVATARS } from '../services/profileService';
import { useAuth } from '../auth/AuthContext';
import { UserIcon } from '../components/icons/Icons';
import './Profile.css';

const Profile = () => {
    const { user } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [name, setName] = useState('');
    const [showAvatarPicker, setShowAvatarPicker] = useState(false);
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [message, setMessage] = useState('');

    const [passwordData, setPasswordData] = useState({
        current: '',
        new: '',
        confirm: ''
    });

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            const data = await getProfile();
            setProfile(data);
            setName(data.name);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleProfileUpdate = async (e) => {
        if (e) e.preventDefault();
        try {
            await updateProfile({ ...profile, name });
            setProfile({ ...profile, name });
            showMessage('Profile updated successfully');
        } catch (err) {
            showMessage('Failed to update profile');
        }
    };

    const handleAvatarChange = async (avatarId) => {
        try {
            await updateProfile({ ...profile, avatarId });
            setProfile({ ...profile, avatarId });
            setShowAvatarPicker(false);
            showMessage('Avatar updated');
        } catch (err) {
            showMessage('Failed to update avatar');
        }
    };

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();
        if (passwordData.new !== passwordData.confirm) {
            showMessage('Passwords do not match');
            return;
        }
        try {
            await updatePassword({ currentPassword: passwordData.current, newPassword: passwordData.new });
            setShowPasswordForm(false);
            setPasswordData({ current: '', new: '', confirm: '' });
            showMessage('Password updated successfully');
        } catch (err) {
            showMessage(err.message || 'Failed to update password');
        }
    };

    const showMessage = (msg) => {
        setMessage(msg);
        setTimeout(() => setMessage(''), 3000);
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen" style={{ backgroundColor: 'var(--color-bg-primary)' }}>
            <div className="animate-pulse flex flex-col items-center">
                <div className="w-12 h-12 bg-gray-200 rounded-full mb-4"></div>
                <div className="h-4 w-32 bg-gray-200 rounded"></div>
            </div>
        </div>
    );

    const activeAvatar = AVATARS.find(a => a.id === profile?.avatarId) || AVATARS[0];

    return (
        <div style={{ backgroundColor: 'var(--color-bg-primary)', minHeight: '100vh' }}>
            <div className="dashboard-container">
                <Header
                    userName={profile?.name || user?.email?.split('@')[0]}
                    avatarUrl={activeAvatar?.url}
                />

                <main className="profile-container animate-fade-in">
                    <div className="profile-section">
                        <div className="profile-card">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-8)', marginBottom: 'var(--space-8)' }}>
                                <div style={{ position: 'relative' }}>
                                    <img
                                        src={activeAvatar.url}
                                        alt="Current Avatar"
                                        className="user-avatar"
                                        style={{ width: '100px', height: '100px' }}
                                    />
                                    <button
                                        onClick={() => setShowAvatarPicker(true)}
                                        style={{
                                            position: 'absolute',
                                            bottom: 0,
                                            right: 0,
                                            backgroundColor: 'var(--color-accent-primary)',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '50%',
                                            width: '32px',
                                            height: '32px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer',
                                            boxShadow: 'var(--shadow-md)'
                                        }}
                                    >
                                        ✎
                                    </button>
                                </div>
                                <div>
                                    <h2 style={{ margin: 0, fontSize: 'var(--text-2xl)', fontWeight: 'var(--font-bold)', color: 'var(--color-text-primary)' }}>
                                        {profile?.name || 'User'}
                                    </h2>
                                    <p style={{ margin: 'var(--space-1) 0 0', color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>
                                        {user?.email}
                                    </p>
                                </div>
                            </div>

                            <form onSubmit={handleProfileUpdate} className="profile-info">
                                <Input
                                    label="Full Name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Enter your name"
                                />

                                <div style={{ display: 'flex', gap: 'var(--space-4)', marginTop: 'var(--space-4)' }}>
                                    <button type="submit" disabled={name === profile?.name}>
                                        Save Changes
                                    </button>
                                    <button
                                        type="button"
                                        className="btn-secondary"
                                        onClick={() => setShowPasswordForm(true)}
                                    >
                                        Change Password
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </main>
            </div>

            {/* Avatar Picker Modal */}
            <Modal
                isOpen={showAvatarPicker}
                onClose={() => setShowAvatarPicker(false)}
                title="Choose your avatar"
            >
                <div className="avatar-selection-list">
                    {AVATARS.map(avatar => (
                        <div
                            key={avatar.id}
                            className={`avatar-option ${profile?.avatarId === avatar.id ? 'selected' : ''}`}
                            onClick={() => handleAvatarChange(avatar.id)}
                        >
                            <img src={avatar.url} alt={`Avatar ${avatar.id}`} />
                        </div>
                    ))}
                </div>
            </Modal>

            {/* Password Change Modal */}
            <Modal
                isOpen={showPasswordForm}
                onClose={() => setShowPasswordForm(false)}
                title="Change Password"
            >
                <form onSubmit={handlePasswordUpdate} className="profile-info">
                    <Input
                        label="Current Password"
                        type="password"
                        value={passwordData.current}
                        onChange={(e) => setPasswordData({ ...passwordData, current: e.target.value })}
                        placeholder="••••••••"
                        required
                    />
                    <Input
                        label="New Password"
                        type="password"
                        value={passwordData.new}
                        onChange={(e) => setPasswordData({ ...passwordData, new: e.target.value })}
                        placeholder="••••••••"
                        required
                    />
                    <Input
                        label="Confirm New Password"
                        type="password"
                        value={passwordData.confirm}
                        onChange={(e) => setPasswordData({ ...passwordData, confirm: e.target.value })}
                        placeholder="••••••••"
                        required
                    />
                    <div className="form-actions" style={{ border: 'none', marginTop: 0 }}>
                        <button type="button" className="btn-secondary" onClick={() => setShowPasswordForm(false)}>
                            Cancel
                        </button>
                        <button type="submit">
                            Update Password
                        </button>
                    </div>
                </form>
            </Modal>

            {message && <div className="message-toast">{message}</div>}
        </div>
    );
};

export default Profile;
