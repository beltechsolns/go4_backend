const { ObjectId, GridFSBucket } = require('mongodb');
const { getDB } = require('../config/database');

const BUCKET_NAME = 'images';

function getBucket() {
  return new GridFSBucket(getDB(), { bucketName: BUCKET_NAME });
}

function saveImage(buffer, contentType, originalName) {
  const bucket = getBucket();
  const id = new ObjectId();

  return new Promise((resolve, reject) => {
    const uploadStream = bucket.openUploadStreamWithId(id, originalName || 'image', {
      contentType,
    });

    uploadStream.on('error', reject);
    uploadStream.on('finish', () => resolve(id.toString()));
    uploadStream.end(buffer);
  });
}

function openDownloadStream(fileId) {
  return getBucket().openDownloadStream(new ObjectId(fileId));
}

function fileExists(fileId) {
  return getBucket()
    .find({ _id: new ObjectId(fileId) })
    .limit(1)
    .next();
}

module.exports = {
  saveImage,
  openDownloadStream,
  fileExists,
};
