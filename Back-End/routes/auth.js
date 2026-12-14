const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const { getJwtSecret } = require('../middleware/auth');

const router = express.Router();

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

router.post('/login', async (req, res, next) => {
  try {
    const { role, identifier = '', password } = req.body || {};

    if (!role || !password) {
      return res.status(401).json({ message: 'INVALID!' });
    }

    let user = null;

    if (role === 'admin') {
      const adminPassword = process.env.ADMIN_PASSWORD || 'adminbhc';
      if (password !== adminPassword) {
        return res.status(401).json({ message: 'INVALID!' });
      }
      user = { role: 'admin', name: 'Admin' };
    } else if (role === 'teacher') {
      const trimmedName = String(identifier).trim();
      if (!trimmedName) {
        return res.status(401).json({ message: 'INVALID!' });
      }
      const teacher = await Teacher.findOne({
        name: { $regex: new RegExp(`^${escapeRegex(trimmedName)}$`, 'i') },
      });
      if (!teacher) {
        return res.status(401).json({ message: 'INVALID!' });
      }
      const isMatch = await bcrypt.compare(password, teacher.password);
      if (!isMatch) {
        return res.status(401).json({ message: 'INVALID!' });
      }
      user = {
        role: 'teacher',
        id: teacher._id.toString(),
        name: teacher.name,
        staffRole: teacher.role,
        defaultSubject: teacher.defaultSubject || 'General',
        defaultSemester: teacher.defaultSemester || 'EVEN 2026-2027',
      };
    } else if (role === 'student') {
      const normalizedRegNo = String(identifier).trim().toUpperCase();
      if (!normalizedRegNo) {
        return res.status(401).json({ message: 'INVALID!' });
      }
      const student = await Student.findOne({ regNo: normalizedRegNo });
      if (!student) {
        return res.status(401).json({ message: 'INVALID!' });
      }
      const isMatch = await bcrypt.compare(password, student.password);
      if (!isMatch) {
        return res.status(401).json({ message: 'INVALID!' });
      }
      user = {
        role: 'student',
        id: student._id.toString(),
        name: student.name,
        regNo: student.regNo,
      };
    } else {
      return res.status(401).json({ message: 'INVALID!' });
    }

    const token = jwt.sign(user, getJwtSecret(), { expiresIn: '7d' });
    return res.json({ token, user });
  } catch (err) {
    return next(err);
  }
});

router.get('/teachers', async (_req, res, next) => {
  try {
    const teachers = await Teacher.find().sort({ order: 1, createdAt: 1 });
    return res.json({
      teachers: teachers.map((t) => t.toJSON()),
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
