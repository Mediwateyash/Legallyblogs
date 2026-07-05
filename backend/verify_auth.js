const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

const verifyAuth = async () => {
    console.log('--- VERIFYING AUTHENTICATION ---');
    try {
        const username = `testuser_${Date.now()}`;
        const email = `testuser_${Date.now()}@example.com`;
        const password = 'password123';

        console.log(`Attempting Register: ${email}`);
        const registerRes = await axios.post(`${API_URL}/auth/register`, {
            username,
            email,
            password,
            role: 'Blogger'
        });
        console.log('Register Response:', registerRes.status, registerRes.data);

        console.log(`Attempting Login: ${email}`);
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email,
            password
        });
        console.log('Login Response:', loginRes.status, loginRes.data.token ? 'Token Received' : 'No Token');

        if (registerRes.status === 201 && loginRes.status === 200) {
            console.log('SUCCESS: Auth flow verified.');
        } else {
            console.error('FAILURE: unexpected status codes.');
        }

    } catch (error) {
        console.error('ERROR during verification:', error.message);
        if (error.response) {
            console.error('Response Data:', error.response.data);
        }
    }
};

verifyAuth();
