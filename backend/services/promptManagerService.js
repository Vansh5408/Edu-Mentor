const AIPromptTemplate = require('../models/AIPromptTemplate');

class PromptManagerService {
        async buildPrompt(userInput, roleContext, contextData = {}) {
        const messages = [];

        
        let systemContent = `You are the EduMentor AI Copilot assisting a ${roleContext}. `;
        
        if (roleContext === 'Student') systemContent += 'Your goal is to help them learn, not give them direct answers. ';
        if (roleContext === 'Teacher') systemContent += 'Your goal is to help them save time and generate high-quality educational materials. ';
        if (roleContext === 'Parent') systemContent += 'Your goal is to provide clear, encouraging insights about their child\'s progress. ';
        
        
        if (contextData.currentPage) {
            systemContent += `\nThe user is currently viewing the page: ${contextData.currentPage}. `;
        }
        if (contextData.contextType === 'Lesson' && contextData.contextId) {
            systemContent += `\nThey are focusing on Lesson ID: ${contextData.contextId}. `;
        }

        messages.push({ role: 'system', content: systemContent });

        
        if (contextData.templateId) {
            const template = await AIPromptTemplate.findById(contextData.templateId);
            if (template) {
                let rendered = template.templateString;
                for (const [key, value] of Object.entries(contextData.variables || {})) {
                    rendered = rendered.replace(new RegExp(`{{${key}}}`, 'g'), value);
                }
                messages.push({ role: 'user', content: rendered });
                return messages;
            }
        }

        
        messages.push({ role: 'user', content: userInput });

        return messages;
    }
}

module.exports = new PromptManagerService();
