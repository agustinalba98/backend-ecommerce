import 'dotenv/config';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import connectDB from './src/config/db.js';
import User from './src/models/user.model.js';

await connectDB();
try {
  const records = [
    { name: 'Administrador', email: 'admin@admin.com', role: 'admin' },
    { name: 'Cliente de prueba', email: 'cliente@cliente.com', role: 'client' },
  ];
  for (const record of records) {
    const password = await bcrypt.hash('1234', 10);
    await User.updateOne({ email: record.email }, { $set: { ...record, password } }, { upsert: true });
  }
  console.log('Usuarios de prueba creados (o ya existentes).');
} finally {
  await mongoose.disconnect();
}
