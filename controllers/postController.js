const Post = require('../models/Post');

// @desc    Create a blog post
// @route   POST /api/posts
// @access  Private
exports.createPost = async (req, res) => {
    try {
        const { title, content, tags } = req.body;

        const post = await Post.create({
            title,
            content,
            tags,
            author: req.user.id
        });

        res.status(201).json({ success: true, data: post });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get all blog posts (with advanced filtering, search, pagination)
// @route   GET /api/posts
// @access  Public
exports.getPosts = async (req, res) => {
    try {
        let query;

        // Copy req.query
        const reqQuery = { ...req.query };

        // Fields to exclude from typical filtering
        const removeFields = ['select', 'sort', 'page', 'limit', 'search'];
        removeFields.forEach(param => delete reqQuery[param]);

        // Text Search
        if (req.query.search) {
            reqQuery.$text = { $search: req.query.search };
        }

        // Tags filtering (if multiple tags, find posts with any of them)
        if (req.query.tags) {
            const tagsList = req.query.tags.split(',');
            reqQuery.tags = { $in: tagsList };
        }

        // Finding resource
        query = Post.find(reqQuery).populate('author', 'username profilePicture');

        // Select Fields
        if (req.query.select) {
            const fields = req.query.select.split(',').join(' ');
            query = query.select(fields);
        }

        // Sort
        if (req.query.sort) {
            const sortBy = req.query.sort.split(',').join(' ');
            query = query.sort(sortBy);
        } else {
            query = query.sort('-createdAt');
        }

        // Pagination
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const startIndex = (page - 1) * limit;
        const endIndex = page * limit;
        const total = await Post.countDocuments(reqQuery);

        query = query.skip(startIndex).limit(limit);

        // Executing query
        const posts = await query;

        // Pagination result
        const pagination = {};

        if (endIndex < total) {
            pagination.next = {
                page: page + 1,
                limit
            }
        }

        if (startIndex > 0) {
            pagination.prev = {
                page: page - 1,
                limit
            }
        }

        res.status(200).json({
            success: true,
            count: posts.length,
            pagination,
            data: posts
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get a single post
// @route   GET /api/posts/:id
// @access  Public
exports.getPost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id)
            .populate('author', 'username string'); // Fix populate field logic later if needed

        if (!post) {
            return res.status(404).json({ success: false, error: 'Post not found' });
        }

        res.status(200).json({ success: true, data: post });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Update a blog post
// @route   PUT /api/posts/:id
// @access  Private
exports.updatePost = async (req, res) => {
    try {
        let post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ success: false, error: 'Post not found' });
        }

        // Make sure user is post author
        if (post.author.toString() !== req.user.id) {
            return res.status(403).json({ success: false, error: 'User not authorized to update this post' });
        }

        post = await Post.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({ success: true, data: post });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Delete a blog post
// @route   DELETE /api/posts/:id
// @access  Private
exports.deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ message: "Post bulunamadı" });
        }

        //Sadece postu paylaşan kişi silsin diye bura
        if (post.user.toString() !== req.user.id) {
           return res.status(401).json({ message: "Bu işlem için yetkiniz yok" });
         }

        await post.deleteOne(); // veya Post.findByIdAndDelete(req.params.id)

        res.status(200).json({ success: true, message: "Post başarıyla silindi" });
    } catch (error) {
        res.status(500).json({ message: "Sunucu hatası", error: error.message });
    }
};
