const DiscussionPost = require('../../models/Community/discussionPostModel');
const Answer = require('../../models/Community/answerModel');
const Vote = require('../../models/Community/voteModel');
const CommunityProfile = require('../../models/Community/communityProfileModel');

class CommunityService {
    static async updateReputation(userId, userModel, points) {
    if (!userId || !userModel) return;
    
    await CommunityProfile.findOneAndUpdate(
      { user: userId },
      { 
        $inc: { reputation: points },
        $setOnInsert: { userModel }
      },
      { upsert: true }
    );
  }

    static async getPosts(filters, sortBy, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const query = {};

    if (filters.category) query.category = filters.category;
    if (filters.isSolved !== undefined) query.isSolved = filters.isSolved === 'true';
    if (filters.subject) query.subject = filters.subject;
    if (filters.className) query.className = filters.className;
    if (filters.search) {
      query.$text = { $search: filters.search };
    }

    let sortQuery = { createdAt: -1 };
    if (sortBy === 'popular') sortQuery = { views: -1, upvotes: -1 };
    else if (sortBy === 'most_answered') sortQuery = { answerCount: -1 };
    else if (filters.search) sortQuery = { score: { $meta: 'textScore' } };

    const [posts, total] = await Promise.all([
      DiscussionPost.find(query)
        .sort(sortQuery)
        .skip(skip)
        .limit(limit)
        .populate('author', 'name profilePicture')
        .lean(),
      DiscussionPost.countDocuments(query)
    ]);

    return {
      posts,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

    static async getPostDetails(postId) {
    const post = await DiscussionPost.findById(postId)
      .populate('author', 'name profilePicture')
      .lean();

    if (!post) throw new Error('Post not found');

    
    await DiscussionPost.findByIdAndUpdate(postId, { $inc: { views: 1 } });

    const answers = await Answer.find({ post: postId })
      .populate('author', 'name profilePicture')
      .sort({ isAccepted: -1, upvotes: -1, createdAt: 1 })
      .lean();

    return { post, answers };
  }

    static async createPost(data) {
    const post = await DiscussionPost.create(data);
    
    
    await CommunityProfile.findOneAndUpdate(
      { user: data.author },
      { 
        $inc: { questionsAsked: 1 },
        $setOnInsert: { userModel: data.authorModel }
      },
      { upsert: true }
    );
    
    return post;
  }

    static async createAnswer(postId, data) {
    const answer = await Answer.create({ post: postId, ...data });
    
    await DiscussionPost.findByIdAndUpdate(postId, { $inc: { answerCount: 1 } });

    if (!data.isAIAnswer) {
      await CommunityProfile.findOneAndUpdate(
        { user: data.author },
        { 
          $inc: { answersGiven: 1, reputation: 2 }, 
          $setOnInsert: { userModel: data.authorModel }
        },
        { upsert: true }
      );
    }
    
    return answer;
  }

    static async voteEntity(userId, userModel, entityId, entityType, voteType) {
    
    const existingVote = await Vote.findOne({ user: userId, entityId, entityType });
    
    const Model = entityType === 'DiscussionPost' ? DiscussionPost : Answer;

    if (existingVote) {
      if (existingVote.voteType === voteType) {
        
        await Vote.findByIdAndDelete(existingVote._id);
        const incField = voteType === 'upvote' ? { upvotes: -1 } : { downvotes: -1 };
        await Model.findByIdAndUpdate(entityId, { $inc: incField });
        
        
        const entity = await Model.findById(entityId);
        if (entity && entity.author && voteType === 'upvote') {
          await this.updateReputation(entity.author, entity.authorModel, -5);
        }
        return { message: 'Vote removed' };
      } else {
        
        existingVote.voteType = voteType;
        await existingVote.save();
        
        const incField = voteType === 'upvote' ? { upvotes: 1, downvotes: -1 } : { upvotes: -1, downvotes: 1 };
        await Model.findByIdAndUpdate(entityId, { $inc: incField });
        
        
        const entity = await Model.findById(entityId);
        if (entity && entity.author) {
           const repChange = voteType === 'upvote' ? 5 : -5;
           await this.updateReputation(entity.author, entity.authorModel, repChange);
        }
        return { message: 'Vote changed' };
      }
    } else {
      
      await Vote.create({ user: userId, userModel, entityId, entityType, voteType });
      const incField = voteType === 'upvote' ? { upvotes: 1 } : { downvotes: 1 };
      await Model.findByIdAndUpdate(entityId, { $inc: incField });
      
      const entity = await Model.findById(entityId);
      if (entity && entity.author && voteType === 'upvote') {
        await this.updateReputation(entity.author, entity.authorModel, 5);
      }
      return { message: 'Vote recorded' };
    }
  }

    static async acceptAnswer(postId, answerId, userId) {
    const post = await DiscussionPost.findById(postId);
    if (!post) throw new Error('Post not found');
    
    if (post.author.toString() !== userId.toString()) {
      throw new Error('Only the author can accept an answer');
    }
    
    if (post.isSolved) {
      throw new Error('Post already has an accepted answer');
    }

    const answer = await Answer.findById(answerId);
    if (!answer || answer.post.toString() !== postId.toString()) {
      throw new Error('Invalid answer');
    }

    
    post.isSolved = true;
    post.acceptedAnswer = answerId;
    await post.save();

    
    answer.isAccepted = true;
    await answer.save();

    
    if (!answer.isAIAnswer && answer.author) {
      await CommunityProfile.findOneAndUpdate(
        { user: answer.author },
        { $inc: { answersAccepted: 1, reputation: 15 } } 
      );
    }

    return { message: 'Answer accepted' };
  }
}

module.exports = CommunityService;
