import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { Link, useNavigate } from 'react-router-dom'
import { GoogleIcon } from '../components/icons/Icons'

const Login = () => {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState(null)
    const [localLoading, setLocalLoading] = useState(false)
    const { signIn, signInWithGoogle } = useAuth()
    const navigate = useNavigate()

    const handleLogin = async (e) => {
        e.preventDefault()
        setLocalLoading(true)
        setError(null)
        try {
            const { error } = await signIn({ email, password })
            if (error) throw error
            navigate('/dashboard')
        } catch (error) {
            setError(error.message)
        } finally {
            setLocalLoading(false)
        }
    }

    const handleGoogleLogin = async () => {
        try {
            await signInWithGoogle()
        } catch (error) {
            setError(error.message)
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-card animate-fade-in">
                <div className="auth-header">
                    <div className="auth-brand">
                        <span style={{ color: 'var(--color-accent-primary)' }}>◈</span>
                        <span>Smart Spend</span>
                    </div>
                    <h2>Welcome back</h2>
                    <p>Enter your credentials to access your account</p>
                </div>

                {error && (
                    <div className="error-alert">
                        <span style={{ fontWeight: 'bold' }}>!</span>
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin} className="auth-form">
                    <div className="form-group">
                        <label htmlFor="email">Email address</label>
                        <input
                            id="email"
                            className="form-input"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            placeholder="name@company.com"
                        />
                    </div>
                    <div className="form-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-1)' }}>
                            <label htmlFor="password" style={{ margin: 0 }}>Password</label>
                            <Link to="/forgot-password" style={{ fontSize: 'var(--text-xs)' }}>Forgot password?</Link>
                        </div>
                        <input
                            id="password"
                            className="form-input"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            placeholder="••••••••"
                        />
                    </div>
                    <button type="submit" disabled={localLoading} style={{ width: '100%', marginTop: 'var(--space-2)' }}>
                        {localLoading ? 'Signing in...' : 'Sign in'}
                    </button>
                </form>

                <div className="auth-divider">
                    <span>or continue with</span>
                </div>

                <button onClick={handleGoogleLogin} className="google-btn" type="button">
                    <GoogleIcon size={18} />
                    Google
                </button>

                <p className="form-footer">
                    Don't have an account? <Link to="/register">Create an account</Link>
                </p>
            </div>
        </div>
    )
}

export default Login
