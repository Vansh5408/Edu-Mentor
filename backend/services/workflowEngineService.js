const AITask = require('../models/AITask');
const AIUsage = require('../models/AIUsage');
const llmProviderService = require('./llmProviderService');
const promptManagerService = require('./promptManagerService');
const logger = require('../utils/logger');

class WorkflowEngineService {
    
    async queueTask(userId, tenantId, taskType, payload) {
        const task = new AITask({
            userId,
            tenantId,
            taskType,
            inputPayload: payload,
            status: 'queued'
        });
        await task.save();

        
        this._executeTask(task._id).catch(e => logger.error('Task Execution Failed', e));

        return task;
    }

    async _executeTask(taskId) {
        const task = await AITask.findById(taskId);
        if (!task) return;

        try {
            task.status = 'processing';
            task.startedAt = new Date();
            await task.save();

            
            const messages = await promptManagerService.buildPrompt(
                `Execute task: ${task.taskType} with data: ${JSON.stringify(task.inputPayload)}`, 
                'System Background Worker', 
                {}
            );

            
            const response = await llmProviderService.createChatCompletion(messages);

            task.outputResult = response.content;
            task.status = 'completed';
            task.completedAt = new Date();
            await task.save();

            
            this._trackUsage(task.userId, task.tenantId, response.usage);

        } catch (error) {
            task.status = 'failed';
            task.errorMessage = error.message;
            await task.save();
        }
    }

    async _trackUsage(userId, tenantId, usageData) {
        if (!usageData) return;
        const today = new Date();
        today.setHours(0,0,0,0);

        await AIUsage.findOneAndUpdate(
            { userId, date: today },
            { 
                $inc: { 
                    totalTokens: usageData.totalTokens,
                    promptTokens: usageData.promptTokens,
                    completionTokens: usageData.completionTokens
                },
                $setOnInsert: { tenantId, provider: 'mock' }
            },
            { upsert: true }
        );
    }
}

module.exports = new WorkflowEngineService();
