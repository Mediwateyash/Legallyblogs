const axios = require('axios');

async function testRegister() {
    try {
        console.log('Attempting to register user...');
        const response = await axios.post('http://localhost:5000/api/auth/register', {
            username: 'debug_user_' + Date.now(),
            email: `debug_${Date.now()}@test.com`,
            password: 'password123',
            role: 'Public_User'
        });
        console.log('Registration Success:', response.data);
    } catch (error) {
        console.error('Registration Failed:');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else if (error.request) {
            console.error('No response received. Is the server running?');
            console.error(error.message);
        } else {
            console.error('Error:', error.message);
        }
    }
}

testRegister();
