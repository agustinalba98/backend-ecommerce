import mongoose from 'mongoose';

export default async function connectDB() {
  if (!process.env.MONGODB_URI) throw new Error('Falta configurar MONGODB_URI.');
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Conectado a MongoDB.');
  } catch (error) {
    console.error('No se pudo conectar a MongoDB:', error.message);
    process.exit(1);
  }
}
