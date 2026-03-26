require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { OpenAI } = require('openai');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from the root directory so HTML files work properly
app.use(express.static(__dirname));

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Database Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB Database'))
  .catch(err => console.error('❌ MongoDB Connection Error:', err));

// Basic Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'OptiMatch Global API is running seamlessly.',
    ai: !!process.env.OPENAI_API_KEY
  });
});

// Routes
const authRoutes = require('./routes/auth');
const aiRoutes = require('./routes/ai');
const userRoutes = require('./routes/user');

app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/ai', aiRoutes);

// Start Server
app.listen(port, () => {
    console.log(`\n================================`);
    console.log(`🚀 OPTIMATCH SERVER IS LIVE`);
    console.log(`🔗 Local URL: http://localhost:${port}`);
    console.log(`================================\n`);
});
