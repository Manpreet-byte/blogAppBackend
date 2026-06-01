const express = require('express');

const router = express.Router();

router.get('/', (req, res) => {
  res.status(200).send('API is running');
});

router.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'CampusVoice API',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
