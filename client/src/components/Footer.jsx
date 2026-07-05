import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="footer" style={{ backgroundColor: '#e8e6df', padding: '3rem 2rem', marginTop: 'auto', borderTop: '1px solid #ccc' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <div className="footer-logo">
                    {/* Placeholder for logo box from wireframe */}
                    <div style={{ width: '100px', height: '100px', border: '1px solid #333', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        Logo
                    </div>
                </div>

                <div className="footer-links" style={{ display: 'flex', gap: '2rem' }}>
                    <Link to="/" style={{ color: '#333', textDecoration: 'none', fontWeight: 'bold' }}>Home</Link>
                    <Link to="/about" style={{ color: '#333', textDecoration: 'none', fontWeight: 'bold' }}>About Us</Link>
                    <Link to="/core-management" style={{ color: '#333', textDecoration: 'none', fontWeight: 'bold' }}>Core Management</Link>
                    <Link to="/bloggers" style={{ color: '#333', textDecoration: 'none', fontWeight: 'bold' }}>Bloggers</Link>
                    <Link to="/create-blog" style={{ color: '#333', textDecoration: 'none', fontWeight: 'bold' }}>Write</Link>
                </div>
            </div>

            <div style={{ marginTop: '2rem', textAlign: 'center', color: '#555' }}>
                <p>Contact Us on: 1234567890</p>
                <p>OR</p>
                <div className="social-icons" style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', marginTop: '1rem', fontSize: '1.5rem' }}>
                    <span>📷</span> {/* Instgram */}
                    <span>✉️</span> {/* Mail */}
                    <span>🐦</span> {/* Twitter */}
                    <span>ln</span> {/* LinkedIn */}
                    <span>fb</span> {/* Facebook */}
                </div>
            </div>
        </footer>
    );
};

export default Footer;
