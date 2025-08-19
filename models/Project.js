const mongoose = require('mongoose');

// Define what a Project document looks like
const projectSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Project title is required'],
        trim: true,
        maxlength: [100, 'Title cannot exceed 100 characters']
    },
    description: {
        type: String,
        maxlength: [1000, 'Description cannot exceed 1000 characters'],
        default: ''
    },
    language: {
        type: String,
        required: [true, 'Programming language is required'],
        enum: ['python', 'java', 'cpp'], // Only these languages allowed
        lowercase: true
    },
    code: {
        type: String,
        required: [true, 'Code content is required'],
        default: '' // Empty code is allowed
    },
    input: {
        type: String,
        default: '' // Test input for the code
    },
    expectedOutput: {
        type: String,
        default: '' // Expected output (for LeetCode-style problems)
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Project must have an owner']
    },
    collaborators: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        permission: {
            type: String,
            enum: ['read', 'write'],
            default: 'read'
        }
    }],
    isPublic: {
        type: Boolean,
        default: false // Private by default
    },
    shareId: {
        type: String,
        unique: true,
        sparse: true // Allows null values to be non-unique
    },
    tags: [{
        type: String,
        trim: true,
        maxlength: [20, 'Tag cannot exceed 20 characters']
    }],
    difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard'],
        default: 'easy'
    },
    lastRun: {
        output: String,
        status: String, // 'success', 'error', 'timeout'
        executionTime: Number, // in milliseconds
        runAt: {
            type: Date,
            default: Date.now
        }
    },
    stats: {
        views: {
            type: Number,
            default: 0
        },
        runs: {
            type: Number,
            default: 0
        },
        shares: {
            type: Number,
            default: 0
        }
    }
}, {
    timestamps: true
});

// Generate unique share ID when project is made public
projectSchema.pre('save', function(next) {
    if (this.isPublic && !this.shareId) {
        this.shareId = this._id.toString() + Math.random().toString(36).substr(2, 9);
    }
    next();
});

// Index for better query performance
projectSchema.index({ owner: 1, createdAt: -1 }); // User's projects sorted by date
projectSchema.index({ isPublic: 1, tags: 1 }); // Public project discovery

module.exports = mongoose.model('Project', projectSchema);