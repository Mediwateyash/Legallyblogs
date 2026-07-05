import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Explore from './pages/Explore';
import Login from './pages/Login';
import Register from './pages/Register';
import CreateBlog from './pages/CreateBlog';
import MyBlogs from './pages/MyBlogs';
import BlogDetails from './pages/BlogDetails';
import PendingReviews from './pages/PendingReviews';
import Dashboard from './pages/Dashboard';
import ProtectRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { SearchProvider } from './context/SearchContext';

function App() {
    return (
        <Router>
            <AuthProvider>
                <SearchProvider>
                    <div className="app-container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
                        <Navbar />
                        <div className="content" style={{ flex: 1 }}>
                            <Routes>
                                <Route path="/" element={<Home />} />
                                <Route path="/explore" element={<Explore />} />
                                <Route path="/login" element={<Login />} />
                                <Route path="/register" element={<Register />} />
                                <Route path="/blogs/:id" element={<BlogDetails />} />

                                {/* Protected Routes */}
                                <Route path="/dashboard" element={
                                    <ProtectRoute>
                                        <Dashboard />
                                    </ProtectRoute>
                                } />

                                <Route path="/create-blog" element={
                                    <ProtectRoute allowedRoles={['Blogger']}>
                                        <CreateBlog />
                                    </ProtectRoute>
                                } />

                                <Route path="/my-blogs" element={
                                    <ProtectRoute allowedRoles={['Blogger']}>
                                        <MyBlogs />
                                    </ProtectRoute>
                                } />

                                <Route path="/pending-reviews" element={
                                    <ProtectRoute allowedRoles={['President', 'Vice_President', 'Blog_Analyzer', 'Informer']}>
                                        <PendingReviews />
                                    </ProtectRoute>
                                } />
                            </Routes>
                        </div>
                        <Footer />
                    </div>
                </SearchProvider>
            </AuthProvider>
        </Router>
    );
}

export default App;
