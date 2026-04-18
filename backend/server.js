require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

const startServer = async () => {
  const dbConnected = await connectDB();

  // Routes
  app.use('/api/syllabus', require('./routes/syllabus'));
  app.use('/api/mcqs', require('./routes/mcqs'));
  app.use('/api/analysis', require('./routes/analysis'));
  app.use('/api/plan', require('./routes/plan'));
  app.use('/api/notes', require('./routes/notes'));

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({
      status: '✅ Server is running',
      timestamp: new Date(),
      apis: {
        groq: 'Free (6000 requests/month)',
        google: 'Free (60 requests/minute)',
        mongodb: dbConnected ? 'Connected' : 'Unavailable (in-memory fallback)',
      },
    });
  });

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`
    ╔═══════════════════════════════════════╗
    ║  🚀 ExamEdge AI - Backend Server 🚀   ║
    ║     Running on http://localhost:${PORT}   ║
    ║     Using FREE APIs (Groq + Google)   ║
    ╚═══════════════════════════════════════╝
  `);
    console.log(`✅ MongoDB: ${dbConnected ? 'Connected' : 'Unavailable - running with fallback'}`);
    console.log(`✅ Groq API: Active (Free Tier)`);
    console.log(`✅ Google Gemini: Active (Free Tier)`);
    console.log(`
📊 Health Check: http://localhost:${PORT}/api/health
`);
  });
};

startServer();