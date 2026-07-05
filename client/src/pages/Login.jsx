import { useState, useContext } from 'react';
import AuthContext from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    // Contact Modal State
    const [showContact, setShowContact] = useState(false);
    const [contactData, setContactData] = useState({ name: '', email: '', contactNo: '' });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await login(email, password);
            navigate('/dashboard');
        } catch (error) {
            console.error(error);
            const msg = error.response?.data?.message || 'Invalid credentials';
            alert(msg);
        }
    };

    const handleContactSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/blogs/contact', contactData);
            alert('Request submitted. We will contact you shortly.');
            setShowContact(false);
            setContactData({ name: '', email: '', contactNo: '' });
        } catch (error) {
            alert('Submission failed');
        }
    };

    return (
        <div className="auth-container" style={{ maxWidth: '400px', margin: '2rem auto', border: '1px solid #333', padding: '2rem' }}>
            <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Login</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <input
                    type="email"
                    placeholder="Username/Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={{ padding: '0.8rem', border: '1px solid #333' }}
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    style={{ padding: '0.8rem', border: '1px solid #333' }}
                />

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input
                        type="checkbox"
                        id="rememberMe"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <label htmlFor="rememberMe">Remember me</label>
                    <button type="submit" style={{ marginLeft: 'auto', backgroundColor: '#222', color: '#fff', padding: '0.5rem 2rem', border: 'none', cursor: 'pointer' }}>Sign in</button>
                </div>
            </form>

            <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.9rem' }}>
                Dont have Credentials. <span style={{ textDecoration: 'underline', cursor: 'pointer', fontWeight: 'bold' }} onClick={() => setShowContact(true)}>Contact Us</span>
            </div>

            {/* Contact Modal */}
            {showContact && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
                }}>
                    <div style={{ backgroundColor: '#fff', padding: '2rem', width: '350px', border: '2px solid #000' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                            <h3 style={{ textDecoration: 'underline' }}>Conatct us for the credentials....</h3>
                            <button onClick={() => setShowContact(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
                        </div>

                        <form onSubmit={handleContactSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Name :</label>
                                <input type="text" value={contactData.name} onChange={e => setContactData({ ...contactData, name: e.target.value })} required style={{ width: '100%', padding: '0.5rem', border: '2px solid #000' }} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Email Id :</label>
                                <input type="email" value={contactData.email} onChange={e => setContactData({ ...contactData, email: e.target.value })} required style={{ width: '100%', padding: '0.5rem', border: '2px solid #000' }} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Contact No :</label>
                                <input type="tel" value={contactData.contactNo} onChange={e => setContactData({ ...contactData, contactNo: e.target.value })} required style={{ width: '100%', padding: '0.5rem', border: '2px solid #000' }} />
                            </div>
                            <button type="submit" style={{ alignSelf: 'center', marginTop: '1rem', backgroundColor: '#000', color: '#fff', padding: '0.5rem 3rem', border: 'none', cursor: 'pointer' }}>Submit</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Login;
