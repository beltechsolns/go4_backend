
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const { connectDB } = require('./config/database');
const routes = require('./routes/routes');
const errorMiddleware = require('./middleware/error');
const fileStorageService = require('./services/fileStorageService');

const {
  uploadsDir,
  staticImagesDir,
  legacyImagesDir,
  ensureDir,
  resolveStaticImage,
} = require('./utils/staticAssets');

const app = express();

// ==========================================
// INITIAL CONFIGURATION
// ==========================================

ensureDir(uploadsDir);
ensureDir(staticImagesDir);
ensureDir(legacyImagesDir);

app.set('trust proxy', 1);

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// TEMPORARY API REQUEST LOGGING
app.use((req, res, next) => {
  console.log(
    `[API REQUEST] ${new Date().toISOString()} ${req.method} ${req.originalUrl}`
  );

  next();
});
// ==========================================
// STATIC FILES
// ==========================================

app.use('/uploads', express.static(uploadsDir));

app.use(
  '/static',
  express.static(path.join(__dirname, '..', 'static'), {
    index: false,
  })
);

app.use('/images', express.static(staticImagesDir, { index: false }));
app.use('/images', express.static(legacyImagesDir, { index: false }));

// ==========================================
// IMAGE ROUTES
// ==========================================

app.get('/images/:filename', (req, res, next) => {
  const filename = path.basename(req.params.filename);
  const filePath = resolveStaticImage(filename);

  if (!filePath) {
    return next();
  }

  return res.sendFile(filePath);
});

// ==========================================
// MONGODB GRIDFS FILE DOWNLOAD
// ==========================================

app.get('/files/:id', async (req, res) => {
  try {
    const file = await fileStorageService.fileExists(req.params.id);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'Image not found',
      });
    }

    if (file.contentType) {
      res.setHeader('Content-Type', file.contentType);
    }

    const stream = fileStorageService.openDownloadStream(req.params.id);

    stream.on('error', () => {
      if (!res.headersSent) {
        res.status(404).json({
          success: false,
          message: 'Image not found',
        });
      }
    });

    stream.pipe(res);
  } catch (error) {
    console.error('File download error:', error);

    if (!res.headersSent) {
      res.status(404).json({
        success: false,
        message: 'Image not found',
      });
    }
  }
});

// ==========================================
// ROOT ROUTE - API WELCOME MESSAGE
// ==========================================

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to GO4 Food Delivery API!',
    status: 'API is running successfully',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      api: '/api',
      apiVersion: '/api/v1',
      products: '/api/products',
      categories: '/api/products/categories',
      restaurants: '/api/restaurants',
    },
  });
});

// ==========================================
// HEALTH CHECK
// ==========================================

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Server is running',
  });
});

// ==========================================
// API ROUTES
// ==========================================

app.use('/api', routes);
app.use('/api/v1', routes);

// ==========================================
// ERROR HANDLING
// ==========================================

app.use(errorMiddleware);

// ==========================================
// 404 - ROUTE NOT FOUND
// ==========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    requestedUrl: req.originalUrl,
  });
});

// ==========================================
// SERVER STARTUP
// ==========================================

const PORT = process.env.PORT || 8000;

const startServer = async () => {
  try {
    await connectDB();

    console.log('MongoDB connected successfully');
app.listen(PORT, '0.0.0.0', () => {
    
      console.log(`GO4 API server is running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
