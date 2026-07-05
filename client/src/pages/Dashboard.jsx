import { useContext } from 'react';
import AuthContext from '../context/AuthContext';

const Dashboard = () => {
    const { user } = useContext(AuthContext);

    const isStaff = ['President', 'Vice_President', 'Blog_Analyzer', 'Informer'].includes(user?.role);
    const isBlogger = user?.role === 'Blogger';

    return (
        <div className="dashboard" style={{ padding: '2rem' }}>
            <h1>Welcome, {user?.username}</h1>
            <p>Role: <span className="status-badge">{user?.role}</span></p>

            <div className="dashboard-content" style={{ marginTop: '2rem', display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                {isStaff && (
                    <div className="dash-card" style={{ border: '1px solid #333', padding: '1.5rem', width: '250px', cursor: 'pointer' }}>
                        <h3>Pending Reviews</h3>
                        <p>View and review submitted blogs.</p>
                        <a href="/pending-reviews" style={{ display: 'inline-block', marginTop: '1rem', textDecoration: 'underline', fontWeight: 'bold' }}>Go to Reviews &rarr;</a>
                    </div>
                )}

                {isBlogger && (
                    <div className="dash-card" style={{ border: '1px solid #333', padding: '1.5rem', width: '250px', cursor: 'pointer' }}>
                        <h3>My Drafts</h3>
                        <p>Manage your blog posts.</p>
                        <a href="/my-blogs" style={{ display: 'inline-block', marginTop: '1rem', textDecoration: 'underline', fontWeight: 'bold' }}>View Drafts &rarr;</a>
                    </div>
                )}

                {isBlogger && (
                    <div className="dash-card" style={{ border: '1px solid #333', padding: '1.5rem', width: '250px', cursor: 'pointer' }}>
                        <h3>Create New Blog</h3>
                        <p>Write and submit a new article.</p>
                        <a href="/create-blog" style={{ display: 'inline-block', marginTop: '1rem', textDecoration: 'underline', fontWeight: 'bold' }}>Start Writing &rarr;</a>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
