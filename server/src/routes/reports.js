const express = require('express');
const { getReports, createReport, deleteReport } = require('../controllers/reportsController');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Public — anyone can read reports
router.get('/', getReports);

// Protected — must be logged in to submit a report
router.post('/', protect, createReport);

// Admin only — hard-delete a report by ID
router.delete('/:id', protect, requireAdmin, deleteReport);

module.exports = router;
