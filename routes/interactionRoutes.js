const express = require('express');
const {
    addComment,
    replyToComment,
    likeUnlikePost,
    likeUnlikeComment
} = require('../controllers/interactionController');
const { protect } = require('../middlewares/auth');

const router = express.Router();

// Based on implementation plan paths:
// POST /api/posts/:id/comments
// POST /api/posts/:id/like
// POST /api/comments/:id/like
// And we added: POST /api/comments/:id/reply

// We will mount this router on both /api/posts and /api/comments in app.js
// Wait, an easier way is to just define concrete routes inside this router and mount it on /api.

router.post('/posts/:id/comments', protect, addComment);
router.post('/posts/:id/like', protect, likeUnlikePost);
router.post('/comments/:id/reply', protect, replyToComment);
router.post('/comments/:id/like', protect, likeUnlikeComment);

module.exports = router;
