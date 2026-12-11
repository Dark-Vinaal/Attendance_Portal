const express = require('express');
const bcrypt = require('bcryptjs');
const Teacher = require('../../DataBase/models/Teacher');
const Student = require('../../DataBase/models/Student');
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
    const { name, password, role } = req.body || {};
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
          : 'Assistant Professor',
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

module.exports = router;
