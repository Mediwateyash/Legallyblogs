import { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import SearchContext from '../context/SearchContext';
import AuthContext from '../context/AuthContext';

const Home = () => {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const { searchQuery } = useContext(SearchContext);
    const { user } = useContext(AuthContext);

    // Animated Counter State
    const [counts, setCounts] = useState({ blogs: 0, distinctAuthors: 0, analysts: 0 });
    const [showCategories, setShowCategories] = useState(false);

    useEffect(() => {
        const fetchBlogs = async () => {
            try {
                const res = await axios.get('/api/blogs');
                setBlogs(res.data);
            } catch (error) {
                console.error('Error fetching blogs:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchBlogs();
    }, []);

    // Custom Counter Hook Logic
    useEffect(() => {
        const duration = 2000; // 2 seconds
        const steps = 60;
        const intervalTime = duration / steps;

        const targets = { blogs: 40, distinctAuthors: 25, analysts: 50 }; // Hardcoded targets as requested

        let timer;
        let currentStep = 0;

        timer = setInterval(() => {
            currentStep++;
            setCounts({
                blogs: Math.min(Math.floor((targets.blogs / steps) * currentStep), targets.blogs),
                distinctAuthors: Math.min(Math.floor((targets.distinctAuthors / steps) * currentStep), targets.distinctAuthors),
                analysts: Math.min(Math.floor((targets.analysts / steps) * currentStep), targets.analysts)
            });

            if (currentStep >= steps) clearInterval(timer);
        }, intervalTime);

        return () => clearInterval(timer);
    }, []);

    const filteredBlogs = blogs.filter(blog =>
        blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        blog.author?.username.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const featuredBlogs = blogs.filter(b => b.status === 'Published').slice(0, 3); // Top 3 for slider/featured

    const categories = [
        { name: 'Constitutional Law', icon: '⚖️', img: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80' },
        { name: 'Criminal Law', icon: '🚔', img: 'https://images.unsplash.com/photo-1589578527966-fdac0f44566c?auto=format&fit=crop&q=80' },
        { name: 'Political Analysis', icon: '🗳️', img: 'https://images.unsplash.com/photo-1529101091760-6149d4c81b22?auto=format&fit=crop&q=80' },
        { name: 'Legal Rights', icon: '🛡️', img: 'https://images.unsplash.com/photo-1436450412740-6b988f486c6b?auto=format&fit=crop&q=80' },
        { name: 'Current Affairs', icon: '📢', img: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80' },
        { name: 'Corporate Law', icon: '🏢', img: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80' },
        { name: 'Civil Law', icon: '📜', img: 'https://images.unsplash.com/photo-1589391886645-d51941baf7fb?auto=format&fit=crop&q=80' },
        { name: 'Family Law', icon: '👨‍👩‍👧', img: 'https://images.unsplash.com/photo-1633613286991-611fe299c4be?auto=format&fit=crop&q=80' },
        { name: 'International Law', icon: '🌐', img: 'https://images.unsplash.com/photo-1526304640152-d4619684e484?auto=format&fit=crop&q=80' },
        { name: 'Other', icon: '🔖', img: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&q=80' }
    ];

    const handleLike = async (id) => {
        try {
            const res = await axios.put(`/api/blogs/${id}/like`);
            setBlogs(blogs.map(b => b._id === id ? { ...b, likes: res.data.likes, dislikes: res.data.dislikes } : b));
        } catch (err) { console.error(err); }
    };

    const handleDislike = async (id) => {
        try {
            const res = await axios.put(`/api/blogs/${id}/dislike`);
            setBlogs(blogs.map(b => b._id === id ? { ...b, likes: res.data.likes, dislikes: res.data.dislikes } : b));
        } catch (err) { console.error(err); }
    };

    const incrementView = async (id) => {
        try {
            await axios.put(`/api/blogs/${id}/view`);
            setBlogs(blogs.map(b => b._id === id ? { ...b, views: (b.views || 0) + 1 } : b));
        } catch (err) { console.error(err); }
    };

    if (loading) return <div className="loading" style={{ textAlign: 'center', padding: '2rem' }}>Loading Legal Insights...</div>;

    return (
        <div className="home-container">
            {/* 1. Hero Section */}
            <section className="hero-section" style={{
                background: 'linear-gradient(rgba(0,0,0,0.8), rgba(0,0,0,0.9)), url("https://images.unsplash.com/photo-1505664194779-8beaceb93744?auto=format&fit=crop&q=80")',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                color: '#fff',
                textAlign: 'center',
                padding: '6rem 2rem',
                borderRadius: '0 0 50% 50% / 20px',
                boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
            }}>
                <h1 style={{ fontSize: '3.5rem', marginBottom: '1.5rem', fontFamily: 'serif', textShadow: '2px 2px 4px #000', color: '#fff' }}>Simplifying Law, Politics, and Society for Everyone</h1>
                <p style={{ fontSize: '1.3rem', marginBottom: '2.5rem', maxWidth: '800px', margin: '0 auto 2.5rem auto', textShadow: '1px 1px 2px #000' }}>
                    Access verified, unbiased, and simplified legal insights reviewed by experts.
                </p>
                <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
                    <a href="#featured" style={{ padding: '1rem 2.5rem', background: '#C5A059', color: '#000', borderRadius: '30px', fontWeight: 'bold', textDecoration: 'none', boxShadow: '0 4px 15px rgba(197, 160, 89, 0.4)' }}>Explore Blogs</a>
                    {user ? (
                        <Link to="/create-blog" style={{ padding: '1rem 2.5rem', background: 'transparent', border: '2px solid #C5A059', color: '#C5A059', borderRadius: '30px', fontWeight: 'bold', textDecoration: 'none' }}>Start Writing</Link>
                    ) : (
                        <button onClick={() => alert('Please Login to Start Writing')} style={{ padding: '1rem 2.5rem', background: 'transparent', border: '2px solid #C5A059', color: '#C5A059', borderRadius: '30px', fontWeight: 'bold', cursor: 'pointer' }}>Start Writing</button>
                    )}
                </div>
            </section>

            {/* 2. Credibility Section */}
            <section className="credibility-section" style={{ padding: '4rem 2rem', textAlign: 'center', background: '#fff' }}>
                <h3 style={{ marginBottom: '3rem', color: '#333', letterSpacing: '2px' }}>TRUSTED PLATFORM</h3>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '5rem', flexWrap: 'wrap' }}>
                    <div className="cred-item">
                        <div style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#C5A059' }}>⚖️</div>
                        <h4 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>Verified Experts</h4>
                        <p style={{ fontSize: '0.9rem', color: '#666' }}>Content reviewed by Analysts</p>
                    </div>
                    <div className="cred-item">
                        <div style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#C5A059' }}>✅</div>
                        <h4 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>Fact-Checked</h4>
                        <p style={{ fontSize: '0.9rem', color: '#666' }}>Ensuring accuracy & truth</p>
                    </div>
                    <div className="cred-item">
                        <div style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#C5A059' }}>🛡️</div>
                        <h4 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>Plagiarism Free</h4>
                        <p style={{ fontSize: '0.9rem', color: '#666' }}>Original unique insights</p>
                    </div>
                </div>
            </section>

            {/* 5. Animated Counters */}
            <section className="stats-section" style={{ background: '#0a0a0a', color: '#fff', padding: '4rem 2rem', textAlign: 'center' }}>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '6rem', flexWrap: 'wrap' }}>
                    <div>
                        <h2 style={{ fontSize: '3.5rem', color: '#C5A059', marginBottom: '0.5rem' }}>{counts.blogs}+</h2>
                        <p style={{ letterSpacing: '1px', textTransform: 'uppercase', fontSize: '0.9rem' }}>Blogs Published</p>
                    </div>
                    <div>
                        <h2 style={{ fontSize: '3.5rem', color: '#C5A059', marginBottom: '0.5rem' }}>{counts.distinctAuthors}+</h2>
                        <p style={{ letterSpacing: '1px', textTransform: 'uppercase', fontSize: '0.9rem' }}>Verified Bloggers</p>
                    </div>
                    <div>
                        <h2 style={{ fontSize: '3.5rem', color: '#C5A059', marginBottom: '0.5rem' }}>{counts.analysts}+</h2>
                        <p style={{ letterSpacing: '1px', textTransform: 'uppercase', fontSize: '0.9rem' }}>Legal Analysts</p>
                    </div>
                </div>
            </section>

            {/* 3. Featured Blogs (Slider/Grid) */}
            <section id="featured" className="featured-section" style={{ padding: '5rem 2rem', maxWidth: '1400px', margin: '0 auto' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '1rem', fontFamily: 'serif', fontSize: '2.5rem' }}>Featured Insights</h2>
                <p style={{ textAlign: 'center', marginBottom: '3rem', color: '#666' }}>Handpicked top stories for you</p>
                <div className="blog-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '2.5rem' }}>
                    {featuredBlogs.map(blog => (
                        <div key={blog._id} className="blog-card" style={{
                            background: '#fff', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.08)', transition: 'transform 0.3s', display: 'flex', flexDirection: 'column'
                        }}>
                            <div className="card-image" style={{ height: '240px', overflow: 'hidden', position: 'relative' }}>
                                <img src={blog.coverImage || 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80'}
                                    alt={blog.title} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s' }}
                                    onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                                    onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                                />
                                <span style={{ position: 'absolute', top: '1rem', right: '1rem', background: '#000', color: '#C5A059', padding: '0.4rem 1rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                    {blog.category}
                                </span>
                            </div>
                            <div className="card-content" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <div style={{ width: '30px', height: '30px', background: '#eee', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>👤</div>
                                        <span style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>{blog.author?.username}</span>
                                    </div>
                                    <span style={{ fontSize: '0.85rem', color: '#888' }}>{new Date(blog.publishedAt).toLocaleDateString()}</span>
                                </div>

                                <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', lineHeight: '1.4', fontFamily: 'serif', fontWeight: 'bold' }}>
                                    <Link to={`/blogs/${blog._id}`} style={{ color: '#000', textDecoration: 'none' }} onClick={() => incrementView(blog._id)}>{blog.title}</Link>
                                </h3>

                                <p style={{ color: '#555', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '1.5rem', flex: 1 }}>
                                    {blog.content.substring(0, 120)}...
                                </p>

                                <div className="tags" style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                                    <span style={{ background: '#f4f4f4', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', color: '#666' }}>#Law</span>
                                    <span style={{ background: '#f4f4f4', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', color: '#666' }}>#Rights</span>
                                    <span style={{ background: '#f4f4f4', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', color: '#666' }}>#{blog.category.split(' ')[0]}</span>
                                </div>

                                <div style={{ borderTop: '1px solid #eee', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', gap: '1rem', color: '#888', fontSize: '0.9rem' }}>
                                        <span>❤️ {blog.likes?.length}</span>
                                        <span>💬 {blog.comments?.length}</span>
                                        <span>👁️ {blog.views}</span>
                                    </div>
                                    <Link to={`/blogs/${blog._id}`} style={{ color: '#C5A059', fontWeight: 'bold', textDecoration: 'none', borderBottom: '2px solid #C5A059' }} onClick={() => incrementView(blog._id)}>READ MORE</Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* 4. Latest & Trending Rows (Netflix Style) */}
            <div className="netflix-rows" style={{ padding: '0 0 3rem 0', background: '#fafafa' }}>
                {/* Row 1: Latest Blogs */}
                <section className="category-row" style={{ padding: '2rem 0 2rem 5%', borderBottom: '1px solid #eee' }}>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#333', fontFamily: 'sans-serif', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                        <span style={{ fontSize: '1.5rem' }}>🆕</span> Latest Uploads
                    </h3>
                    <div className="row-scroll" style={{ display: 'flex', overflowX: 'auto', gap: '1.5rem', paddingBottom: '1.5rem', scrollBehavior: 'smooth', scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                        <style>{` .row-scroll::-webkit-scrollbar { display: none; } `}</style>
                        {[...blogs].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt)).slice(0, 10).map(blog => (
                            <div key={blog._id} className="blog-card-netflix" style={{
                                minWidth: '280px', maxWidth: '280px', background: '#fff', borderRadius: '8px', overflow: 'hidden', flexShrink: 0, transition: 'transform 0.3s ease, box-shadow 0.3s ease', cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', border: '1px solid #eee'
                            }}
                                onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 10px 20px rgba(0,0,0,0.12)'; }}
                                onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)'; }}
                            >
                                <div style={{ height: '160px', overflow: 'hidden' }}>
                                    <img src={blog.coverImage || 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80'} alt={blog.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </div>
                                <div style={{ padding: '1rem' }}>
                                    <h4 style={{ color: '#222', fontSize: '1.1rem', margin: '0 0 0.5rem 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontFamily: 'serif' }}>
                                        <Link to={`/blogs/${blog._id}`} onClick={() => incrementView(blog._id)} style={{ color: '#222', textDecoration: 'none' }}>{blog.title}</Link>
                                    </h4>
                                    <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: '#999' }}>
                                        <span>{new Date(blog.publishedAt).toLocaleDateString()}</span>
                                        <span style={{ color: '#C5A059', fontWeight: 'bold' }}>Read &rarr;</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Row 2: Trending/Most Read */}
                <section className="category-row" style={{ padding: '2rem 0 2rem 5%', borderBottom: '1px solid #eee' }}>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#333', fontFamily: 'sans-serif', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                        <span style={{ fontSize: '1.5rem' }}>🔥</span> Trending Now
                    </h3>
                    <div className="row-scroll" style={{ display: 'flex', overflowX: 'auto', gap: '1.5rem', paddingBottom: '1.5rem', scrollBehavior: 'smooth', scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                        {[...blogs].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 10).map(blog => (
                            <div key={blog._id} className="blog-card-netflix" style={{
                                minWidth: '280px', maxWidth: '280px', background: '#fff', borderRadius: '8px', overflow: 'hidden', flexShrink: 0, transition: 'transform 0.3s ease, box-shadow 0.3s ease', cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', border: '1px solid #eee'
                            }}
                                onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 10px 20px rgba(0,0,0,0.12)'; }}
                                onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)'; }}
                            >
                                <div style={{ height: '160px', overflow: 'hidden' }}>
                                    <img src={blog.coverImage || 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80'} alt={blog.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </div>
                                <div style={{ padding: '1rem' }}>
                                    <h4 style={{ color: '#222', fontSize: '1.1rem', margin: '0 0 0.5rem 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontFamily: 'serif' }}>
                                        <Link to={`/blogs/${blog._id}`} onClick={() => incrementView(blog._id)} style={{ color: '#222', textDecoration: 'none' }}>{blog.title}</Link>
                                    </h4>
                                    <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: '#999' }}>
                                        <span>👁️ {blog.views} views</span>
                                        <span style={{ color: '#C5A059', fontWeight: 'bold' }}>Read &rarr;</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            {/* 5. Collapsible Categories Grid (Premium) */}
            <section className="categories-section" style={{ padding: '2rem 2rem 5rem 2rem', background: '#111', textAlign: 'center' }}>
                <h2 style={{ color: '#fff', marginBottom: '1.5rem', fontFamily: 'serif' }}>Browse by Topic</h2>
                <div className="fade-in-up" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.5rem', maxWidth: '1200px', margin: '0 auto 3rem auto', animation: 'fadeIn 0.5s ease-in' }}>
                    <style>{` @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } } `}</style>
                    {(showCategories ? categories : categories.slice(0, 5)).map((cat, i) => (
                        <div key={i} className="cat-card-premium" style={{
                            position: 'relative',
                            height: '250px',
                            borderRadius: '8px',
                            overflow: 'hidden',
                            cursor: 'pointer',
                            boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
                            transition: 'transform 0.3s ease'
                        }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'scale(1.05)';
                                e.currentTarget.querySelector('.overlay').style.opacity = '1';
                                e.currentTarget.querySelector('.bg-img').style.transform = 'scale(1.1)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'scale(1)';
                                e.currentTarget.querySelector('.overlay').style.opacity = '0';
                                e.currentTarget.querySelector('.bg-img').style.transform = 'scale(1)';
                            }}
                            onClick={() => alert(`Exploring ${cat.name}`)}
                        >
                            {/* Background Image */}
                            <div className="bg-img" style={{
                                width: '100%', height: '100%',
                                backgroundImage: `url(${cat.img})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                transition: 'transform 0.5s ease'
                            }}></div>

                            {/* Default Label (Always Visible) */}
                            <div style={{
                                position: 'absolute', bottom: '0', left: '0', right: '0',
                                padding: '1rem',
                                background: 'linear-gradient(transparent, rgba(0,0,0,0.9))',
                                color: '#fff',
                                textAlign: 'left'
                            }}>
                                <h4 style={{ margin: 0, fontSize: '1.1rem', textShadow: '2px 2px 4px #000', color: '#fff' }}>{cat.name}</h4>
                            </div>

                            {/* Hover Overlay */}
                            <div className="overlay" style={{
                                position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                                background: 'rgba(0,0,0,0.7)',
                                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                                opacity: '0',
                                transition: 'opacity 0.3s ease',
                                textAlign: 'center',
                                padding: '1rem'
                            }}>
                                <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>{cat.icon}</div>
                                <button style={{
                                    padding: '0.6rem 1.5rem',
                                    background: '#C5A059',
                                    color: '#000',
                                    border: 'none',
                                    borderRadius: '20px',
                                    fontWeight: 'bold',
                                    marginTop: '1rem',
                                    cursor: 'pointer'
                                }}>Explore</button>
                            </div>
                        </div>
                    ))}
                </div>

                <button
                    onClick={() => setShowCategories(!showCategories)}
                    style={{
                        padding: '0.8rem 2.5rem',
                        fontSize: '1rem',
                        background: 'transparent',
                        color: '#C5A059',
                        border: '1px solid #C5A059',
                        borderRadius: '30px',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        letterSpacing: '1px',
                        transition: '0.3s',
                    }}
                    onMouseEnter={(e) => { e.target.style.background = '#C5A059'; e.target.style.color = '#000'; }}
                    onMouseLeave={(e) => { e.target.style.background = 'transparent'; e.target.style.color = '#C5A059'; }}
                >
                    {showCategories ? 'Show Less' : 'View All Categories'}
                </button>
            </section>



            {/* 7. CTA Section */}
            <section className="cta-section" style={{ padding: '5rem 2rem', textAlign: 'center', background: '#000', color: '#fff' }}>
                <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#C5A059' }}>Join LegallyBlogging</h2>
                <p style={{ fontSize: '1.2rem', marginBottom: '2rem' }}>Share your legal knowledge with thousands of readers or explore verified insights.</p>
                <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
                    {!user && <button onClick={() => alert('Open Register Modal via Navbar!')} style={{ padding: '1rem 2.5rem', background: '#fff', color: '#000', border: 'none', borderRadius: '30px', fontWeight: 'bold', cursor: 'pointer' }}>Register as Blogger</button>}
                    <a href="#featured" style={{ padding: '1rem 2.5rem', background: 'transparent', border: '2px solid #fff', color: '#fff', borderRadius: '30px', fontWeight: 'bold', textDecoration: 'none' }}>Explore Blogs</a>
                </div>
            </section>
        </div>
    );
};

export default Home;
