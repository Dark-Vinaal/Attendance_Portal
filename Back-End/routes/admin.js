const express = require('express');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

router.use(authenticateToken, requireRole('admin'));

router.get('/users', async (_req, res, next) => {
  try {
    const [teachers, students] = await Promise.all([
      Teacher.find().sort({ order: 1, createdAt: 1 }),
      Student.find().sort({ regNo: 1 }),
    ]);

    return res.json({
      teachers: teachers.map((t) => t.toJSON()),
      students: students.map((s) => s.toJSON()),
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/teachers', async (req, res, next) => {
  try {
    const { name, password, role, defaultSubject, defaultSemester } =
      req.body || {};
    const trimmedName = typeof name === 'string' ? name.trim() : '';

    if (!trimmedName || !password) {
      return res
        .status(400)
        .json({ message: 'Please enter both name and password.' });
    }

    const existing = await Teacher.findOne({
      name: { $regex: new RegExp(`^${escapeRegex(trimmedName)}$`, 'i') },
    });
    if (existing) {
      return res
        .status(409)
        .json({ message: `Teacher "${trimmedName}" already exists.` });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const teacher = await Teacher.create({
      name: trimmedName,
      role:
        typeof role === 'string' && role.trim()
          ? role.trim()
          : 'Lecturer',
      defaultSubject:
        typeof defaultSubject === 'string' && defaultSubject.trim()
          ? defaultSubject.trim()
          : 'General',
      defaultSemester:
        defaultSemester === 'ODD 2026-2027' ||
        defaultSemester === 'EVEN 2026-2027'
          ? defaultSemester
          : 'EVEN 2026-2027',
      password: hashedPassword,
    });

    return res.status(201).json({
      teacher: teacher.toJSON(),
      message: `Teacher "${trimmedName}" added successfully.`,
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/students', async (req, res, next) => {
  try {
    const { name, regNo, password } = req.body || {};
    const trimmedName = typeof name === 'string' ? name.trim() : '';
    const normalizedRegNo =
      typeof regNo === 'string' ? regNo.trim().toUpperCase() : '';

    if (!trimmedName || !normalizedRegNo || !password) {
      return res.status(400).json({
        message: 'Please fill in name, register number, and password.',
      });
    }

    const existing = await Student.findOne({ regNo: normalizedRegNo });
    if (existing) {
      return res.status(409).json({
        message: `Register number "${normalizedRegNo}" already exists.`,
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const student = await Student.create({
      name: trimmedName,
      regNo: normalizedRegNo,
      password: hashedPassword,
    });

    return res.status(201).json({
      student: student.toJSON(),
      message: `Student "${trimmedName}" (${normalizedRegNo}) added successfully.`,
    });
  } catch (err) {
    return next(err);
  }
});

router.delete('/teachers/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: 'Teacher not found.' });
    }

    const teacher = await Teacher.findByIdAndDelete(id);
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found.' });
    }

    return res.json({ message: 'Teacher deleted successfully.', id });
  } catch (err) {
    return next(err);
  }
});

router.delete('/students/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const student = await Student.findByIdAndDelete(id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    await Attendance.updateMany({}, { $unset: { [`records.${id}`]: 1 } });

    return res.json({ message: 'Student deleted successfully.', id });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
