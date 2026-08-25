const { LessonDraft } = require('../models/LessonDraft');
const LessonVersion = require('../models/LessonVersion');
const PublishingJob = require('../models/PublishingJob');
const logger = require('../utils/logger');


class PublishingService {
    
    async queuePublishJob(draftId, userId) {
        try {
            const draft = await LessonDraft.findById(draftId);
            if (!draft) throw new Error('Draft not found');
            if (draft.status !== 'approved' && draft.status !== 'draft') {
                throw new Error('Draft must be approved or in draft state to publish');
            }

            const job = new PublishingJob({
                draftId,
                tenantId: draft.tenantId,
                triggeredBy: userId,
                status: 'queued'
            });
            await job.save();

            
            this._processPublishJob(job._id).catch(err => logger.error('Publishing failed', err));

            return job;
        } catch (e) {
            throw e;
        }
    }

    async _processPublishJob(jobId) {
        const job = await PublishingJob.findById(jobId).populate('draftId');
        if (!job) return;

        try {
            job.status = 'processing';
            await job.save();

            const draft = job.draftId;

            
            const lastVersion = await LessonVersion.findOne({ lessonId: draft._id }).sort({ versionNumber: -1 });
            const nextVerNum = lastVersion ? lastVersion.versionNumber + 1 : 1;

            
            const newVersion = new LessonVersion({
                lessonId: draft._id, 
                projectId: draft.projectId,
                title: draft.title,
                authorId: draft.authorId,
                tenantId: draft.tenantId,
                versionNumber: nextVerNum,
                blocks: draft.blocks,
                publishedBy: job.triggeredBy,
                commitMessage: `Published via Studio Job ${jobId}`
            });

            await newVersion.save();

            
            

            
            job.status = 'completed';
            job.progress = 100;
            job.completedAt = new Date();
            job.versionId = newVersion._id;
            await job.save();

            
            draft.publishedVersionId = newVersion._id;
            await draft.save();

        } catch (e) {
            job.status = 'failed';
            job.error = e.message;
            await job.save();
            throw e;
        }
    }
}

module.exports = new PublishingService();
