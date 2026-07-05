import { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';

const BlogDetails = () => {
    const { id } = useParams();
    const { user } = useContext(AuthContext);
    const [blog, setBlog] = useState(null);
    const [remarks, setRemarks] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchBlog = async () => {
            try {
                const res = await axios.get(`/api/blogs/${id}`);
                setBlog(res.data);
                if (res.data.analyzerRemarks) setRemarks(res.data.analyzerRemarks);
            } catch (error) {
                console.error(error);
                alert('Error fetching blog or unauthorized');
                navigate('/');
            }
        };
        fetchBlog();
    }, [id, navigate]);

    const handleStatusChange = async (newStatus) => {
        try {
            await axios.put(`/api/blogs/${id}/status`, {
                status: newStatus,
                remarks: remarks
            });
            alert(`Blog status updated to ${newStatus}`);
            // Reload blog to see changes (like scores)
            const res = await axios.get(`/api/blogs/${id}`);
            setBlog(res.data);
        } catch (error) {
            console.error(error);
            alert('Error updating status');
        }
    };

    if (!blog) return <div className="loading">Loading...</div>;

    const isAuthor = user && user.id === blog.author?._id;
    const isAnalyzer = user && user.role === 'Blog_Analyzer';
    const isPresident = user && ['President', 'Vice_President'].includes(user.role);

    return (
        <div className="blog-details-container">
            <header className="blog-header" style={{ marginBottom: '2rem' }}>
                <img
                    src={blog.coverImage || 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80'}
                    alt={blog.title}
                    style={{ width: '100%', maxHeight: '400px', objectFit: 'cover', borderRadius: '8px', marginBottom: '2rem' }}
                />
                <h1 style={{ fontSize: '3rem', marginBottom: '1rem', fontFamily: 'serif' }}>{blog.title}</h1>
                <div className="meta" style={{ display: 'flex', gap: '2rem', color: '#666', borderBottom: '1px solid #eee', paddingBottom: '1rem' }}>
                    <span>By <strong>{blog.author?.username}</strong></span>
                    <span>Category: <strong>{blog.category}</strong></span>
                    {blog.publishedAt && <span>Published: {new Date(blog.publishedAt).toLocaleDateString()}</span>}
                </div>
            </header>

            <div className="blog-status-bar" style={{ marginBottom: '2rem', padding: '1rem', background: '#f8f9fa', borderRadius: '4px', borderLeft: '4px solid #333' }}>
                Status: <span className={`status-badge ${blog.status}`} style={{ marginLeft: '0.5rem' }}>{blog.status}</span>
            </div>

            <article className="blog-content">
                {blog.content.split('\n').map((para, i) => <p key={i}>{para}</p>)}
            </article>

            {/* Analysis Section (Visible to Author, Analyzer, President) */}
            {(isAuthor || isAnalyzer || isPresident) && blog.plagiarismScore !== null && (
                <div className="analysis-box">
                    <h3>ML Analysis Report</h3>
                    <p><strong>Plagiarism Score:</strong> {blog.plagiarismScore}%</p>
                    <p><strong>Readability Score:</strong> {blog.readabilityScore}</p>
                    <p className="note">Plagiarism > 20% is flagged. Readability acceptable range: 30-70.</p>
                </div>
            )}

            {/* Remarks Section */}
            {(isAnalyzer || isPresident || (isAuthor && blog.analyzerRemarks)) && (
                <div className="remarks-box">
                    <h3>Reviewer Remarks</h3>
                    {isAnalyzer || isPresident ? (
                        <textarea
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                            placeholder="Add remarks for the author..."
                        />
                    ) : (
                        <p>{blog.analyzerRemarks}</p>
                    )}
                </div>
            )}

            {/* Actions */}
            <div className="actions">
                {/* Author Actions */}
                {isAuthor && blog.status === 'Draft' && (
                    <button onClick={() => handleStatusChange('Submitted')} className="btn-submit">Submit for Review</button>
                )}
                {isAuthor && blog.status === 'Rejected' && (
                    <button onClick={() => navigate(`/edit-blog/${id}`)} className="btn-edit">Edit & Fix</button>
                )}

                {/* Analyzer Actions */}
                {isAnalyzer && blog.status === 'Submitted' && (
                    <button onClick={() => handleStatusChange('Under_Review')} className="btn-review">Start Review</button>
                )}
                {isAnalyzer && blog.status === 'Under_Review' && (
                    <button onClick={() => handleStatusChange('Reviewed')} className="btn-complete-review">Complete Review</button>
                )}

                {/* President Actions */}
                {isPresident && (blog.status === 'Reviewed' || blog.status === 'Under_Review') && (
                    <>
                        <button onClick={() => handleStatusChange('Approved')} className="btn-approve">Approve</button>
                        <button onClick={() => handleStatusChange('Rejected')} className="btn-reject">Reject</button>
                    </>
                )}
                {isPresident && blog.status === 'Approved' && (
                    <button onClick={() => handleStatusChange('Published')} className="btn-publish">Publish</button>
                )}
            </div>
        </div>
    );
};

export default BlogDetails;
