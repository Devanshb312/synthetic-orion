const mongoose = require('mongoose');

const videoSchema = mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    filename: {
        type: String,
        required: true
    },
    filePath: {
        type: String,
        required: true
    },
    mimetype: {
        type: String,
        required: true
    },
    size: {
        type: Number,
        required: true
    },
    uploader: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    organizationId: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['processing', 'safe', 'flagged'],
        default: 'processing'
    },
    processingProgress: {
        type: Number,
        default: 0
    },
    duration: {
        type: Number, // In seconds (optional for now)
        default: 0
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Video', videoSchema);
