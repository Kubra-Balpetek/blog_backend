const express = require('express');
const {
    createPost,
    getPosts,
    getPost,
    updatePost,
    deletePost
} = require('../controllers/postController');
const { protect } = require('../middlewares/auth');

// Interaction routes will be merged here later (for e.g. /:id/comments)
const router = express.Router();

router.route('/')
    .get(getPosts)
    .post(protect, createPost);

router.route('/:id')
    .get(getPost)
    .put(protect, updatePost)
    .delete(protect, deletePost);

module.exports = router;
