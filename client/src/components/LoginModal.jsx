import React, { useState, useContext } from 'react';
import AuthContext from '../context/AuthContext';

const LoginModal = ({ onClose, onSwitchToRegister }) => {
    const [formData, setFormData] = useState({ username: '', password: '' });
    const { login } = useContext(AuthContext);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await login(formData.username, formData.password);
            onClose(); // Close modal on success
        } catch (error) {
            alert('Login failed: ' + (error.response?.data?.message || 'Invalid credentials'));
        }
    };

    const isFormValid = formData.username && formData.password;

    return (
        <div className="modal-overlay" onClick={onClose} style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
            backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)',
            display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
            <div className="auth-modal" onClick={(e) => e.stopPropagation()} style={{
                background: '#fff', padding: '2rem', borderRadius: '12px',
                width: '400px', position: 'relative', boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
            }}>
                <button onClick={onClose} style={{
                    position: 'absolute', top: '10px', right: '15px', background: 'none',
                    border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#555'
                }}>&times;</button>

                <h2 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>Login</h2>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Username</label>
                        <input
                            type="text"
                            name="username"
                            placeholder="Enter your Username"
                            value={formData.username}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            name="password"
                            placeholder="Enter your Password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div style={{ textAlign: 'right', marginTop: '-10px', marginBottom: '10px' }}>
                        <a href="#" style={{ fontSize: '0.8rem', color: '#555' }}>Forgot Password?</a>
                    </div>


                    <button
                        type="submit"
                        disabled={!isFormValid}
                        className="btn-primary"
                        style={{
                            width: '100%', opacity: isFormValid ? 1 : 0.6,
                            cursor: isFormValid ? 'pointer' : 'not-allowed', marginTop: '1rem'
                        }}
                    >
                        Login
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem' }}>
                    Don't have an account? <span onClick={onSwitchToRegister} style={{ color: 'blue', cursor: 'pointer', fontWeight: 'bold' }}>Sign Up</span>
                </div>
            </div>
        </div>
    );
};

export default LoginModal;
