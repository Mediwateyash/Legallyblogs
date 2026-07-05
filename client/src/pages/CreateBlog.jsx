import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const CreateBlog = () => {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [coverImage, setCoverImage] = useState('');
    const [category, setCategory] = useState('Corporate Law');
    const navigate = useNavigate();

    const handleSubmit = async (e, status) => {
        e.preventDefault();
        try {
            await axios.post('/api/blogs', {
                title,
                content,
                category,
                coverImage,
                status // 'Draft' or 'Submitted'
            });
            alert(status === 'Draft' ? 'Draft Saved Successfully!' : 'Blog Submitted for Review!');
            navigate(status === 'Draft' ? '/my-blogs' : '/dashboard');
        } catch (error) {
            console.error('Submission Error:', error);
            let msg = 'Error creating blog';
            if (error.response) {
                if (error.response.data && error.response.data.message) {
                    msg = error.response.data.message;
                } else {
                    msg = `Server Error: ${error.response.status} ${error.response.statusText}`;
                }
            } else if (error.request) {
                msg = 'Network Error: No response from server';
            } else {
                msg = error.message;
            }
            alert(msg);
        }
    };

    return (
        <div className="create-blog-container">
            <h2>Write New Legal Blog</h2>
            <form>
                <div className="form-group">
                    <label>Title</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        maxLength="100"
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Category</label>
                    <select value={category} onChange={(e) => setCategory(e.target.value)}>
                        <option value="Corporate Law">Corporate Law</option>
                        <option value="Criminal Law">Criminal Law</option>
                        <option value="Civil Law">Civil Law</option>
                        <option value="Family Law">Family Law</option>
                        <option value="Constitutional Law">Constitutional Law</option>
                        <option value="International Law">International Law</option>
                        <option value="Other">Other</option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Cover Image URL</label>
                    <input
                        type="text"
                        value={coverImage}
                        onChange={(e) => setCoverImage(e.target.value)}
                        placeholder="https://example.com/image.jpg"
                    />
                    {coverImage && <img src={coverImage} alt="Preview" style={{ width: '100%', maxHeight: '200px', objectFit: 'cover', marginTop: '0.5rem', borderRadius: '4px' }} />}
                </div>

                <div className="form-group">
                    <label>Content</label>
                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        rows="15"
                        required
                    />
                </div>

                <div className="actions" style={{ display: 'flex', gap: '1rem' }}>
                    <button type="button" onClick={(e) => handleSubmit(e, 'Draft')} className="btn-primary" style={{ backgroundColor: '#6c757d' }}>Save Draft</button>
                    <button type="button" onClick={(e) => handleSubmit(e, 'Submitted')} className="btn-primary">Submit for Review</button>
                </div>
            </form>
        </div>
    );
};

export default CreateBlog;
