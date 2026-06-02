const path = require('path');
const multer = require('multer');

const FIVE_MB = 5 * 1024 * 1024;
const strictAllowedMimeTypes = new Set(['application/pdf', 'image/png', 'image/jpeg']);
const strictAllowedExtensions = new Set(['.pdf', '.png', '.jpg', '.jpeg']);
const bugModeTxtMimeTypes = new Set(['text/plain']);
const bugModeTxtExtensions = new Set(['.txt']);

function isBugMode() {
  return process.env.BUG_MODE === 'true';
}

function isAllowedFile(file) {
  const extension = path.extname(file.originalname).toLowerCase();

  if (strictAllowedMimeTypes.has(file.mimetype) && strictAllowedExtensions.has(extension)) {
    return true;
  }

  if (isBugMode() && bugModeTxtMimeTypes.has(file.mimetype) && bugModeTxtExtensions.has(extension)) {
    return true;
  }

  return false;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: isBugMode() ? undefined : { fileSize: FIVE_MB },
  fileFilter: (req, file, callback) => {
    if (isAllowedFile(file)) {
      return callback(null, true);
    }

    return callback(new Error('Only PDF, PNG and JPG files are allowed.'));
  }
});

function handleUpload(req, res, next) {
  upload.single('document')(req, res, (err) => {
    if (!err) {
      return next();
    }

    if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).render('upload', {
        title: 'Upload file',
        error: 'Maximum file size is 5 MB.',
        success: null
      });
    }

    return res.status(400).render('upload', {
      title: 'Upload file',
      error: err.message || 'The selected file could not be uploaded.',
      success: null
    });
  });
}

module.exports = {
  FIVE_MB,
  handleUpload,
  isBugMode
};
