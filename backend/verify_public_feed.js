const axios = require('axios');
const mongoose = require('mongoose');
const Blog = require('./models/Blog');

const verifyPublicFeed = async () => {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/legaleagle');
        console.log('Connected to DB');

        // 1. Fetch from Public API
        console.log('Fetching public blogs from API...');
        const res = await axios.get('http://localhost:5000/api/blogs');
        const publicBlogs = res.data;
        console.log(`Public API returned ${publicBlogs.length} blogs.`);

        // 2. Verify each is actually 'Published' in DB
        for (const pubBlog of publicBlogs) {
            const dbBlog = await Blog.findById(pubBlog._id);
            console.log(`- "${pubBlog.title}" | API Status: ${pubBlog.status} | DB Status: ${dbBlog.status}`);

            if (dbBlog.status !== 'Published') {
                console.error('!!! CRITICAL FAIL: Un-published blog is visible in public feed !!!');
            }
        }

        // 3. Check for any non-published blogs in DB and ensure they are NOT in the list
        const nonPublished = await Blog.find({ status: { $ne: 'Published' } });
        console.log(`\nFound ${nonPublished.length} non-published blogs in DB.`);

        nonPublished.forEach(np => {
            const isVisible = publicBlogs.find(pb => pb._id === np._id.toString());
            if (isVisible) {
                console.error(`!!! CRITICAL FAIL: Draft/Pending blog "${np.title}" is visible publicly !!!`);
            } else {
                console.log(`- OK: "${np.title}" (${np.status}) is properly hidden.`);
            }
        });

        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

verifyPublicFeed();
