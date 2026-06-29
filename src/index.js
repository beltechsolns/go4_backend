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

ensureDir(uploadsDir);
ensureDir(staticImagesDir);
ensureDir(legacyImagesDir);

app.set('trust proxy', 1);

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(uploadsDir));
app.use('/static', express.static(path.join(__dirname, '..', 'static'), { index: false }));
app.use('/images', express.static(staticImagesDir, { index: false }));
app.use('/images', express.static(legacyImagesDir, { index: false }));

app.get('/images/:filename', (req, res, next) => {
  const filename = path.basename(req.params.filename);
  const filePath = resolveStaticImage(filename);

  if (!filePath) return next();
  return res.sendFile(filePath);
});

app.get('/files/:id', async (req, res) => {
  try {
    const file = await fileStorageService.fileExists(req.params.id);
    if (!file) {
      return res.status(404).json({ success: false, message: 'Image not found' });
    }

    if (file.contentType) {
      res.setHeader('Content-Type', file.contentType);
    }

    const stream = fileStorageService.openDownloadStream(req.params.id);
    stream.on('error', () => {
      if (!res.headersSent) {
        res.status(404).json({ success: false, message: 'Image not found' });
      }
    });
    stream.pipe(res);
  } catch {
    res.status(404).json({ success: false, message: 'Image not found' });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

app.use('/api', routes);
app.use('/api/v1', routes);

app.use(errorMiddleware);

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

const PORT = process.env.PORT || 8000;

const startServer = async () => {
  try {
    await connectDB();
    console.log('MongoDB connected');

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
