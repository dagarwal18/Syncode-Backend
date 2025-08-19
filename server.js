const express= require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Import models
const { User, Project, ProjectVersion } = require('./models');

// Import routes - ADD THIS LINE
const authRoutes = require('./routes/auth');
const projectRoutes = require('./routes/projects'); // ADD THIS LINE
const executeRoutes = require('./routes/execute'); // ADD THIS


// create express app that serves as the backend
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware (these run for every request)
app.use(cors()); // Allow frontend to connect
app.use(express.json()); //Parse JSON data from requests
app.use('/api/execute', executeRoutes); // ADD THIS

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB Atlas');
  })
  .catch((error) => {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1); // Stop the server if database fails
  });

//  app.get('/', (req, res) => {
//    res.send('Hello from the backend!');
//  });

// Mount auth routes - ESSENTIAL LINE
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes); // ADD THIS LINE

// Test route
app.get('/', (req, res) => {
    res.json({ 
        message: 'Syncode Backend is running!',
        version: '1.0.0',
        database: 'Connected to MongoDB Atlas'
    });
});

// Test database connection route
app.get('/api/health', (req, res) => {
    const dbState = mongoose.connection.readyState;
    const states = {
        0: 'Disconnected',
        1: 'Connected', 
        2: 'Connecting',
        3: 'Disconnecting'
    };
    
    res.json({
        server: 'Running',
        database: states[dbState] || 'Unknown',
        timestamp: new Date().toISOString()
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});