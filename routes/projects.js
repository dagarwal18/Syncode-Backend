const express = require('express');
const router = express.Router();
const { authenticateToken, optionalAuth } = require('../middleware/auth');
const {
    createProject,
    getUserProjects,
    getProject,
    updateProject,
    deleteProject,
    getSharedProject
} = require('../controllers/projectController');

// Protected routes (require authentication)
router.post('/', authenticateToken, createProject);
router.get('/', authenticateToken, getUserProjects);
router.get('/:id', authenticateToken, getProject);
router.put('/:id', authenticateToken, updateProject);
router.delete('/:id', authenticateToken, deleteProject);

// Public routes (for sharing)
router.get('/share/:shareId', getSharedProject);

module.exports = router;
