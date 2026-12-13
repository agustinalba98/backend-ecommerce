import 'dotenv/config';
import app from './app.js';
import connectDB from './config/db.js';

const port = process.env.PORT || 3000;
if (!process.env.JWT_SECRET) throw new Error('Falta configurar JWT_SECRET.');
await connectDB();
app.listen(port, () => console.log(`Servidor escuchando en puerto ${port}`));



