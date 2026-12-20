import Booking from '../models/Booking.js';
import Room from '../models/Room.js';

const validEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value || '');

export async function getBookings(req, res) {
  const filter = {};
  if (req.query.status && req.query.status !== 'All') filter.status = req.query.status;
  if (req.query.search) filter.$or = [
    { bookedBy: { $regex: req.query.search, $options: 'i' } },
    { purpose: { $regex: req.query.search, $options: 'i' } }
  ];
  res.json(await Booking.find(filter).populate('room', 'name location hourlyRate').sort({ startAt: 1 }));
}

export async function createBooking(req, res) {
  const { room: roomId, bookedBy, email, purpose, startAt, endAt, attendees } = req.body;
  if (!roomId || !bookedBy?.trim() || !validEmail(email) || !purpose?.trim() || !startAt || !endAt || !Number.isInteger(Number(attendees)) || Number(attendees) < 1) {
    res.status(400); throw new Error('Please provide valid booking details and a valid email address');
  }
  const start = new Date(startAt); const end = new Date(endAt);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start <= new Date() || end <= start) {
    res.status(400); throw new Error('Choose a future start time and an end time after the start time');
  }
  const room = await Room.findOne({ _id: roomId, active: true });
  if (!room) { res.status(404); throw new Error('Selected room was not found'); }
  if (Number(attendees) > room.capacity) { res.status(400); throw new Error(`This room can host up to ${room.capacity} people`); }
  const conflict = await Booking.findOne({ room: roomId, status: { $ne: 'Cancelled' }, startAt: { $lt: end }, endAt: { $gt: start } });
  if (conflict) { res.status(409); throw new Error('This room is already reserved during that time. Choose another slot.'); }
  const booking = await Booking.create({ room: roomId, bookedBy, email, purpose, startAt: start, endAt: end, attendees: Number(attendees) });
  res.status(201).json(await booking.populate('room', 'name location hourlyRate'));
}

export async function updateBookingStatus(req, res) {
  const { status } = req.body;
  if (!['Pending', 'Confirmed', 'Cancelled'].includes(status)) { res.status(400); throw new Error('Invalid booking status'); }
  const booking = await Booking.findById(req.params.id);
  if (!booking) { res.status(404); throw new Error('Booking not found'); }
  if (status === 'Confirmed') {
    const conflict = await Booking.findOne({ _id: { $ne: booking._id }, room: booking.room, status: { $ne: 'Cancelled' }, startAt: { $lt: booking.endAt }, endAt: { $gt: booking.startAt } });
    if (conflict) { res.status(409); throw new Error('Another active booking overlaps this reservation'); }
  }
  booking.status = status;
  await booking.save();
  res.json(await booking.populate('room', 'name location hourlyRate'));
}

export async function getDashboard(req, res) {
  const [rooms, bookings, pending, confirmed] = await Promise.all([
    Room.countDocuments({ active: true }), Booking.countDocuments(), Booking.countDocuments({ status: 'Pending' }), Booking.countDocuments({ status: 'Confirmed' })
  ]);
  const upcoming = await Booking.find({ status: { $ne: 'Cancelled' }, startAt: { $gte: new Date() } }).populate('room', 'name location').sort({ startAt: 1 }).limit(5);
  res.json({ rooms, bookings, pending, confirmed, upcoming });
}
