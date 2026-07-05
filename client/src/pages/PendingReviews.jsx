import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const PendingReviews = () => {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPending = async () => {
            try {
                const res = await axios.get('/api/blogs/pending');
                setBlogs(res.data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchPending();
    }, []);

    if (loading) return <div>Loading Pending Reviews...</div>;

    return (
        <div className="pending-reviews-container" style={{ padding: '2rem' }}>
            <h2 style={{ borderBottom: '2px solid #C5A059', paddingBottom: '0.5rem', marginBottom: '2rem' }}>Pending Reviews Dashboard</h2>

            {blogs.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem', backgroundColor: '#f9f9f9' }}>
                    <h3>No blogs pending review.</h3>
                    <p>Good job! All submissions are handled.</p>
                </div>
            ) : (
                <div style={{ overflowX: 'auto' }}>
                    <table className="review-table" style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#2C1810', color: '#F5F5DC' }}>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Title</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Author</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Current Status</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {blogs.map(blog => (
                                <tr key={blog._id} style={{ borderBottom: '1px solid #ddd' }}>
                                    <td style={{ padding: '1rem', fontWeight: 'bold' }}>{blog.title}</td>
                                    <td style={{ padding: '1rem' }}>{blog.author?.username} <br /><small>({blog.author?.role})</small></td>
                                    <td style={{ padding: '1rem' }}>
                                        <span className={`status-badge ${blog.status}`} style={{ padding: '0.3rem 0.6rem', background: '#e0e0e0', borderRadius: '4px' }}>
                                            {blog.status.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <Link to={`/blogs/${blog._id}`} className="btn-review-link" style={{
                                            backgroundColor: '#C5A059', color: '#fff', padding: '0.5rem 1rem', textDecoration: 'none', borderRadius: '4px'
                                        }}>
                                            Review / Action &rarr;
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default PendingReviews;
