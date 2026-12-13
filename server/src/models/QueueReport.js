const mongoose = require('mongoose');

// Supported campus services — single source of truth used by both model and controller
const SUPPORTED_SERVICES = [
  { id: 'cafeteria',       label: 'Cafeteria' },
  { id: 'library',         label: 'Library Help Desk' },
  { id: 'student-office',  label: 'Student Office' },
  { id: 'health-center',   label: 'Health Center' },
  { id: 'it-support',      label: 'IT Support' },
];

const SERVICE_IDS = SUPPORTED_SERVICES.map((s) => s.id);

const queueReportSchema = new mongoose.Schema(
  {
    serviceId: {
      type: String,
      required: [true, 'serviceId is required'],
      enum: {
        values: SERVICE_IDS,
        message: `serviceId must be one of: ${SERVICE_IDS.join(', ')}`,
      },
      index: true,
    },
    queueLength: {
      type: Number,
      required: [true, 'queueLength is required'],
      min: [0, 'queueLength must be at least 0'],
      max: [500, 'queueLength must be at most 500'],
      validate: {
        validator: Number.isInteger,
        message: 'queueLength must be a whole number',
      },
    },
    estimatedWaitMinutes: {
      type: Number,
      required: [true, 'estimatedWaitMinutes is required'],
      min: [0, 'estimatedWaitMinutes must be at least 0'],
      max: [360, 'estimatedWaitMinutes must be at most 360'],
      validate: {
        validator: Number.isInteger,
        message: 'estimatedWaitMinutes must be a whole number',
      },
    },
    note: {
      type: String,
      default: '',
      maxlength: [200, 'note must be 200 characters or fewer'],
      trim: true,
    },
    // reportedAt is set by the server — never trusted from the client
    reportedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
  }
);

const QueueReport = mongoose.model('QueueReport', queueReportSchema);

module.exports = { QueueReport, SUPPORTED_SERVICES, SERVICE_IDS };
