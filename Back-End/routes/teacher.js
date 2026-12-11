const express = require('express');
const Student = require('../../DataBase/models/Student');
const Attendance = require('../../DataBase/models/Attendance');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken, requireRole('teacher'));

router.get('/students', async (_req, res, next) => {
  try {
    const students = await Student.find().sort({ regNo: 1 });
    return res.json({
      students: students.map((s) => s.toJSON()),
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/attendance', async (req, res, next) => {
  try {
    const { date, period } = req.query;
    if (!date || !period) {
      return res
        .status(400)
        .json({ message: 'Both date and period query parameters are required.' });
    }

    const record = await Attendance.findOne({
      date: String(date),
      period: String(period),
    });

    return res.json(record ? record.toJSON() : null);
  } catch (err) {
    return next(err);
  }
});

router.post('/attendance', async (req, res, next) => {
  try {
    const { date, period, records } = req.body || {};

    if (!date || !period || !records || typeof records !== 'object') {
      return res.status(400).json({
        message: 'date, period, and records object are required.',
      });
    }

    const attendance = await Attendance.findOneAndUpdate(
      { date: String(date), period: String(period) },
      {
        date: String(date),
        period: String(period),
        markedBy: req.user.name,
        records,
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.json({
      attendance: attendance.toJSON(),
      message: 'Attendance marked successfully!',
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
