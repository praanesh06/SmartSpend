import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { Link, useNavigate } from 'react-router-dom'

const Register = () => {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState(null)
    const [localLoading, setLocalLoading] = useState(false)
    const { signUp } = useAuth()
    const navigate = useNavigate()

    const handleRegister = async (e) => {
        e.preventDefault()
        setLocalLoading(true)
        setError(null)
        try {
            const { error } = await signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: name,
                    },
                },
            })
            if (error) throw error
            alert('Registration successful! Please check your email for verification link.')
            navigate('/login')
        } catch (error) {
            setError(error.message)
        } finally {
            setLocalLoading(false)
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
                    <h2>Create an account</h2>
                    <p>Start managing your expenses professionally</p>
                </div>

                {error && (
                    <div className="error-alert">
                        <span style={{ fontWeight: 'bold' }}>!</span>
                        {error}
                    </div>
                )}

                <form onSubmit={handleRegister} className="auth-form">
                    <div className="form-group">
                        <label htmlFor="name">Full Name</label>
                        <input
                            id="name"
                            className="form-input"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            placeholder="John Doe"
                        />
                    </div>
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
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            className="form-input"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            placeholder="Create a strong password"
                        />
                    </div>
                    <button type="submit" disabled={localLoading} style={{ width: '100%', marginTop: 'var(--space-2)' }}>
                        {localLoading ? 'Creating account...' : 'Create account'}
                    </button>
                </form>

                <p className="form-footer">
                    Already have an account? <Link to="/login">Sign in</Link>
                </p>
            </div>
        </div>
    )
}

export default Register
