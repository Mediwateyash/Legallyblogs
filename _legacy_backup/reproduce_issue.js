const axios = require('axios');

async function reproduceIssue() {
    const API_URL = 'http://localhost:5000/api';

    try {
        console.log('1. Registering/Logging in Test User...');
        // Try to login first, if fails, register
        let token;
        const testUser = {
            username: 'tester_' + Date.now(),
            email: `tester_${Date.now()}@test.com`,
            password: 'password123',
            role: 'Blogger'
        };

        try {
            const regRes = await axios.post(`${API_URL}/auth/register`, testUser);
            token = regRes.data.token;
            console.log('   Registered new user.');
        } catch (e) {
            console.log('   Registration failed, trying login...');
            // This part is just fallback, but with unique email above it should always register
        }

        if (!token) {
            console.error('Failed to get token.');
            return;
        }

        console.log('2. Attempting to Create Blog with status="Submitted"...');
        try {
            const blogData = {
                title: "Test Blog " + Date.now(),
                content: "This is a test content for the blog submission.",
                category: "Corporate Law",
                status: "Submitted"
            };

            const config = {
                headers: { Authorization: `Bearer ${token}` }
            };

            const res = await axios.post(`${API_URL}/blogs`, blogData, config);
            console.log('   SUCCESS! Blog created:', res.data);

        } catch (blogError) {
            console.error('\n!!! ERROR CREATING BLOG !!!');
            if (blogError.response) {
                console.error('Status:', blogError.response.status);
                console.error('Data:', blogError.response.data); // This should show the server error message
            } else {
                console.error('Error:', blogError.message);
            }
        }

    } catch (error) {
        console.error('General Error:', error.message);
    }
}

reproduceIssue();
