require('dotenv').config();
const aiProviderService = require('../services/aiProviderService');
const llmProviderService = require('../services/llmProviderService');

async function runTests() {
  console.log('Testing Groq Integration...\n');
  console.log(`Current Provider: ${process.env.AI_PROVIDER}`);
  
  if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY === 'your_groq_api_key_here') {
    console.warn('⚠️ WARNING: GROQ_API_KEY is not set correctly in .env.');
    console.warn('The tests might fail or use mock data if you have not provided a valid key.\n');
  }

  try {
    console.log('--- Testing llmProviderService.createChatCompletion ---');
    const chatResult = await llmProviderService.createChatCompletion([{ role: 'user', content: 'Say "Hello, World!"' }]);
    console.log('Chat Response:', chatResult.content);
    
    console.log('\n--- Testing aiProviderService.generateQuestions ---');
    const criteria = {
      subject: 'Math',
      topic: 'Algebra',
      difficulty: 'Easy',
      count: 1
    };
    const questions = await aiProviderService.generateQuestions(criteria);
    console.log('Questions Generated:', JSON.stringify(questions, null, 2));

    console.log('\n✅ All tests executed successfully.');
  } catch (err) {
    console.error('\n❌ Test failed with error:', err.message);
  }
}

runTests();
