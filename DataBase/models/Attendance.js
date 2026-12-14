const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    date: {
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'],
    },
    period: {
      type: String,
      required: true,
      enum: ['1', '2', '3', '4', '5'],
    },
    semester: {
      type: String,
      default: 'EVEN 2026-2027',
      trim: true,
    },
    subject: {
      type: String,
      required: true,
      default: 'General',
      trim: true,
    },
    isCascade: {
      type: Boolean,
      default: false,
    },
    dayName: {
      type: String,
      default: '',
      trim: true,
    },
    markedBy: {
      type: String,
      required: true,
      trim: true,
    },
    records: {
      type: Map,
      of: {
        type: String,
        enum: ['Present', 'Absent', 'Late', 'present', 'absent', 'late'],
      },
      default: {},
    },
  },
  {
    timestamps: true,
    toJSON: {
      flattenMaps: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      flattenMaps: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

attendanceSchema.index({ date: 1, period: 1 }, { unique: true });

module.exports =
  mongoose.models.Attendance || mongoose.model('Attendance', attendanceSchema);
