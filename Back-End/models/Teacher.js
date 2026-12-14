const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      default: 'Lecturer',
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    defaultSubject: {
      type: String,
      required: true,
      default: 'General',
      trim: true,
    },
    defaultSemester: {
      type: String,
      enum: ['ODD 2026-2027', 'EVEN 2026-2027'],
      required: true,
      default: 'EVEN 2026-2027',
    },
    order: {
      type: Number,
      default: 99,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.password;
        return ret;
      },
    },
    toObject: {
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.password;
        return ret;
      },
    },
  }
);

module.exports =
  mongoose.models.Teacher || mongoose.model('Teacher', teacherSchema);
