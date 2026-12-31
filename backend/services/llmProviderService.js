const Groq = require('groq-sdk');
const logger = require('../utils/logger');

class LLMProviderService {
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

    async *streamChatCompletion(messages, options = {}) {
        if (this.provider === 'mock') {
            const role = options.roleContext || 'User';
            const mockResponse = `Hello ${role}! I am the EduMentor AI Copilot. I have received your message: "${messages[messages.length - 1].content}". Let me help you with that...`;
            
            const words = mockResponse.split(' ');
            for (let word of words) {
                
                await new Promise(resolve => setTimeout(resolve, Math.random() * 50 + 50));
                yield `${word} `;
            }
        } else if (this.provider === 'groq') {
            const stream = await this.groq.chat.completions.create({
                messages,
                model: options.model || process.env.GROQ_MODEL || 'llama3-8b-8192',
                stream: true,
                ...options,
            });
            for await (const chunk of stream) {
                yield chunk.choices[0]?.delta?.content || '';
            }
        } else {
            
            throw new Error(`Provider ${this.provider} not implemented yet.`);
        }
    }

        async createChatCompletion(messages, options = {}) {
        if (this.provider === 'mock') {
            return {
                content: `(Mock Response) Task completed successfully for: ${messages[messages.length - 1].content}`,
                usage: { promptTokens: 50, completionTokens: 20, totalTokens: 70 }
            };
        } else if (this.provider === 'groq') {
            const completion = await this.groq.chat.completions.create({
                messages,
                model: options.model || process.env.GROQ_MODEL || 'llama3-8b-8192',
                ...options,
            });
            return {
                content: completion.choices[0]?.message?.content || '',
                usage: completion.usage
            };
        }
        throw new Error(`Provider ${this.provider} not implemented yet.`);
    }
}

module.exports = new LLMProviderService();
