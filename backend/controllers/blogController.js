const Blog = require('../models/Blog');
const User = require('../models/User');
const Subscriber = require('../models/Subscriber');
const { analyzeContent } = require('../utils/mlService');

// @desc    Get all published blogs (Public)
// @route   GET /api/blogs
// @access  Public
const getPublishedBlogs = async (req, res) => {
    try {
        const blogs = await Blog.find({ status: 'Published' })
            .populate('author', 'username role')
            .sort({ publishedAt: -1 });
        res.status(200).json(blogs);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get single blog
// @route   GET /api/blogs/:id
// @access  Public (if published) / Private (otherwise)
const getBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id)
            .populate('author', 'username role')
            .populate('reviewedBy', 'username')
            .populate('approvedBy', 'username');

        if (!blog) {
            return res.status(404).json({ message: 'Blog not found' });
        }

        // Access control:
        // If published, anyone can see
        // If not published, only Author, Analyzer, President, VP can see
        if (blog.status !== 'Published') {
            // Check if user is logged in (req.user exists due to protect middleware or optional auth?)
            // This route should probably be protected or handle optional auth.
            // For simplicity, let's assume this route is protected if looking for non-published.
            // But we can check req.user if we use a "maybeAuth" middleware?
            // Let's stick to: strict protection for non-published.
            // The route definition will decide. If this is a public route, we need logic.
            // Let's split: /api/blogs/:id (Protected?). 
            // Actually, for a public site, a public user clicking a link should see it.
            // If it's not published, normal users shouldn't see it even if they have the ID.

            // If not logged in or not authorized
            if (!req.user) {
                return res.status(403).json({ message: 'Not authorized' });
            }

            const isAuthor = blog.author._id.toString() === req.user.id;
            const isStaff = ['President', 'Vice_President', 'Blog_Analyzer', 'Informer'].includes(req.user.role);

            if (!isAuthor && !isStaff) {
                return res.status(403).json({ message: 'Not authorized to view this draft' });
            }
        }

        res.status(200).json(blog);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Create a blog draft
// @route   POST /api/blogs
// @access  Private (Blogger, etc)
const createBlog = async (req, res) => {
    try {
        const { title, content, category, status } = req.body;

        fs.appendFileSync('server_log.txt', `Req Body Status: ${status}\n`);

        // Allow 'Draft' or 'Submitted' only for creation
        let initialStatus = 'Draft';
        if (status === 'Submitted') initialStatus = 'Submitted';

        fs.appendFileSync('server_log.txt', `Initial Status: ${initialStatus}\n`);

        const blog = await Blog.create({
            title,
            content,
            category,
            author: req.user.id,
            status: initialStatus
        });

        res.status(201).json(blog);
    } catch (error) {
        console.error('Create Blog Error:', error);
        res.status(500).json({ message: 'Server Error: ' + error.message });
    }
};

// @desc    Update blog (Content)
// @route   PUT /api/blogs/:id
// @access  Private (Author)
const updateBlog = async (req, res) => {
    try {
        let blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({ message: 'Blog not found' });
        }

        // Only author can update content, and only if Draft or Rejected
        if (blog.author.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (blog.status !== 'Draft' && blog.status !== 'Rejected') {
            return res.status(400).json({ message: 'Cannot edit blog unless it is Draft or Rejected' });
        }

        blog = await Blog.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json(blog);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update blog status (Submit, Review, Approve, Publish)
// @route   PUT /api/blogs/:id/status
// @access  Private (Role based)
const updateBlogStatus = async (req, res) => {
    try {
        const { status, remarks } = req.body;
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({ message: 'Blog not found' });
        }

        // 1. Submit (Author: Draft -> Submitted)
        if (status === 'Submitted') {
            if (blog.author.toString() !== req.user.id) {
                return res.status(403).json({ message: 'Only author can submit' });
            }
            blog.status = 'Submitted';
            // Trigger ML Analysis here?
            // Or let Analyzer do it. Let's do it immediately for "freshness".
            const analysis = await analyzeContent(blog.content);
            blog.plagiarismScore = analysis.plagiarism_score;
            blog.readabilityScore = analysis.readability_score;
        }

        // 2. Under Review / Add Remarks (Analyzer)
        else if (status === 'Under_Review' || status === 'Reviewed') {
            if (req.user.role !== 'Blog_Analyzer' && req.user.role !== 'President' && req.user.role !== 'Vice_President') {
                return res.status(403).json({ message: 'Not authorized to review' });
            }
            blog.status = status; // Can toggle between Under_Review and Reviewed (Done)
            if (remarks) blog.analyzerRemarks = remarks;
            blog.reviewedBy = req.user.id;

            // Re-run analysis if requested or just to be safe
            // const analysis = await analyzeContent(blog.content);
            // blog.plagiarismScore = analysis.plagiarism_score;
        }

        // 3. Approve / Reject / Publish (President/VP)
        else if (status === 'Approved' || status === 'Rejected' || status === 'Published') {
            if (req.user.role !== 'President' && req.user.role !== 'Vice_President') {
                return res.status(403).json({ message: 'Not authorized to approve/publish' });
            }
            blog.status = status;
            blog.approvedBy = req.user.id;
            if (status === 'Published') {
                blog.publishedAt = Date.now();
            }
            if (remarks) blog.analyzerRemarks = remarks; // President can also add remarks
        }

        await blog.save();
        res.status(200).json(blog);

    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get blogs by user
// @route   GET /api/blogs/my-blogs
// @access  Private
const getMyBlogs = async (req, res) => {
    try {
        const blogs = await Blog.find({ author: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json(blogs);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get pending blogs
// @route   GET /api/blogs/pending
// @access  Private (Staff)
const getPendingBlogs = async (req, res) => {
    try {
        // Staff can see Submitted, Under_Review, Reviewed
        // Approved ones might be waiting for Publish
        const blogs = await Blog.find({
            status: { $in: ['Submitted', 'Under_Review', 'Reviewed', 'Approved'] }
        })
            .populate('author', 'username role')
            .sort({ createdAt: 1 });
        res.status(200).json(blogs);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Like a blog
// @route   PUT /api/blogs/:id/like
// @access  Private
const likeBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) return res.status(404).json({ message: 'Blog not found' });

        // Check if already liked
        if (blog.likes.includes(req.user.id)) {
            // Un-like
            blog.likes = blog.likes.filter(id => id.toString() !== req.user.id);
        } else {
            // Like and remove dislike if exists
            blog.likes.push(req.user.id);
            blog.dislikes = blog.dislikes.filter(id => id.toString() !== req.user.id);
        }
        await blog.save();
        res.status(200).json(blog);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Dislike a blog
// @route   PUT /api/blogs/:id/dislike
// @access  Private
const dislikeBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) return res.status(404).json({ message: 'Blog not found' });

        // Check if already disliked
        if (blog.dislikes.includes(req.user.id)) {
            // Un-dislike
            blog.dislikes = blog.dislikes.filter(id => id.toString() !== req.user.id);
        } else {
            // Dislike and remove like if exists
            blog.dislikes.push(req.user.id);
            blog.likes = blog.likes.filter(id => id.toString() !== req.user.id);
        }
        await blog.save();
        res.status(200).json(blog);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Add comment
// @route   POST /api/blogs/:id/comment
// @access  Private
const addComment = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) return res.status(404).json({ message: 'Blog not found' });

        const { text, replyToCommentId } = req.body;

        if (replyToCommentId) {
            // Reply to an existing comment
            const comment = blog.comments.id(replyToCommentId);
            if (!comment) return res.status(404).json({ message: 'Comment not found' });

            comment.replies.push({
                user: req.user.id,
                username: req.user.username,
                text
            });
        } else {
            // New root comment
            blog.comments.push({
                user: req.user.id,
                username: req.user.username,
                text
            });
        }

        await blog.save();
        res.status(200).json(blog);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Increment view count
// @route   PUT /api/blogs/:id/view
// @access  Public
const incrementView = async (req, res) => {
    try {
        const blog = await Blog.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true });
        if (!blog) return res.status(404).json({ message: 'Blog not found' });
        res.status(200).json(blog);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Subscribe to newsletter
// @route   POST /api/blogs/subscribe
// @access  Public
const subscribe = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ message: 'Please provide an email' });
        }

        // Check if already subscribed
        const exists = await Subscriber.findOne({ email });
        if (exists) {
            return res.status(400).json({ message: 'Email already subscribed' });
        }

        await Subscriber.create({ email });
        res.status(201).json({ message: 'Subscribed successfully' });
    } catch (error) {
        // Handle duplicate key error if race condition or not caught above
        if (error.code === 11000) {
            return res.status(400).json({ message: 'Email already subscribed' });
        }
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Handle Contact Us form
// @route   POST /api/blogs/contact
// @access  Public
const contactUs = async (req, res) => {
    try {
        const { name, email, contactNo } = req.body;
        // In a real app, this would send an email to admin or save to DB.
        // For now, we'll just log it.
        console.log(`Contact Request: Name: ${name}, Email: ${email}, Phone: ${contactNo}`);
        res.status(200).json({ message: 'Request submitted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get blogs for Explore page (Search, Filter, Sort, Pagination)
// @route   GET /api/blogs/explore
// @access  Public
const getExploreBlogs = async (req, res) => {
    try {
        const { search, category, sort, page = 1, limit = 10 } = req.query;
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        // Base Pipeline
        const pipeline = [
            { $match: { status: 'Published' } },
            {
                $lookup: {
                    from: 'users',
                    localField: 'author',
                    foreignField: '_id',
                    as: 'authorData'
                }
            },
            { $unwind: '$authorData' } // Unwind to filter by author name
        ];

        // 1. Search (Title, Content, Author)
        if (search) {
            const regex = new RegExp(search, 'i');
            pipeline.push({
                $match: {
                    $or: [
                        { title: regex },
                        { content: regex },
                        { 'authorData.username': regex }
                    ]
                }
            });
        }

        // 2. Filter (Category)
        if (category && category !== 'All') {
            pipeline.push({
                $match: { category: category }
            });
        }

        // 3. Add Computed Fields for Sorting
        pipeline.push({
            $addFields: {
                likesCount: { $size: '$likes' },
                commentsCount: { $size: '$comments' },
                // Author object reshaping to match populate format (optional but good for frontend consistency)
                author: {
                    _id: '$authorData._id',
                    username: '$authorData.username',
                    role: '$authorData.role'
                }
            }
        });

        // 4. Sort
        let sortStage = {};
        switch (sort) {
            case 'Most Popular': // Likes
                sortStage = { likesCount: -1 };
                break;
            case 'Most Viewed':
                sortStage = { views: -1 };
                break;
            case 'Most Commented':
                sortStage = { commentsCount: -1 };
                break;
            case 'Latest':
            default:
                sortStage = { publishedAt: -1 };
        }
        pipeline.push({ $sort: sortStage });

        // 5. Pagination
        pipeline.push({ $skip: skip });
        pipeline.push({ $limit: limitNum });

        // 6. Cleanup (Remove authorData, password, etc)
        pipeline.push({
            $project: {
                authorData: 0,
                'author.password': 0
            }
        });

        const blogs = await Blog.aggregate(pipeline);
        res.status(200).json(blogs);

    } catch (error) {
        console.error('Explore Error:', error);
        console.error('Pipeline:', JSON.stringify(req.pipeline || [], null, 2)); // Log pipeline if possible, or just the error
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

const fs = require('fs');

module.exports = {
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
};
