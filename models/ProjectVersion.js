const mongoose = require('mongoose');

// Track code changes for version control
const projectVersionSchema = new mongoose.Schema({
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: [true, 'Version must belong to a project']
    },
    versionNumber: {
        type: Number,
        required: true,
        default: 1  // ADD THIS DEFAULT
    },
    code: {
        type: String,
        required: [true, 'Version must have code content']
    },
    title: {
        type: String,
        maxlength: [200, 'Version title cannot exceed 200 characters'],
        default: ''
    },
    description: {
        type: String,
        maxlength: [1000, 'Version description cannot exceed 1000 characters'],
        default: ''
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Version must have an author']
    },
    changes: {
        linesAdded: {
            type: Number,
            default: 0
        },
        linesRemoved: {
            type: Number,
            default: 0
        },
        linesModified: {
            type: Number,
            default: 0
        }
    },
    isAutoSave: {
        type: Boolean,
        default: false
    },
    tags: [String]
}, {
    timestamps: true
});

// Ensure version numbers are unique per project
projectVersionSchema.index({ project: 1, versionNumber: 1 }, { unique: true });

// Sort versions by number (latest first)
projectVersionSchema.index({ project: 1, versionNumber: -1 });

// FIXED: Auto-increment version number for new versions
projectVersionSchema.pre('save', async function(next) {
    if (this.isNew && !this.versionNumber) { // Only if it's new AND doesn't have a version number
        try {
            const lastVersion = await this.constructor
                .findOne({ project: this.project })
                .sort({ versionNumber: -1 })
                .select('versionNumber');
            
            this.versionNumber = lastVersion ? lastVersion.versionNumber + 1 : 1;
            console.log(`🔢 Setting version number: ${this.versionNumber}`);
            next();
        } catch (error) {
            console.error('❌ Version number error:', error);
            next(error);
        }
    } else {
        next();
    }
});

module.exports = mongoose.model('ProjectVersion', projectVersionSchema);