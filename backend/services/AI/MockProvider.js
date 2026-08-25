const AiProviderInterface = require('./AiProviderInterface');

class MockProvider extends AiProviderInterface {
  async generateResponse(messages, options = {}) {
    const lastMessage = messages[messages.length - 1].content.toLowerCase();
    
    
    await new Promise(res => setTimeout(res, 1000));
    
    if (lastMessage.includes('study plan')) {
      return "Here is your generated study plan. I recommend spending 2 hours a day on your weak subjects. \n\n1. Monday: Algebra\n2. Tuesday: Physics\n3. Wednesday: Chemistry";
    }
    
    if (lastMessage.includes('explain')) {
      return "Certainly! **Photosynthesis** is the process used by plants, algae and certain bacteria to harness energy from sunlight and turn it into chemical energy.\n\nHere is the equation:\n`6CO2 + 6H2O → C6H12O6 + 6O2`";
    }

    return "This is a simulated AI response. Please connect an actual provider like OpenAI or Gemini to receive real intelligent responses based on your course context.";
  }

  async *generateStream(messages, options = {}) {
    const fullResponse = await this.generateResponse(messages, options);
    const words = fullResponse.split(' ');
    
    for (let word of words) {
      
      await new Promise(res => setTimeout(res, 50));
      yield word + ' ';
    }
  }
}

module.exports = MockProvider;
