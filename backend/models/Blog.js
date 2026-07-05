const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please add a title'],
        trim: true,
        maxlength: [100, 'Title cannot be more than 100 characters']
    },
    content: {
        type: String,
        required: [true, 'Please add some content']
    },
    coverImage: {
        type: String,
        default: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80' // Default legal image
    },
    author: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    category: {
        type: String,
        required: [true, 'Please select a category'],
        enum: ['Corporate Law', 'Criminal Law', 'Civil Law', 'Family Law', 'Constitutional Law', 'International Law', 'Other']
    },
    status: {
        type: String,
        enum: ['Draft', 'Submitted', 'Under_Review', 'Reviewed', 'Approved', 'Rejected', 'Published'],
        default: 'Draft'
    },
    plagiarismScore: {
        type: Number,
        default: null
    },
    readabilityScore: {
        type: Number,
        default: null
    },
    analyzerRemarks: {
        type: String,
        default: ''
    },
    likes: [{
        type: mongoose.Schema.ObjectId,
        ref: 'User'
    }],
    dislikes: [{
        type: mongoose.Schema.ObjectId,
        ref: 'User'
    }],
    views: {
        type: Number,
        default: 0
    },
    comments: [{
        user: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: true
        },
        username: {
            type: String,
            required: true
        },
        text: {
            type: String,
            required: true
        },
        createdAt: {
            type: Date,
            default: Date.now
        },
        replies: [{
            user: { type: mongoose.Schema.ObjectId, ref: 'User' },
            username: String,
            text: String,
            createdAt: { type: Date, default: Date.now }
        }]
    }],
    reviewedBy: {
        type: mongoose.Schema.ObjectId,
        ref: 'User'
    },
    approvedBy: {
        type: mongoose.Schema.ObjectId,
        ref: 'User'
    },
    publishedAt: {
        type: Date
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Blog', blogSchema);
