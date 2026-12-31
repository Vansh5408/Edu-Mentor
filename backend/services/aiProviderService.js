const logger = require('../utils/logger');
const Groq = require('groq-sdk');

class AIProviderService {
  constructor(provider = process.env.AI_PROVIDER || 'mock') {
    if (provider === 'groq' && !process.env.GROQ_API_KEY) {
      logger.warn('AI_PROVIDER=groq requested without GROQ_API_KEY; falling back to mock provider.');
      this.provider = 'mock';
    } else {
      this.provider = provider;
    }
    if (this.provider === 'groq') {
      this.groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    }
  }

    async generateQuestions(criteria) {
    try {
      logger.info(`Generating ${criteria.count} questions via ${this.provider} for ${criteria.topic}`);
      
      const prompt = this._buildPrompt(criteria);
      const rawResponse = await this._callProvider(prompt);
      const parsedQuestions = this._parseJSON(rawResponse);
      const questionsArray = Array.isArray(parsedQuestions) ? parsedQuestions : (parsedQuestions.questions || []);

      return this._mapToSchema(questionsArray, criteria);
    } catch (error) {
      logger.error('Error generating questions via AI:', error);
      throw new Error('Failed to generate questions. Please try again.');
    }
  }

  _buildPrompt(criteria) {
    return `
      You are an expert Educational Content Creator.
      Generate exactly ${criteria.count} high-quality questions for students.
      Subject: ${criteria.subject}
      Topic: ${criteria.topic}
      Difficulty: ${criteria.difficulty}
      Question Type: ${criteria.questionType || 'multiple_choice'}
      Bloom's Taxonomy Level: ${criteria.bloomLevel || 'understanding'}
      Language: ${criteria.language || 'English'}
      
      Output strictly in the following JSON object format with a 'questions' array, with no markdown code blocks outside of the JSON string itself:
      {
        "questions": [
          {
            "questionText": "The question here",
            "options": ["A", "B", "C", "D"],
            "correctAnswer": "A",
            "explanation": "Detailed explanation here"
          }
        ]
      }
    `;
  }

  async _callProvider(prompt) {
    if (this.provider === 'groq') {
      const completion = await this.groq.chat.completions.create({
        messages: [{ role: 'user', content: prompt }],
        model: process.env.GROQ_MODEL || 'llama3-70b-8192',
        response_format: { type: 'json_object' }
      });
      return completion.choices[0]?.message?.content || '{}';
    }
    
    return JSON.stringify({
      questions: [
        {
          questionText: `Sample AI generated question about ${prompt.match(/Topic: (.*)/)?.[1] || 'something'}`,
          options: ["Option A", "Option B", "Option C", "Option D"],
          correctAnswer: "Option A",
          explanation: "AI generated explanation."
        }
      ]
    });
  }

  _parseJSON(raw) {
    try {
      
      const cleaned = raw.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleaned);
    } catch (err) {
      throw new Error('Failed to parse AI output into JSON');
    }
  }

  _mapToSchema(parsedQuestions, criteria) {
    return parsedQuestions.map(q => ({
      type: criteria.questionType || 'multiple_choice',
      content: {
        text: q.questionText,
        options: q.options,
        correctAnswer: q.correctAnswer
      },
      explanation: q.explanation,
      metadata: {
        subject: criteria.subject,
        topic: criteria.topic,
        difficulty: criteria.difficulty,
        bloomLevel: criteria.bloomLevel,
        language: criteria.language || 'en'
      },
      status: 'draft',
      approvalStatus: 'pending' 
    }));
  }
}

module.exports = new AIProviderService();
