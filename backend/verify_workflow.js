const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

// Helper to register/login and get token
async function getAuthToken(user) {
    try {
        await axios.post(`${API_URL}/auth/register`, user);
        console.log(`   Registered ${user.role}`);
    } catch (e) {
        console.log(`   Registration skipped for ${user.role}: ${e.message}`);
    }
    try {
        const res = await axios.post(`${API_URL}/auth/login`, { email: user.email, password: user.password });
        return res.data.token;
    } catch (e) {
        console.error(`   LOGIN FAILED for ${user.email}`);
        if (e.response) console.error(e.response.data);
        throw e;
    }
}

async function verifyWorkflow() {
    console.log('--- STARTING WORKFLOW VERIFICATION ---');
    const timestamp = Date.now();

    // 1. Define Users
    const blogger = { username: `blogger_${timestamp}`, email: `blogger_${timestamp}@test.com`, password: 'password123', role: 'Blogger' };
    const analyzer = { username: `analyzer_${timestamp}`, email: `analyzer_${timestamp}@test.com`, password: 'password123', role: 'Blog_Analyzer' };
    const president = { username: `president_${timestamp}`, email: `president_${timestamp}@test.com`, password: 'password123', role: 'President' };

    try {
        // 2. Authenticate
        console.log('[1/6] Authenticating users...');
        const bloggerToken = await getAuthToken(blogger);
        const analyzerToken = await getAuthToken(analyzer);
        const presidentToken = await getAuthToken(president);
        console.log('Users authenticated.');

        // 3. Blogger Submits Blog
        console.log('[2/6] Blogger submitting blog...');
        const blogRes = await axios.post(`${API_URL}/blogs`, {
            title: `Workflow Test Blog ${timestamp}`,
            content: 'This blog contains sufficient legal content to be analyzed.',
            category: 'Civil Law',
            status: 'Submitted'
        }, { headers: { Authorization: `Bearer ${bloggerToken}` } });
        const blogId = blogRes.data._id;
        console.log(`Blog created with ID: ${blogId}, Status: ${blogRes.data.status}`);

        if (blogRes.data.status !== 'Submitted') throw new Error('Blog should be Submitted');

        // 4. Analyzer Reviews Blog
        console.log('[3/6] Analyzer reviewing blog...');
        // Verify Analyzer can see it in pending
        const pendingRes = await axios.get(`${API_URL}/blogs/pending`, { headers: { Authorization: `Bearer ${analyzerToken}` } });
        const foundPending = pendingRes.data.find(b => b._id === blogId);
        if (!foundPending) throw new Error('Analyzer could not find the pending blog');

        // Update status to Reviewed
        await axios.put(`${API_URL}/blogs/${blogId}/status`, {
            status: 'Reviewed',
            remarks: 'Content looks good, plagiarism check passed.'
        }, { headers: { Authorization: `Bearer ${analyzerToken}` } });
        console.log('Blog status updated to Reviewed by Analyzer.');

        // 5. President Publishes Blog
        console.log('[4/6] President publishing blog...');
        // Update status to Published
        await axios.put(`${API_URL}/blogs/${blogId}/status`, {
            status: 'Published'
        }, { headers: { Authorization: `Bearer ${presidentToken}` } });
        console.log('Blog status updated to Published by President.');

        // 6. Verify Public Access
        console.log('[5/6] Verifying public visibility...');
        const publicRes = await axios.get(`${API_URL}/blogs`);
        const foundPublic = publicRes.data.find(b => b._id === blogId);

        if (foundPublic && foundPublic.status === 'Published') {
            console.log('SUCCESS: Blog is visible publicly and marked as Published.');
        } else {
            throw new Error('Blog not found in public feed or not published.');
        }

        console.log('--- WORKFLOW VERIFICATION PASSED ---');

    } catch (error) {
        console.error('--- WORKFLOW FAILED ---');
        console.error(error.message);
        if (error.response) {
            console.error('Server Response:', error.response.data);
        }
    }
}

verifyWorkflow();
