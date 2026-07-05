const mongoose = require('mongoose');
const Blog = require('./models/Blog');

console.log('--- CHECKING SCHEMA ---');
const statusPath = Blog.schema.path('status');
console.log('Status Enum Values:', statusPath.enumValues);
console.log('Status Default:', statusPath.defaultValue);
console.log('--- DONE ---');
process.exit();
