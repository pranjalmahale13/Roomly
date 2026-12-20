import Room from '../models/Room.js';

export async function getRooms(req, res) {
  const filter = { active: true };
  if (req.query.search) filter.$or = [
    { name: { $regex: req.query.search, $options: 'i' } },
    { location: { $regex: req.query.search, $options: 'i' } },
    { amenities: { $regex: req.query.search, $options: 'i' } }
  ];
  if (req.query.minCapacity) filter.capacity = { $gte: Number(req.query.minCapacity) };
  res.json(await Room.find(filter).sort({ capacity: 1 }));
}

export async function createRoom(req, res) {
  const { name, location, capacity, hourlyRate } = req.body;
  if (!name?.trim() || !location?.trim() || !Number.isInteger(Number(capacity)) || Number(capacity) < 1 || !Number.isFinite(Number(hourlyRate)) || Number(hourlyRate) < 0) {
    res.status(400); throw new Error('Name, location, valid capacity and hourly rate are required');
  }
  const room = await Room.create({ ...req.body, capacity: Number(capacity), hourlyRate: Number(hourlyRate) });
  res.status(201).json(room);
}
