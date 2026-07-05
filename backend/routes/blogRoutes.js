const express = require('express');
const router = express.Router();
const {
    getPublishedBlogs,
    getExploreBlogs,
    getBlog,
    createBlog,
    updateBlog,
    updateBlogStatus,
    getMyBlogs,
    getPendingBlogs,
    likeBlog,
    dislikeBlog,
    addComment,
    incrementView,
    subscribe,
    contactUs
} = require('../controllers/blogController');
const { protect, optionalProtect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Public
router.get('/', getPublishedBlogs);
router.get('/explore', getExploreBlogs);

// Protected
router.get('/my-blogs', protect, getMyBlogs);
router.get('/pending', protect, authorize('President', 'Vice_President', 'Blog_Analyzer', 'Informer'), getPendingBlogs);
router.post('/', protect, createBlog);
router.get('/:id', optionalProtect, getBlog); // Public if published, Private if draft

// Defined routes
router.put('/:id', protect, updateBlog);
router.put('/:id/status', protect, updateBlogStatus);

// Interaction Routes
router.put('/:id/like', protect, likeBlog);
router.put('/:id/dislike', protect, dislikeBlog);
router.post('/:id/comment', protect, addComment);
router.put('/:id/view', incrementView); // Public view increment
router.post('/subscribe', subscribe);
router.post('/contact', contactUs);


module.exports = router;
