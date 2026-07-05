import { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const MyBlogs = () => {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useContext(AuthContext);

    useEffect(() => {
        const fetchMyBlogs = async () => {
            try {
                const res = await axios.get('/api/blogs/my-blogs');
                setBlogs(res.data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchMyBlogs();
    }, []);

    if (loading) return <div>Loading your blogs...</div>;

    return (
        <div className="my-blogs-container">
            <h2>My Blogs & Drafts</h2>
            {blogs.length === 0 ? (
                <p>You haven't written any blogs yet. <Link to="/create-blog">Write one now!</Link></p>
            ) : (
                <table className="review-table">
                    <thead>
                        <tr>
                            <th>Title</th>
                            <th>Status</th>
                            <th>Date</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {blogs.map(blog => (
                            <tr key={blog._id}>
                                <td>{blog.title}</td>
                                <td><span className={`status-badge ${blog.status}`}>{blog.status}</span></td>
                                <td>{new Date(blog.createdAt).toLocaleDateString()}</td>
                                <td>
                                    <Link to={`/blogs/${blog._id}`} className="btn-review-link">
                                        View
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default MyBlogs;
