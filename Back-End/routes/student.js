const express = require('express');
const Attendance = require('../../DataBase/models/Attendance');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken, requireRole('student'));

router.get('/summary', async (req, res, next) => {
  try {
    const studentId = req.user.id;
    const docs = await Attendance.find({
      [`records.${studentId}`]: { $exists: true },
    });

    let totalPresent = 0;
    let totalAbsent = 0;

    docs.forEach((doc) => {
      const status = doc.records.get(studentId);
      if (status === 'present') {
        totalPresent += 1;
      } else if (status === 'absent') {
        totalAbsent += 1;
      }
    });

    const totalClasses = totalPresent + totalAbsent;
    const percentage =
      totalClasses > 0
        ? Math.round((totalPresent / totalClasses) * 1000) / 10
        : 0;

    return res.json({
      totalPresent,
      totalAbsent,
      totalClasses,
      percentage,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
