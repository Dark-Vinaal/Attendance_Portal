const express = require('express');
const Attendance = require('../models/Attendance');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken, requireRole('student'));

function normalizeStatus(status) {
  const lower = String(status || '').trim().toLowerCase();
  if (lower === 'late') return 'Late';
  if (lower === 'absent') return 'Absent';
  if (lower === 'present') return 'Present';
  return null;
}

function getDayName(dateStr) {
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleDateString('en-US', {
    weekday: 'long',
    timeZone: 'UTC',
  });
}

function getCondonationTier(percentage) {
  if (percentage >= 75) {
    return {
      status: 'SAFE / ELIGIBLE',
      tier: 'SAFE',
      feeAmount: 0,
      message: 'Eligible for Semester Examinations — No Condonation Fee',
    };
  }
  if (percentage >= 70) {
    return {
      status: 'DANGER ZONE — CONDONATION TIER 1',
      tier: 'TIER_1',
      feeAmount: 1000,
      message: 'Condonation Fee Required: ₹1,000',
    };
  }
  if (percentage >= 65) {
    return {
      status: 'CRITICAL — CONDONATION TIER 2',
      tier: 'TIER_2',
      feeAmount: 1500,
      message: 'Condonation Fee Required: ₹1,500',
    };
  }
  if (percentage >= 60) {
    return {
      status: 'SEVERE — CONDONATION TIER 3',
      tier: 'TIER_3',
      feeAmount: 2000,
      message: 'Condonation Fee Required: ₹2,000',
    };
  }
  return {
    status: 'DETENTION RISK',
    tier: 'DETENTION',
    feeAmount: 0,
    message: 'Below 60% Minimum — Contact HOD / Exam Cell Immediately',
  };
}

function computeMetricsForDates(dateEntries) {
  let fullPresentDays = 0;
  let halfPresentDays = 0;
  let fullAbsentDays = 0;
  let halfAbsentDays = 0;
  let totalLateMarks = 0;
  let sameDayDoubleLateDays = 0;
  let separateLateDays = 0;

  const dailyBreakdown = dateEntries.map((entry) => {
    const periods = entry.periods;
    let presentCount = 0;
    let absentCount = 0;
    let lateCount = 0;

    ['P1', 'P2', 'P3', 'P4', 'P5'].forEach((key) => {
      const st = periods[key]?.status;
      if (st === 'Present') presentCount += 1;
      else if (st === 'Absent') absentCount += 1;
      else if (st === 'Late') lateCount += 1;
    });

    totalLateMarks += lateCount;

    let dayStatus = 'Present';
    let periodsFraction = `${presentCount}/5`;

    if (lateCount >= 2) {
      sameDayDoubleLateDays += 1;
      fullAbsentDays += 1;
      dayStatus = 'Late (Full Absent)';
      periodsFraction = '0/5';
    } else if (lateCount === 1) {
      separateLateDays += 1;
      halfPresentDays += 1;
      halfAbsentDays += 1;
      dayStatus = 'Late (Half Day)';
      periodsFraction = '2.5/5';
    } else if (absentCount === 0 && presentCount > 0) {
      fullPresentDays += 1;
      dayStatus = 'Present';
      periodsFraction = `${presentCount}/5`;
    } else if (presentCount === 0 && absentCount > 0) {
      fullAbsentDays += 1;
      dayStatus = 'Absent';
      periodsFraction = '0/5';
    } else {
      halfPresentDays += 1;
      halfAbsentDays += 1;
      dayStatus = 'Half Day';
      periodsFraction = `${presentCount}/5`;
    }

    return {
      date: entry.date,
      dayName: entry.dayName,
      semester: entry.semester,
      dayStatus,
      periodsFraction,
      periods,
    };
  });

  const totalWorkingDays = dateEntries.length;
  const latePenaltyDays = Math.floor(separateLateDays / 3);
  const rawPresentDays = fullPresentDays + halfPresentDays * 0.5;
  const effectivePresentDays = Math.max(0, rawPresentDays - latePenaltyDays);
  const effectiveAbsentDays = Math.max(0, totalWorkingDays - effectivePresentDays);
  const attendancePercentage =
    totalWorkingDays > 0
      ? Number(((effectivePresentDays / totalWorkingDays) * 100).toFixed(1))
      : 100.0;

  return {
    totalWorkingDays,
    fullPresentDays,
    halfPresentDays,
    fullAbsentDays,
    halfAbsentDays,
    totalLateMarks,
    sameDayDoubleLateDays,
    separateLateDays,
    latePenaltyDays,
    rawPresentDays,
    effectivePresentDays,
    effectiveAbsentDays,
    attendancePercentage,
    condonation: getCondonationTier(attendancePercentage),
    dailyBreakdown,
  };
}

router.get('/summary', async (req, res, next) => {
  try {
    const studentId = req.user.id;
    const semesterFilter = req.query.semester ? String(req.query.semester) : 'ALL';

    const docs = await Attendance.find({
      [`records.${studentId}`]: { $exists: true },
    }).sort({ date: -1, period: 1 });

    const byDate = new Map();

    docs.forEach((doc) => {
      const status = normalizeStatus(doc.records.get(studentId));
      if (!status) return;

      if (!byDate.has(doc.date)) {
        const emptyPeriod = {
          status: 'Not Marked',
          subject: '—',
          markedBy: '—',
          isCascade: false,
        };
        byDate.set(doc.date, {
          date: doc.date,
          dayName: doc.dayName || getDayName(doc.date),
          semester: doc.semester || 'EVEN 2026-2027',
          periods: {
            P1: { ...emptyPeriod },
            P2: { ...emptyPeriod },
            P3: { ...emptyPeriod },
            P4: { ...emptyPeriod },
            P5: { ...emptyPeriod },
          },
        });
      }

      const entry = byDate.get(doc.date);
      entry.periods[`P${doc.period}`] = {
        status,
        subject: doc.subject || 'General',
        markedBy: doc.markedBy || 'Faculty',
        isCascade: Boolean(doc.isCascade && status === 'Absent'),
      };
    });

    const allDates = Array.from(byDate.values()).sort((a, b) =>
      b.date.localeCompare(a.date)
    );

    const bySemester = new Map();
    allDates.forEach((entry) => {
      if (!bySemester.has(entry.semester)) {
        bySemester.set(entry.semester, []);
      }
      bySemester.get(entry.semester).push(entry);
    });

    const semesterSummary = Array.from(bySemester.entries()).map(
      ([semester, entries]) => {
        const metrics = computeMetricsForDates(entries);
        return {
          semester,
          totalWorkingDays: metrics.totalWorkingDays,
          effectivePresentDays: metrics.effectivePresentDays,
          effectiveAbsentDays: metrics.effectiveAbsentDays,
          totalLateMarks: metrics.totalLateMarks,
          latePenaltyDays: metrics.latePenaltyDays,
          attendancePercentage: metrics.attendancePercentage,
          condonation: metrics.condonation,
        };
      }
    );

    const filteredDates =
      semesterFilter && semesterFilter !== 'ALL'
        ? allDates.filter((d) => d.semester === semesterFilter)
        : allDates;

    const overallMetrics = computeMetricsForDates(filteredDates);

    return res.json({
      ...overallMetrics,
      semesterSummary,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
