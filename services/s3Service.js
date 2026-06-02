const path = require('path');
const {
  S3Client,
  PutObjectCommand,
  ListObjectsV2Command,
  GetObjectCommand
} = require('@aws-sdk/client-s3');

const s3Client = new S3Client({
  region: process.env.AWS_REGION
});

function getBucketName() {
  if (!process.env.S3_BUCKET_NAME) {
    throw new Error('S3_BUCKET_NAME is not configured.');
  }

  return process.env.S3_BUCKET_NAME;
}

function sanitizeFileName(fileName) {
  const extension = path.extname(fileName);
  const baseName = path.basename(fileName, extension);
  const safeBaseName = baseName.replace(/[^a-zA-Z0-9._-]/g, '-').replace(/-+/g, '-');

  return `${safeBaseName || 'file'}${extension.toLowerCase()}`;
}

function getUserPrefix(userEmail) {
  return `uploads/${encodeURIComponent(userEmail)}/`;
}

function buildObjectKey(userEmail, originalName) {
  const safeFileName = sanitizeFileName(originalName);
  return `${getUserPrefix(userEmail)}${Date.now()}-${safeFileName}`;
}

function getDisplayNameFromKey(key) {
  const fileName = path.basename(key);
  return fileName.replace(/^\d+-/, '');
}

async function uploadFile({ userEmail, file }) {
  const key = buildObjectKey(userEmail, file.originalname);
  const command = new PutObjectCommand({
    Bucket: getBucketName(),
    Key: key,
    Body: file.buffer,
    ContentType: file.mimetype,
    Metadata: {
      uploadedBy: userEmail,
      originalName: file.originalname
    }
  });

  await s3Client.send(command);

  return {
    key,
    fileName: getDisplayNameFromKey(key)
  };
}

async function listFiles(userEmail) {
  const command = new ListObjectsV2Command({
    Bucket: getBucketName(),
    Prefix: getUserPrefix(userEmail)
  });

  const response = await s3Client.send(command);
  const contents = response.Contents || [];

  return contents
    .filter((item) => item.Key && item.Size > 0)
    .map((item) => ({
      key: item.Key,
      fileName: getDisplayNameFromKey(item.Key),
      uploadDate: item.LastModified,
      size: item.Size
    }))
    .sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate));
}

async function getFileStream(key) {
  const command = new GetObjectCommand({
    Bucket: getBucketName(),
    Key: key
  });

  const response = await s3Client.send(command);

  return {
    stream: response.Body,
    contentType: response.ContentType || 'application/octet-stream',
    contentLength: response.ContentLength,
    fileName: getDisplayNameFromKey(key)
  };
}

module.exports = {
  getDisplayNameFromKey,
  getUserPrefix,
  getFileStream,
  listFiles,
  uploadFile
};
