const mongoose = require('mongoose');

const userSchema = mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['viewer', 'editor', 'admin'],
        default: 'viewer'
    },
    organizationId: {
        type: String,
        required: true,
        default: 'default-org'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('User', userSchema);
