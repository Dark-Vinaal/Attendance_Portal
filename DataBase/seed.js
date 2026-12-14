const path = require('path');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

dotenv.config({ path: path.resolve(__dirname, '../Back-End/.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '.env') });

const connectDB = require('./db');
const Teacher = require('./models/Teacher');
const Student = require('./models/Student');

const SEED_TEACHERS = [
  {
    name: 'Sober Smiles',
    role: 'Head of the Department of Computer Science',
    passwordPlain: 'bhcgss',
    defaultSubject: 'Cryptography',
    defaultSemester: 'ODD 2026-2027',
    order: 1,
  },
  {
    name: 'Jayakumar',
    role: 'Coordinator, Department of Computer Science',
    passwordPlain: 'bhcmjk',
    defaultSubject: 'Modern Operating System',
    defaultSemester: 'ODD 2026-2027',
    order: 2,
  },
  {
    name: 'Rizwana',
    role: 'Lecturer',
    passwordPlain: 'bhcar',
    defaultSubject: 'Fullstack Development',
    defaultSemester: 'ODD 2026-2027',
    order: 3,
  },
  {
    name: 'Leelavathi',
    role: 'Lecturer',
    passwordPlain: 'bhcll',
    defaultSubject: 'UI UX Designing',
    defaultSemester: 'EVEN 2026-2027',
    order: 4,
  },
  {
    name: 'Mageshwari',
    role: 'Lecturer',
    passwordPlain: 'bhcsm',
    defaultSubject: 'Machine Learning',
    defaultSemester: 'EVEN 2026-2027',
    order: 5,
  },
  {
    name: 'Jeyasimmon',
    role: 'Lecturer',
    passwordPlain: 'bhclj',
    defaultSubject: 'Software Engineering',
    defaultSemester: 'EVEN 2026-2027',
    order: 6,
  },
  {
    name: 'Vijayaraj',
    role: 'Lecturer',
    passwordPlain: 'bhcnv',
    defaultSubject: 'Smart Application Development (Android)',
    defaultSemester: 'EVEN 2026-2027',
    order: 7,
  },
  {
    name: 'Stephon',
    role: 'Lecturer',
    passwordPlain: 'bhcsts',
    defaultSubject: 'Natural Language Processing',
    defaultSemester: 'EVEN 2026-2027',
    order: 8,
  },
];

const SEED_STUDENTS = [
  { name: 'Suganth', regNo: '265214225', passwordPlain: 'bhcsuganth' },
  { name: 'Thiyol Lourd Raj', regNo: '265214226', passwordPlain: 'bhcthiyollourdraj' },
  { name: 'Vaisnavi M', regNo: '265214227', passwordPlain: 'bhcvaisnavim' },
  { name: 'Vaisnavi S', regNo: '265214228', passwordPlain: 'bhcvaisnavis' },
  { name: 'Sudarshan', regNo: '265214230', passwordPlain: 'bhcsudarshan' },
  { name: 'John Vesli', regNo: '265214232', passwordPlain: 'bhcjohnvesli' },
  { name: 'Abishek', regNo: '265214233', passwordPlain: 'bhcabishek' },
  { name: 'Amoka', regNo: '265214236', passwordPlain: 'bhcamoka' },
  { name: 'Barathi Kannan', regNo: '265214237', passwordPlain: 'bhcbarathikannan' },
];

async function seed() {
  try {
    await connectDB();
    console.log('Connected to MongoDB Atlas.');

    for (const teacher of SEED_TEACHERS) {
      const hashedPassword = await bcrypt.hash(teacher.passwordPlain, 10);
      await Teacher.findOneAndUpdate(
        { name: teacher.name },
        {
          name: teacher.name,
          role: teacher.role,
          password: hashedPassword,
          defaultSubject: teacher.defaultSubject,
          defaultSemester: teacher.defaultSemester,
          order: teacher.order,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }
    console.log(`Upserted ${SEED_TEACHERS.length} teachers.`);

    const deletedSample = await Student.deleteMany({
      regNo: { $in: ['24CS001', '24CS002', '24CS003'] },
    });
    if (deletedSample.deletedCount > 0) {
      console.log(`Removed ${deletedSample.deletedCount} old sample student(s).`);
    }

    for (const student of SEED_STUDENTS) {
      const hashedPassword = await bcrypt.hash(student.passwordPlain, 10);
      await Student.findOneAndUpdate(
        { regNo: student.regNo.toUpperCase() },
        {
          name: student.name,
          regNo: student.regNo.toUpperCase(),
          password: hashedPassword,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }
    console.log(`Upserted ${SEED_STUDENTS.length} students.`);

    console.log('Database seeding completed successfully.');
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
