import { useAuth } from '../../auth/AuthContext';
import { useNavigate } from 'react-router-dom';
import { LogOutIcon, UserIcon } from '../icons/Icons';

const Header = ({ userName = "Guest", avatarUrl = null }) => {
    const { signOut } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await signOut();
            navigate('/login');
        } catch (error) {
            console.error("Error logging out:", error);
        }
    };

    return (
        <header className="dashboard-header animate-fade-in">
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-8)' }}>
                <div className="app-brand" onClick={() => navigate('/dashboard')}>
                    <span className="brand-icon">◈</span>
                    <span>Smart Spend</span>
                </div>
                <nav style={{ display: 'flex', gap: 'var(--space-2)' }} className="hidden md:flex">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="nav-btn active"
                    >
                        Dashboard
                    </button>
                    <button
                        onClick={() => navigate('/transactions')}
                        className="nav-btn"
                    >
                        Transactions
                    </button>
                </nav>
            </div>
            <div className="user-profile">
                <button
                    onClick={() => navigate('/profile')}
                    className="profile-trigger"
                >
                    <span className="user-name hidden sm:block">{userName}</span>
                    {avatarUrl ? (
                        <img
                            src={avatarUrl}
                            alt="Avatar"
                            className="user-avatar"
                        />
                    ) : (
                        <div className="user-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <UserIcon size={18} className="text-gray-400" />
                        </div>
                    )}
                </button>
                <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--color-border-light)' }}></div>
                <button onClick={handleLogout} className="logout-btn">
                    <LogOutIcon size={16} />
                    <span className="hidden sm:inline">Logout</span>
                </button>
            </div>
        </header>
    );
};

export default Header;
