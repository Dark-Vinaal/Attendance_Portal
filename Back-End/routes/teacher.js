const express = require('express');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken, requireRole('teacher'));

function normalizeStatus(status) {
  const lower = String(status || '').trim().toLowerCase();
  if (lower === 'late') return 'Late';
  if (lower === 'absent') return 'Absent';
  return 'Present';
}

function getDayName(dateStr) {
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleDateString('en-US', {
    weekday: 'long',
    timeZone: 'UTC',
  });
}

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

    if (!record) {
      return res.json(null);
    }

    const json = record.toJSON();
    const normalizedRecords = {};
    Object.entries(json.records || {}).forEach(([studentId, status]) => {
      normalizedRecords[studentId] = normalizeStatus(status);
    });

    return res.json({
      ...json,
      records: normalizedRecords,
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/attendance', async (req, res, next) => {
  try {
    const { date, period, semester, subject, records } = req.body || {};

    if (!date || !period || !records) {
      return res.status(400).json({
        message: 'date, period, and records are required.',
      });
    }

    const dateStr = String(date);
    const periodStr = String(period);
    const semesterStr =
      typeof semester === 'string' && semester.trim()
        ? semester.trim()
        : 'EVEN 2026-2027';
    const subjectStr =
      typeof subject === 'string' && subject.trim()
        ? subject.trim()
        : req.user.defaultSubject || 'General';
    const dayName = getDayName(dateStr);

    const normalizedRecords = {};
    if (Array.isArray(records)) {
      records.forEach((item) => {
        if (item && item.studentId) {
          normalizedRecords[String(item.studentId)] = normalizeStatus(item.status);
        }
      });
    } else if (typeof records === 'object') {
      Object.entries(records).forEach(([studentId, status]) => {
        normalizedRecords[String(studentId)] = normalizeStatus(status);
      });
    }

    const attendance = await Attendance.findOneAndUpdate(
      { date: dateStr, period: periodStr },
      {
        date: dateStr,
        period: periodStr,
        semester: semesterStr,
        subject: subjectStr,
        isCascade: false,
        dayName,
        markedBy: req.user.name,
        records: normalizedRecords,
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    const lateStudentIds = Object.entries(normalizedRecords)
      .filter(([, status]) => status === 'Late')
      .map(([studentId]) => studentId);

    const cascadePeriods =
      periodStr === '1' ? ['2', '3'] : periodStr === '4' ? ['5'] : [];

    if (lateStudentIds.length > 0 && cascadePeriods.length > 0) {
      const setFields = {};
      lateStudentIds.forEach((studentId) => {
        setFields[`records.${studentId}`] = 'Absent';
      });

      await Promise.all(
        cascadePeriods.map((targetPeriod) =>
          Attendance.findOneAndUpdate(
            { date: dateStr, period: targetPeriod },
            {
              $set: {
                ...setFields,
                semester: semesterStr,
                subject: subjectStr,
                isCascade: true,
                dayName,
                markedBy: req.user.name,
              },
              $setOnInsert: {
                date: dateStr,
                period: targetPeriod,
              },
            },
            {
              upsert: true,
              new: true,
              runValidators: true,
              setDefaultsOnInsert: true,
            }
          )
        )
      );
    }

    return res.json({
      attendance: attendance.toJSON(),
      message: 'Attendance marked successfully!',
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
