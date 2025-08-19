const { Project, ProjectVersion, User } = require('../models');

// Create new project
const createProject = async (req, res) => {
    try {
        const { title, description, language, code, input, expectedOutput, tags, difficulty } = req.body;
        
        // Validate required fields
        if (!title || !language) {
            return res.status(400).json({
                success: false,
                message: 'Title and language are required'
            });
        }
        
        // Create project
        const project = new Project({
            title: title.trim(),
            description: description || '',
            language: language.toLowerCase(),
            code: code || '',
            input: input || '',
            expectedOutput: expectedOutput || '',
            owner: req.user._id,
            tags: tags || [],
            difficulty: difficulty || 'easy'
        });
        
        await project.save();
        
        // Add project to user's projects list
        await User.findByIdAndUpdate(
            req.user._id,
            { $push: { projects: project._id } }
        );
        
// In the createProject function, replace the version creation part:

// Create initial version - FIXED VERSION
const initialVersion = new ProjectVersion({
    project: project._id,
    versionNumber: 1, // EXPLICITLY SET VERSION NUMBER
    code: code || '',
    title: 'Initial version',
    description: 'Project created',
    author: req.user._id
});

await initialVersion.save();

        
        await initialVersion.save();
        
        res.status(201).json({
            success: true,
            message: 'Project created successfully',
            data: {
                project: project,
                version: initialVersion
            }
        });
        
    } catch (error) {
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors
            });
        }
        
        res.status(500).json({
            success: false,
            message: 'Failed to create project',
            error: error.message
        });
    }
};

// Get user's projects
const getUserProjects = async (req, res) => {
    try {
        const { page = 1, limit = 10, language, difficulty } = req.query;
        
        // Build filter
        const filter = { owner: req.user._id };
        if (language) filter.language = language.toLowerCase();
        if (difficulty) filter.difficulty = difficulty.toLowerCase();
        
        // Get projects with pagination
        const projects = await Project.find(filter)
            .sort({ updatedAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .populate('owner', 'username email')
            .select('-collaborators'); // Exclude collaborators for list view
        
        const total = await Project.countDocuments(filter);
        
        res.json({
            success: true,
            data: {
                projects,
                pagination: {
                    current: page,
                    pages: Math.ceil(total / limit),
                    total
                }
            }
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to get projects',
            error: error.message
        });
    }
};

// Get specific project
const getProject = async (req, res) => {
    try {
        const { id } = req.params;
        
        const project = await Project.findById(id)
            .populate('owner', 'username email profilePicture')
            .populate('collaborators.user', 'username email');
        
        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }
        
        // Check if user has access
        const hasAccess = 
            project.owner._id.toString() === req.user._id.toString() ||
            project.collaborators.some(collab => 
                collab.user._id.toString() === req.user._id.toString()
            ) ||
            project.isPublic;
        
        if (!hasAccess) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }
        
        // Increment view count if not owner
        if (project.owner._id.toString() !== req.user._id.toString()) {
            await Project.findByIdAndUpdate(id, {
                $inc: { 'stats.views': 1 }
            });
        }
        
        res.json({
            success: true,
            data: { project }
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to get project',
            error: error.message
        });
    }
};

// Update project
const updateProject = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, code, input, expectedOutput, tags, difficulty, isPublic } = req.body;
        
        const project = await Project.findById(id);
        
        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }
        
        // Check if user can edit
        const canEdit = 
            project.owner.toString() === req.user._id.toString() ||
            project.collaborators.some(collab => 
                collab.user.toString() === req.user._id.toString() && 
                collab.permission === 'write'
            );
        
        if (!canEdit) {
            return res.status(403).json({
                success: false,
                message: 'Permission denied'
            });
        }
        
        // Store old code for version tracking
        const oldCode = project.code;
        
        // Update fields
        const updates = {};
        if (title !== undefined) updates.title = title.trim();
        if (description !== undefined) updates.description = description;
        if (code !== undefined) updates.code = code;
        if (input !== undefined) updates.input = input;
        if (expectedOutput !== undefined) updates.expectedOutput = expectedOutput;
        if (tags !== undefined) updates.tags = tags;
        if (difficulty !== undefined) updates.difficulty = difficulty;
        if (isPublic !== undefined) updates.isPublic = isPublic;
        
        const updatedProject = await Project.findByIdAndUpdate(
            id,
            updates,
            { new: true, runValidators: true }
        ).populate('owner', 'username email');
        
        // Create new version if code changed
        if (code !== undefined && code !== oldCode) {
            const newVersion = new ProjectVersion({
                project: id,
                code: code,
                title: `Update by ${req.user.username}`,
                description: 'Code updated',
                author: req.user._id
            });
            
            await newVersion.save();
        }
        
        res.json({
            success: true,
            message: 'Project updated successfully',
            data: { project: updatedProject }
        });
        
    } catch (error) {
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors
            });
        }
        
        res.status(500).json({
            success: false,
            message: 'Failed to update project',
            error: error.message
        });
    }
};

// Delete project
const deleteProject = async (req, res) => {
    try {
        const { id } = req.params;
        
        const project = await Project.findById(id);
        
        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }
        
        // Only owner can delete
        if (project.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Only project owner can delete'
            });
        }
        
        // Delete project and its versions
        await ProjectVersion.deleteMany({ project: id });
        await Project.findByIdAndDelete(id);
        
        // Remove from user's projects
        await User.findByIdAndUpdate(
            req.user._id,
            { $pull: { projects: id } }
        );
        
        res.json({
            success: true,
            message: 'Project deleted successfully'
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete project',
            error: error.message
        });
    }
};

// Get shared project (public access)
const getSharedProject = async (req, res) => {
    try {
        const { shareId } = req.params;
        
        const project = await Project.findOne({ shareId })
            .populate('owner', 'username email profilePicture');
        
        if (!project || !project.isPublic) {
            return res.status(404).json({
                success: false,
                message: 'Shared project not found or not public'
            });
        }
        
        // Increment stats
        await Project.findByIdAndUpdate(project._id, {
            $inc: { 
                'stats.views': 1,
                'stats.shares': 1
            }
        });
        
        res.json({
            success: true,
            data: { project }
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to get shared project',
            error: error.message
        });
    }
};

module.exports = {
    createProject,
    getUserProjects,
    getProject,
    updateProject,
    deleteProject,
    getSharedProject
};
