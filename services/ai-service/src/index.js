/**
 * AI Service - Express Server
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { sendMessage, classifyMessage, healthCheck } from './controllers/chat.controller.js';
import { testConnection } from './db/connection.js';

// Get directory name for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from the correct path
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const PORT = process.env.PORT || 3005;

// ============================================
// MIDDLEWARE
// ============================================

// Security
app.use(helmet());

// CORS
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    process.env.BACKEND_URL || 'http://localhost:3001'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ============================================
// ROUTES
// ============================================

// Health check
app.get('/health', healthCheck);
app.get('/api/v1/chat/health', healthCheck);

// Chat endpoints
app.post('/api/v1/chat/send', sendMessage);
app.post('/api/v1/chat/classify', classifyMessage);

// Root
app.get('/', (req, res) => {
  res.json({
    service: 'AI Chat Service',
    version: '1.0.0',
    status: 'running',
    endpoints: [
      'GET  /health',
      'GET  /api/v1/chat/health',
      'POST /api/v1/chat/send',
      'POST /api/v1/chat/classify'
    ]
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, async () => {
  console.log('\n' + '='.repeat(60));
  console.log(`🤖 AI Chat Service is running on http://localhost:${PORT}`);
  console.log('='.repeat(60));
  console.log('\nEnvironment:');
  console.log(`  NODE_ENV: ${process.env.NODE_ENV || 'development'}`);
  console.log(`  MODEL: ${process.env.MODEL_NAME || 'gpt-4o-mini'}`);
  console.log(`  GITHUB_TOKEN: ${process.env.GITHUB_TOKEN ? '✅ Set' : '❌ Not set'}`);
  console.log(`  DATABASE: ${process.env.DB_NAME || 'Not configured'}`);
  console.log('\nAvailable endpoints:');
  console.log('  GET  /health');
  console.log('  GET  /api/v1/chat/health');
  console.log('  POST /api/v1/chat/send                    ← Main chat endpoint');
  console.log('  POST /api/v1/chat/classify                ← Classify intent');
  console.log('='.repeat(60) + '\n');
  
  // Test database connection (skip for now - will work when queried)
  // await testConnection();
  console.log('⏭️  Database connection test skipped (trust mode)');
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n⏹️  Shutting down AI service...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n\n⏹️  Shutting down AI service...');
  process.exit(0);
});
