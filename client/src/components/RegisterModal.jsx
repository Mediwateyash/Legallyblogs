import React, { useState, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import TermsBox from './TermsBox';

const RegisterModal = ({ onClose, onSwitchToLogin }) => {
    const [formData, setFormData] = useState({
        username: '',
        userId: '', // Using userId as per original Register logic if needed, or email
        password: '',
        confirmPassword: '',
        role: 'Blogger'
    });
    const [termsAccepted, setTermsAccepted] = useState(false);
    const { login } = useContext(AuthContext);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.password !== formData.confirmPassword) {
            alert("Passwords don't match!");
            return;
        }

        try {
            // Mapping userId to email for backend compatibility if backend expects userId/email
            const payload = {
                username: formData.username,
                email: formData.userId, // reuse userId field for email input
                password: formData.password,
                role: formData.role
            };

            await axios.post('/api/auth/register', payload);
            alert('Registration Successful! Logging in...');
            await login(formData.username, formData.password);
            onClose();
        } catch (error) {
            alert('Registration failed: ' + (error.response?.data?.message || 'Server Error'));
        }
    };

    const isFormValid = formData.username && formData.userId && formData.password &&
        formData.confirmPassword && (formData.password === formData.confirmPassword) && termsAccepted;

    return (
        <div className="modal-overlay" onClick={onClose} style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
            backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)',
            display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
            <div className="auth-modal" onClick={(e) => e.stopPropagation()} style={{
                background: '#fff', padding: '2rem', borderRadius: '12px',
                width: '450px', position: 'relative', boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
            }}>
                <button onClick={onClose} style={{
                    position: 'absolute', top: '10px', right: '15px', background: 'none',
                    border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#555'
                }}>&times;</button>

                <h2 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>Sign Up</h2>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Username</label>
                        <input type="text" name="username" placeholder="Username" onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                        <label>Email Id</label>
                        <input type="email" name="userId" placeholder="Email Address" onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                        <label>Role</label>
                        <select name="role" value={formData.role} onChange={handleChange} required>
                            <option value="Blogger">Blogger</option>
                            <option value="Blog_Analyzer">Blog Analyser</option>
                            <option value="Vice_President">Vice President</option>
                            <option value="President">President</option>
                            <option value="Informer">Informer</option>
                        </select>
                    </div>
                    <div className="form-group" style={{ display: 'flex', gap: '1rem' }}>
                        <div style={{ flex: 1 }}>
                            <label>Password</label>
                            <input type="password" name="password" placeholder="Password" onChange={handleChange} required />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label>Confirm Password</label>
                            <input type="password" name="confirmPassword" placeholder="Confirm" onChange={handleChange} required />
                        </div>
                    </div>

                    <TermsBox onAccept={setTermsAccepted} />

                    <button
                        type="submit"
                        disabled={!isFormValid}
                        className="btn-primary"
                        style={{
                            width: '100%', opacity: isFormValid ? 1 : 0.6,
                            cursor: isFormValid ? 'pointer' : 'not-allowed', marginTop: '1rem'
                        }}
                    >
                        Register
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem' }}>
                    Already have an account? <span onClick={onSwitchToLogin} style={{ color: 'blue', cursor: 'pointer', fontWeight: 'bold' }}>Login</span>
                </div>
            </div>
        </div>
    );
};

export default RegisterModal;
