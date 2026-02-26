const Post = require('../models/Post');
const Comment = require('../models/Comment');

// @desc    Add a comment to a post
// @route   POST /api/posts/:id/comments
// @access  Private
exports.addComment = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ success: false, error: 'Post not found' });
        }

        const comment = await Comment.create({
            content: req.body.content,
            author: req.user.id,
            post: req.params.id
        });

        res.status(201).json({ success: true, data: comment });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Reply to a comment
// @route   POST /api/comments/:id/reply
// @access  Private
exports.replyToComment = async (req, res) => {
    try {
        const parentComment = await Comment.findById(req.params.id);

        if (!parentComment) {
            return res.status(404).json({ success: false, error: 'Comment not found' });
        }

        const reply = await Comment.create({
            content: req.body.content,
            author: req.user.id,
            post: parentComment.post
        });

        parentComment.replies.push(reply._id);
        await parentComment.save();

        res.status(201).json({ success: true, data: reply });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Like or Unlike a post
// @route   POST /api/posts/:id/like
// @access  Private
exports.likeUnlikePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ success: false, error: 'Post not found' });
        }

        const alreadyLiked = post.likes.includes(req.user.id);

        if (alreadyLiked) {
            // Unlike
            post.likes = post.likes.filter(userId => userId.toString() !== req.user.id);
        } else {
            // Like
            post.likes.push(req.user.id);
        }

        await post.save();

        res.status(200).json({ success: true, data: post.likes });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Like or Unlike a comment
// @route   POST /api/comments/:id/like
// @access  Private
exports.likeUnlikeComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            return res.status(404).json({ success: false, error: 'Comment not found' });
        }

        const alreadyLiked = comment.likes.includes(req.user.id);

        if (alreadyLiked) {
            // Unlike
            comment.likes = comment.likes.filter(userId => userId.toString() !== req.user.id);
        } else {
            // Like
            comment.likes.push(req.user.id);
        }

        await comment.save();

        res.status(200).json({ success: true, data: comment.likes });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
