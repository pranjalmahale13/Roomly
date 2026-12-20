import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  bookedBy: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, trim: true, lowercase: true },
  purpose: { type: String, required: true, trim: true, maxlength: 160 },
  startAt: { type: Date, required: true },
  endAt: { type: Date, required: true },
  attendees: { type: Number, required: true, min: 1 },
  status: { type: String, enum: ['Pending', 'Confirmed', 'Cancelled'], default: 'Pending' }
}, { timestamps: true });

bookingSchema.index({ room: 1, startAt: 1, endAt: 1 });
export default mongoose.model('Booking', bookingSchema);
