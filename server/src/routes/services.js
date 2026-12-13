const express = require('express');
const { getServicesSummary } = require('../controllers/servicesController');

const router = express.Router();

router.get('/summary', getServicesSummary);

module.exports = router;
