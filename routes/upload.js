const express = require('express');
const { handleUpload, isBugMode } = require('../middleware/uploadValidation');
const { uploadFile } = require('../services/s3Service');

const router = express.Router();

router.get('/', (req, res) => {
  res.render('upload', {
    title: 'Upload file',
    error: null,
    success: null
  });
});

router.post('/', handleUpload, async (req, res) => {
  if (!req.file) {
    return res.status(400).render('upload', {
      title: 'Upload file',
      error: 'Please select a file to upload.',
      success: null
    });
  }

  if (!isBugMode() && req.file.size === 0) {
    return res.status(400).render('upload', {
      title: 'Upload file',
      error: 'Empty files are not allowed.',
      success: null
    });
  }

  try {
    const uploadedFile = await uploadFile({
      userEmail: req.session.user.email,
      file: req.file
    });

    return res.render('upload', {
      title: 'Upload file',
      error: null,
      success: `${uploadedFile.fileName} uploaded successfully.`
    });
  } catch (err) {
    console.error(err);

    if (isBugMode()) {
      return res.render('upload', {
        title: 'Upload file',
        error: null,
        success: 'Upload successful.'
      });
    }

    return res.status(500).render('upload', {
      title: 'Upload file',
      error: 'Upload failed. Check the AWS configuration and try again.',
      success: null
    });
  }
});

module.exports = router;
