const express = require('express');
const router = express.Router();
const communityController = require('../../controllers/Community/communityController');
const authMiddleware = require('../../middlewares/authMiddleware');


router.get('/posts', communityController.getPosts);
router.get('/posts/:id', communityController.getPostDetails);


router.use(authMiddleware);


router.post('/posts', communityController.createPost);
router.post('/posts/:id/answers', communityController.addAnswer);
router.post('/posts/:id/vote', communityController.voteEntity); 


router.post('/answers/:id/vote', communityController.voteEntity); 
router.put('/answers/:id/accept', communityController.acceptAnswer); 


router.post('/posts/:id/ask-ai', communityController.askAIAssistant);

module.exports = router;
