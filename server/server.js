import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import Room from './models/Room.js';
import roomRoutes from './routes/roomRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import { getDashboard } from './controllers/bookingController.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'Roomly API' }));
app.get('/api/dashboard', async (req, res, next) => { try { await getDashboard(req, res); } catch (error) { next(error); } });
app.use('/api/rooms', roomRoutes);
app.use('/api/bookings', bookingRoutes);
app.use(notFound);
app.use(errorHandler);

const seedRooms = async () => {
  if (await Room.countDocuments() === 0) await Room.insertMany([
    { name: 'The Focus Pod', location: 'North Wing · Level 2', capacity: 4, amenities: ['Whiteboard', 'Display', 'Video call'], hourlyRate: 250, image: 'focus' },
    { name: 'Collaboration Studio', location: 'Central Hub · Level 1', capacity: 10, amenities: ['Smart TV', 'Whiteboard', 'Video call'], hourlyRate: 550, image: 'studio' },
    { name: 'The Boardroom', location: 'Executive Floor · Level 4', capacity: 16, amenities: ['Conference display', 'Video call', 'Catering'], hourlyRate: 900, image: 'boardroom' },
    { name: 'Creative Corner', location: 'South Wing · Level 3', capacity: 6, amenities: ['Projector', 'Writable walls', 'Lounge'], hourlyRate: 400, image: 'creative' }
  ]);
};

const PORT = process.env.PORT || 5000;
connectDB().then(seedRooms).then(() => app.listen(PORT, () => console.log(`Roomly API running on ${PORT}`))).catch(error => { console.error('Startup failed:', error.message); process.exit(1); });
