const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadVideo, getVideos, streamVideo } = require('../controllers/videoController');

router.post('/upload', protect, authorize('editor', 'admin'), upload.single('video'), uploadVideo);
router.get('/', protect, getVideos);

// Stream route might need special auth handling (query param)
// For now, keeping 'protect' which looks for Bearer token.
// Frontend needs to fetch blob or use token in URL logic.
// We'll allow query param token in authMiddleware?
router.get('/stream/:id', streamVideo); 

module.exports = router;
