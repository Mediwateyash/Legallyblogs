import { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Explore = () => {
    // State
    const [blogs, setBlogs] = useState([]);
    const [trendingBlogs, setTrendingBlogs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [page, setPage] = useState(1);

    // Filters & Search
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const [sort, setSort] = useState('Latest');

    // Debounce Search
    const [debouncedSearch, setDebouncedSearch] = useState(search);

    const observer = useRef();

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(search), 500);
        return () => clearTimeout(timer);
    }, [search]);

    // Categories List
    const categories = [
        'All', 'Constitutional Law', 'Criminal Law', 'Political Analysis',
        'Legal Rights', 'Current Affairs', 'Corporate Law', 'Civil Law',
        'Family Law', 'International Law', 'Other'
    ];

    // Fetch Trending Blogs (Sidebar)
    useEffect(() => {
        const fetchTrending = async () => {
            try {
                const res = await axios.get('/api/blogs/explore?sort=Most Viewed&limit=5');
                setTrendingBlogs(res.data);
            } catch (err) {
                console.error('Error fetching trending:', err);
            }
        };
        fetchTrending();
    }, []);

    // Fetch Blogs (Main Feed)
    const fetchBlogs = useCallback(async (reset = false) => {
        if (loading) return;
        setLoading(true);
        try {
            const currentPage = reset ? 1 : page;
            const res = await axios.get('/api/blogs/explore', {
                params: {
                    search: debouncedSearch,
                    category,
                    sort,
                    page: currentPage,
                    limit: 5 // Low limit to test infinite scroll easily
                }
            });

            setBlogs(prev => reset ? res.data : [...prev, ...res.data]);
            setHasMore(res.data.length > 0);
            if (!reset) setPage(prev => prev + 1);
            else setPage(2); // Next page will be 2

        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [debouncedSearch, category, sort]);
    // Note: 'page' and 'loading' excluded from dependency to avoid loop, handled by logic

    // Reset and Fetch on Filter Change
    useEffect(() => {
        fetchBlogs(true);
    }, [debouncedSearch, category, sort]);

    // Infinite Scroll Ref
    const lastBlogElementRef = useCallback(node => {
        if (loading) return;
        if (observer.current) observer.current.disconnect();
        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore) {
                fetchBlogs(false);
            }
        });
        if (node) observer.current.observe(node);
    }, [loading, hasMore, fetchBlogs]);


    return (
        <div className="explore-container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem', display: 'flex', gap: '3rem' }}>

            {/* Main Content: Feed */}
            <div className="feed-section" style={{ flex: 3 }}>
                <h1 style={{ marginBottom: '1.5rem', fontFamily: 'serif', borderBottom: '2px solid #C5A059', display: 'inline-block', paddingBottom: '0.5rem' }}>Explore Legal Insights</h1>

                {/* Search & Filter Bar */}
                <div className="filter-bar" style={{ background: '#f9f9f9', padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
                    <input
                        type="text"
                        placeholder="Search blogs, topics, or authors..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={{ width: '100%', padding: '0.8rem', borderRadius: '6px', border: '1px solid #ddd', marginBottom: '1rem', fontSize: '1rem' }}
                    />

                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid #ddd', cursor: 'pointer', flex: 1 }}
                        >
                            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>

                        <select
                            value={sort}
                            onChange={(e) => setSort(e.target.value)}
                            style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid #ddd', cursor: 'pointer', flex: 1 }}
                        >
                            <option value="Latest">Latest</option>
                            <option value="Most Popular">Most Popular (Likes)</option>
                            <option value="Most Viewed">Most Viewed</option>
                            <option value="Most Commented">Most Commented</option>
                        </select>
                    </div>
                </div>

                {/* Blog List */}
                <div className="blogs-list">
                    {blogs.length === 0 && !loading && <p style={{ textAlign: 'center', color: '#666' }}>No blogs found matching your criteria.</p>}

                    {blogs.map((blog, index) => {
                        if (blogs.length === index + 1) {
                            return (
                                <div ref={lastBlogElementRef} key={blog._id} className="blog-card-horizontal" style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem', background: '#fff', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
                                    <BlogCardContent blog={blog} />
                                </div>
                            );
                        } else {
                            return (
                                <div key={blog._id} className="blog-card-horizontal" style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem', background: '#fff', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
                                    <BlogCardContent blog={blog} />
                                </div>
                            );
                        }
                    })}
                </div>

                {loading && <div style={{ textAlign: 'center', padding: '2rem', color: '#C5A059', fontWeight: 'bold' }}>Loading more insights...</div>}
                {!hasMore && blogs.length > 0 && <div style={{ textAlign: 'center', padding: '2rem', color: '#999' }}>You've reached the end.</div>}
            </div>

            {/* Sidebar: Trending */}
            <div className="sidebar" style={{ flex: 1, display: 'none', flexDirection: 'column', gap: '2rem' }}>
                <style>{` @media (min-width: 900px) { .sidebar { display: flex !important; } } `}</style>

                <div className="trending-box" style={{ background: '#111', color: '#fff', padding: '1.5rem', borderRadius: '12px' }}>
                    <h3 style={{ borderBottom: '1px solid #333', paddingBottom: '1rem', marginBottom: '1.5rem', color: '#C5A059' }}>Trending Now 🔥</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {trendingBlogs.map((blog, i) => (
                            <Link key={blog._id} to={`/blogs/${blog._id}`} style={{ textDecoration: 'none', color: '#fff', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#C5A059' }}>{i + 1}</span>
                                <div>
                                    <h4 style={{ fontSize: '0.95rem', margin: 0, lineHeight: '1.4', color: '#fff' }}>{blog.title}</h4>
                                    <span style={{ fontSize: '0.8rem', color: '#bbb' }}>{blog.views} views</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>

                <div className="ad-box" style={{ background: '#f4f4f4', padding: '2rem', borderRadius: '12px', textAlign: 'center' }}>
                    <h4>Join Our Newsletter</h4>
                    <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '1rem' }}>Get top legal insights weekly.</p>
                    <button style={{ padding: '0.5rem 1rem', background: '#C5A059', color: '#000', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}>Subscribe</button>
                </div>
            </div>

        </div>
    );
};

const BlogCardContent = ({ blog }) => (
    <>
        <div style={{ minWidth: '200px', maxWidth: '200px', height: '140px', borderRadius: '8px', overflow: 'hidden' }}>
            <img src={blog.coverImage || 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80'} alt={blog.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#C5A059', fontWeight: 'bold' }}>{blog.category}</span>
                <Link to={`/blogs/${blog._id}`} style={{ textDecoration: 'none', color: '#222' }}>
                    <h3 style={{ margin: '0.5rem 0', fontFamily: 'serif', fontSize: '1.3rem' }}>{blog.title}</h3>
                </Link>
                <p style={{ fontSize: '0.9rem', color: '#666', margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{blog.content}</p>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: '#999', marginTop: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>👤 {blog.author?.username}</span>
                    <span>• {new Date(blog.publishedAt).toLocaleDateString()}</span>
                </div>
                <div style={{ display: 'flex', gap: '0.8rem' }}>
                    <span>❤️ {blog.likes?.length || 0}</span>
                    <span>💬 {blog.comments?.length || 0}</span>
                </div>
            </div>
        </div>
    </>
);

export default Explore;
