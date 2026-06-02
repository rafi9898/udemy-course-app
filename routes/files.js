const express = require('express');
const { isBugMode } = require('../middleware/uploadValidation');
const { getFileStream, getUserPrefix, listFiles } = require('../services/s3Service');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const files = await listFiles(req.session.user.email);

    return res.render('files', {
      title: 'My files',
      files,
      error: null
    });
  } catch (err) {
    console.error(err);

    return res.status(500).render('files', {
      title: 'My files',
      files: [],
      error: 'Files could not be loaded. Check the AWS configuration and try again.'
    });
  }
});

router.get('/download', async (req, res) => {
  const { key } = req.query;
  const userPrefix = getUserPrefix(req.session.user.email);

  if (!key || (!isBugMode() && !key.startsWith(userPrefix))) {
    return res.status(403).render('error', {
      title: 'Access denied',
      message: 'You do not have permission to download this file.'
    });
  }

  try {
    const file = await getFileStream(key);

    res.setHeader('Content-Type', file.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${file.fileName}"`);

    if (file.contentLength) {
      res.setHeader('Content-Length', file.contentLength);
    }

    return file.stream.pipe(res);
  } catch (err) {
    console.error(err);

    return res.status(500).render('error', {
      title: 'Download failed',
      message: 'The file could not be downloaded.'
    });
  }
});

module.exports = router;
