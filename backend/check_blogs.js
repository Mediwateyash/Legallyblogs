const mongoose = require('mongoose');
const Blog = require('./models/Blog');
const User = require('./models/User');

const checkBlogs = async () => {
    try {
        // Connect to local MongoDB directly
        await mongoose.connect('mongodb://127.0.0.1:27017/legaleagle');
        console.log('Connected to DB');

        const users = await User.find({});
        console.log(`Found ${users.length} users.`);
        users.forEach(u => console.log(`- User: ${u.username} (${u.email})`));

        const blogs = await Blog.find({});
        console.log(`Found ${blogs.length} blogs.`);

        for (const b of blogs) {
            if (b.status !== 'Published') {
                console.log(`Updating '${b.title}' to Published...`);
                b.status = 'Published';
                b.publishedAt = Date.now();
                await b.save();
                console.log('Update Success!');
            }
        }

        if (blogs.length === 0) {
            console.log('No blogs found in database.');
        }

        process.exit();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

checkBlogs();
