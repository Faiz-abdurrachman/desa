require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const citizenRoutes = require('./routes/citizenRoutes');
const familyCardRoutes = require('./routes/familyCardRoutes');
const birthRoutes = require('./routes/birthRoutes');
const deathRoutes = require('./routes/deathRoutes');
const migrationRoutes = require('./routes/migrationRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const pool = require('./config/db');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/citizens', citizenRoutes);
app.use('/family-cards', familyCardRoutes);
app.use('/births', birthRoutes);
app.use('/deaths', deathRoutes);
app.use('/migrations', migrationRoutes);
app.use('/dashboard', dashboardRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'SiDesa Backend Running' });
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await pool.query('SELECT 1');
    console.log('Database connected');

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Database connection error:', error.message);
  }
}

startServer();
