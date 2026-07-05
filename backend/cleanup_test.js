const mongoose = require('mongoose');
const Blog = require('./models/Blog');
const User = require('./models/User');

const cleanup = async () => {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/legaleagle');
        console.log('Connected to DB');

        console.log('Deleting test blog...');
        const res = await Blog.deleteMany({ title: { $regex: /Workflow Test Blog/i } });
        console.log(`Deleted ${res.deletedCount} test blogs.`);

        // Also remove test users created by script
        const userRes = await User.deleteMany({ username: { $regex: /_(blogger|analyzer|president)_/i } }); // Rough match for verify_workflow users if any exist
        // My verify_workflow used timestamps, so `blogger_177...`
        const userRes2 = await User.deleteMany({ email: { $regex: /@test.com/i } });
        console.log(`Deleted ${userRes2.deletedCount} test users.`);

        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

cleanup();
