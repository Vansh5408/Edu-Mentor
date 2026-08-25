const DiscussionPost = require('../../models/Community/discussionPostModel');
const Answer = require('../../models/Community/answerModel');

class AIAssistantLayer {
    static async generateAIAnswer(postId, context) {
    try {
      const post = await DiscussionPost.findById(postId);
      if (!post) throw new Error('Post not found');

      
      const mockAiResponse = `Based on your question about "${post.title}", here is a detailed explanation. \n\n` +
        `This topic usually requires understanding the fundamental principles of the subject. ` +
        `To solve this, ensure you review the core concepts in the relevant chapter. \n\n` +
        `*Disclaimer: This is an AI-generated assistant response.*`;

      const aiAnswer = await Answer.create({
        post: postId,
        authorModel: 'AI',
        content: mockAiResponse,
        isAIAnswer: true
      });

      
      await DiscussionPost.findByIdAndUpdate(postId, { $inc: { answerCount: 1 } });

      return aiAnswer;
    } catch (error) {
      console.error('Error generating AI answer:', error);
      throw error;
    }
  }

    static async detectDuplicate(title, category) {
    
    const similarPosts = await DiscussionPost.find(
      { $text: { $search: title }, category },
      { score: { $meta: "textScore" } }
    )
    .sort({ score: { $meta: "textScore" } })
    .limit(1)
    .lean();

    if (similarPosts.length > 0 && similarPosts[0].score > 1.5) { 
      return similarPosts[0];
    }
    return null;
  }
}

module.exports = AIAssistantLayer;
