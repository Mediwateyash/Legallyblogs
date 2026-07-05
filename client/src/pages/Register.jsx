import { useState, useContext } from 'react';
import AuthContext from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Register = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [role, setRole] = useState('Public_User');
    const { register } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            alert('Passwords do not match');
            return;
        }
        try {
            await register(username, email, password, role);
            navigate('/dashboard');
        } catch (error) {
            console.error(error);
            const msg = error.response?.data?.message || error.message || 'Registration failed';
            alert(`Registration Error: ${msg}`);
        }
    };

    return (
        <div className="auth-container" style={{ maxWidth: '600px', margin: '2rem auto' }}>
            <h2 style={{ fontSize: '2rem', borderBottom: '2px solid #333', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'inline-block' }}>Sign Up</h2>

            <div className="rules" style={{ marginBottom: '2rem', fontStyle: 'italic', color: '#555' }}>
                <p>Rules regarding joining this page...........................</p>
                <p>about the interview process and all........................</p>
                <hr style={{ border: 'none', borderBottom: '1px solid #333', margin: '1rem 0' }} />
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <label style={{ width: '150px', fontSize: '1.2rem' }}>Username :</label>
                    <input type="text" placeholder="Enter your Username" value={username} onChange={(e) => setUsername(e.target.value)} required style={{ flex: 1, padding: '0.5rem', border: '2px solid #333' }} />
                </div>

                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <label style={{ width: '150px', fontSize: '1.2rem' }}>Email Id :</label>
                    <input type="email" placeholder="Enter you Email Id" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ flex: 1, padding: '0.5rem', border: '2px solid #333' }} />
                </div>

                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <label style={{ width: '150px', fontSize: '1.2rem' }}>Password :</label>
                    <input type="password" placeholder="Enter Password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ flex: 1, padding: '0.5rem', border: '2px solid #333' }} />
                </div>

                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <label style={{ width: '150px', fontSize: '1.2rem' }}>Confirm Password :</label>
                    <input type="password" placeholder="Re Enter Passsword" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required style={{ flex: 1, padding: '0.5rem', border: '2px solid #333' }} />
                </div>

                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <label style={{ width: '150px', fontSize: '1.2rem' }}>Role :</label>
                    <select value={role} onChange={(e) => setRole(e.target.value)} style={{ flex: 1, padding: '0.5rem', border: '2px solid #333' }}>
                        <option value="Public_User">Public User</option>
                        <option value="Blogger">Blogger</option>
                        <option value="Blog_Analyzer">Blog Analyzer</option>
                        <option value="President">President</option>
                        <option value="Vice_President">Vice President</option>
                        <option value="Informer">Informer</option>
                    </select>
                </div>

                <button type="submit" style={{ alignSelf: 'flex-start', marginLeft: '150px', marginTop: '1rem', backgroundColor: '#000', color: '#fff', padding: '0.5rem 3rem', border: 'none', cursor: 'pointer', fontSize: '1.1rem' }}>Sign Up</button>
            </form>
        </div>
    );
};

export default Register;
