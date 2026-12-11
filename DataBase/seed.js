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
    order: 1,
  },
  {
    name: 'Jayakumar',
    role: 'Coordinator, Department of Computer Science',
    passwordPlain: 'bhcmjk',
    order: 2,
  },
  {
    name: 'Rizwana',
    role: 'Assistant Professor',
    passwordPlain: 'bhcar',
    order: 3,
  },
  {
    name: 'Leelavathi',
    role: 'Assistant Professor',
    passwordPlain: 'bhcll',
    order: 4,
  },
  {
    name: 'Mageshwari',
    role: 'Assistant Professor',
    passwordPlain: 'bhcsm',
    order: 5,
  },
];

const SEED_STUDENTS = [
  { name: 'Arjun Kumar', regNo: '24CS001', passwordPlain: 'bhcstudent' },
  { name: 'Divya Bharathi', regNo: '24CS002', passwordPlain: 'bhcstudent' },
  { name: 'Karthik Raj', regNo: '24CS003', passwordPlain: 'bhcstudent' },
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
          order: teacher.order,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }
    console.log(`Upserted ${SEED_TEACHERS.length} teachers.`);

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
