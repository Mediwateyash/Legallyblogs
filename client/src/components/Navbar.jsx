import { Link } from 'react-router-dom';
import { useContext, useState } from 'react';
import AuthContext from '../context/AuthContext';
import SearchContext from '../context/SearchContext';
import axios from 'axios';
import LoginModal from './LoginModal';
import RegisterModal from './RegisterModal';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const { setSearchQuery } = useContext(SearchContext);
    const [showSubscribe, setShowSubscribe] = useState(false);
    const [subEmail, setSubEmail] = useState('');
    const [showLogin, setShowLogin] = useState(false);
    const [showRegister, setShowRegister] = useState(false);

    const [showProfileMenu, setShowProfileMenu] = useState(false);

    const handleSubscribe = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/blogs/subscribe', { email: subEmail });
            alert('Subscribed successfully!');
            setShowSubscribe(false);
            setSubEmail('');
        } catch (error) {
            alert(error.response?.data?.message || 'Subscription failed');
        }
    };

    const openLogin = () => { setShowLogin(true); setShowRegister(false); };
    const openRegister = () => { setShowRegister(true); setShowLogin(false); };
    const closeAll = () => { setShowLogin(false); setShowRegister(false); };

    return (
        <>
            <nav className="navbar" style={{ flexDirection: 'column', paddingBottom: '0' }}>
                {/* Main Nav: Logo & Links */}
                <div className="main-nav" style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #333', padding: '0.5rem 2rem' }}>
                    <div className="logo-box" style={{ width: '60px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Link to="/">
                            <img src="/logo.png" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                        </Link>
                    </div>

                    <ul className="nav-links" style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', margin: 0, padding: 0, listStyle: 'none' }}>
                        <li><Link to="/">Home</Link></li>
                        <li><Link to="/explore">Explore</Link></li>
                        <li><Link to="/about">About us</Link></li>
                        <li><Link to="/core-management">Core Management</Link></li>
                        <li><Link to="/bloggers">Bloggers</Link></li>
                        {user?.role === 'Blogger' && <li><Link to="/my-blogs" style={{ fontWeight: 'bold', color: '#C5A059' }}>My Drafts</Link></li>}
                    </ul>
                </div>

                {/* Sub Nav: Search & Actions */}
                <div className="sub-nav" style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 2rem' }}>

                    {/* Search Bar */}
                    <input
                        type="text"
                        placeholder="🔍 Search..."
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{ padding: '0.5rem 1rem', width: '40%', maxWidth: '500px', borderRadius: '30px', border: '1px solid #ddd', fontSize: '1rem' }}
                    />

                    {/* Action Buttons */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>

                        {/* Write / Create Blog Button */}
                        <Link to="/create-blog" style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            background: '#C5A059',
                            color: '#000',
                            padding: '0.4rem 1rem',
                            borderRadius: '20px',
                            fontWeight: 'bold',
                            textDecoration: 'none',
                            fontSize: '0.9rem'
                        }}>
                            <span style={{ fontSize: '1.1rem', lineHeight: '1' }}>+</span> Write
                        </Link>

                        {/* Contact / Expert Chat */}
                        <Link to="/contact" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: '#fff', textDecoration: 'none' }}>
                            <span>💬</span> Chat with Experts
                        </Link>

                        {/* Bell Icon */}
                        <div style={{ cursor: 'pointer', fontSize: '1.2rem' }} onClick={() => setShowSubscribe(!showSubscribe)}>
                            🔔
                        </div>

                        {/* Profile/Auth Dropdown */}
                        <div
                            style={{ position: 'relative', cursor: 'pointer' }}
                            onMouseEnter={() => setShowProfileMenu(true)}
                            onMouseLeave={() => setShowProfileMenu(false)}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem', borderRadius: '50px', border: '1px solid #333' }}>
                                <span style={{ fontSize: '1.2rem' }}>👤</span>
                            </div>

                            {showProfileMenu && (
                                <div className="profile-dropdown" style={{
                                    position: 'absolute',
                                    top: '100%',
                                    right: 0,
                                    backgroundColor: '#111',
                                    border: '1px solid #333',
                                    borderRadius: '8px',
                                    padding: '1rem',
                                    minWidth: '200px',
                                    zIndex: 1000,
                                    boxShadow: '0 4px 15px rgba(0,0,0,0.5)',
                                    color: '#fff',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '0.5rem'
                                }}>

                                    {user ? (
                                        <>
                                            <div style={{ borderBottom: '1px solid #333', paddingBottom: '0.5rem', marginBottom: '0.5rem' }}>
                                                <span style={{ display: 'block', fontWeight: 'bold', color: '#C5A059' }}>{user.username}</span>
                                                <span style={{ fontSize: '0.8rem', color: '#888' }}>{user.email}</span>
                                            </div>

                                            {user.role === 'Blogger' && <Link to="/my-blogs" style={{ color: '#fff', textDecoration: 'none', padding: '0.5rem 0', display: 'block' }}>My Drafts</Link>}
                                            {['President', 'Vice_President', 'Blog_Analyzer'].includes(user.role) && <Link to="/pending-reviews" style={{ color: '#fff', textDecoration: 'none', padding: '0.5rem 0', display: 'block' }}>Reviews</Link>}

                                            <Link to="/dashboard" style={{ color: '#fff', textDecoration: 'none', padding: '0.5rem 0', display: 'block' }}>Dashboard</Link>

                                            <button
                                                onClick={logout}
                                                style={{
                                                    marginTop: '0.5rem',
                                                    padding: '0.5rem',
                                                    width: '100%',
                                                    background: '#C5A059',
                                                    color: '#000',
                                                    border: 'none',
                                                    borderRadius: '4px',
                                                    fontWeight: 'bold',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                Logout
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <button
                                                onClick={openLogin}
                                                style={{
                                                    padding: '0.5rem',
                                                    width: '100%',
                                                    background: 'transparent',
                                                    color: '#fff',
                                                    border: '1px solid #C5A059',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    marginBottom: '0.5rem'
                                                }}
                                                onMouseEnter={(e) => { e.target.style.background = '#C5A059'; e.target.style.color = '#000' }}
                                                onMouseLeave={(e) => { e.target.style.background = 'transparent'; e.target.style.color = '#fff' }}
                                            >
                                                Login
                                            </button>
                                            <button
                                                onClick={openRegister}
                                                style={{
                                                    padding: '0.5rem',
                                                    width: '100%',
                                                    background: '#C5A059',
                                                    color: '#000',
                                                    border: 'none',
                                                    borderRadius: '4px',
                                                    fontWeight: 'bold',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                Sign Up
                                            </button>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Subscribe Modal */}
                {showSubscribe && (
                    <div className="subscribe-modal" style={{
                        position: 'absolute',
                        top: '150px',
                        right: '2rem',
                        backgroundColor: '#fff',
                        border: '1px solid #333',
                        padding: '1rem',
                        width: '300px',
                        zIndex: 1000,
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                    }}>
                        <h3 style={{ borderBottom: '1px solid #333', paddingBottom: '0.5rem', marginBottom: '1rem' }}>Subscribe</h3>
                        <p style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>Enter Your mail address to receive notification about new bloggs. and stay updated...</p>
                        <form onSubmit={handleSubscribe}>
                            <input
                                type="email"
                                placeholder="Email Id"
                                value={subEmail}
                                onChange={(e) => setSubEmail(e.target.value)}
                                required
                                style={{ width: '100%', padding: '0.5rem', marginBottom: '1rem', border: '1px solid #333' }}
                            />
                            <button type="submit" style={{ width: '100%', padding: '0.5rem', backgroundColor: '#222', color: '#fff', border: 'none', cursor: 'pointer' }}>Submit</button>
                        </form>
                    </div>
                )}
            </nav>

            {/* Auth Modals */}
            {showLogin && <LoginModal onClose={closeAll} onSwitchToRegister={openRegister} />}
            {showRegister && <RegisterModal onClose={closeAll} onSwitchToLogin={openLogin} />}
        </>
    );
};

export default Navbar;
