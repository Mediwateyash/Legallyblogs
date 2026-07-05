const mongoose = require('mongoose');
const Blog = require('./models/Blog');

const fixIndex = async () => {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/legaleagle');
        console.log('Connected to DB');

        console.log('Listing indexes...');
        const indexes = await Blog.collection.getIndexes();
        console.log(indexes);

        if (indexes.slug_1) {
            console.log('Found stale index "slug_1". Dropping it...');
            await Blog.collection.dropIndex('slug_1');
            console.log('Index dropped successfully.');
        } else {
            console.log('Index "slug_1" not found.');
            // Check if there are other unique indexes that might be causing issues
            // The error message explicitly said slug_1, so we are good.
        }

        process.exit();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

fixIndex();
