const axios = require('axios');

const analyzeContent = async (content) => {
    try {
        const response = await axios.post(`${process.env.ML_SERVICE_URL}/analyze`, {
            content: content
        });
        return response.data;
    } catch (error) {
        console.error('Error connecting to ML Service:', error.message);
        // Fallback or rethrow? 
        // For now, return default values if ML service is down
        return {
            readability_score: 0,
            plagiarism_score: 0,
            error: 'ML Service Unavailable'
        };
    }
};

module.exports = { analyzeContent };
