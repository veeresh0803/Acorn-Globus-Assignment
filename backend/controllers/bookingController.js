const Booking = require('../models/Booking');
const User = require('../models/User');
const { checkAllResources } = require('../utils/availabilityChecker');
const { calculateTotalPrice } = require('../utils/priceCalculator');

// Get all bookings
exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('user', 'name email phone')
      .populate('court', 'name type')
      .populate('resources.coach', 'name hourlyRate')
      .sort({ startTime: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get single booking
exports.getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('court', 'name type')
      .populate('resources.coach', 'name hourlyRate');
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get bookings for a specific date
exports.getBookingsByDate = async (req, res) => {
  try {
    const { date } = req.params;
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const bookings = await Booking.find({
      startTime: { $gte: startOfDay, $lte: endOfDay },
      status: 'confirmed',
    })
      .populate('court', 'name type')
      .populate('resources.coach', 'name');

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Calculate price for a booking (without creating it)
exports.calculatePrice = async (req, res) => {
  try {
    const { courtId, startTime, endTime, rackets, shoes, coachId } = req.body;

    const breakdown = await calculateTotalPrice(
      courtId,
      new Date(startTime),
      new Date(endTime),
      rackets || 0,
      shoes || 0,
      coachId || null
    );

    res.json(breakdown);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Create booking
exports.createBooking = async (req, res) => {
  try {
    const { userId, courtId, startTime, endTime, rackets, shoes, coachId } = req.body;

    // Validate user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check availability of all resources
    const availability = await checkAllResources(
      courtId,
      new Date(startTime),
      new Date(endTime),
      rackets || 0,
      shoes || 0,
      coachId || null
    );

    if (!availability.available) {
      return res.status(400).json({ error: availability.message });
    }

    // Calculate price
    const pricingBreakdown = await calculateTotalPrice(
      courtId,
      new Date(startTime),
      new Date(endTime),
      rackets || 0,
      shoes || 0,
      coachId || null
    );

    // Create booking
    const booking = new Booking({
      user: userId,
      court: courtId,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      resources: {
        rackets: rackets || 0,
        shoes: shoes || 0,
        coach: coachId || null,
      },
      pricingBreakdown,
      status: 'confirmed',
    });

    await booking.save();
    await booking.populate('user', 'name email');
    await booking.populate('court', 'name type');
    await booking.populate('resources.coach', 'name');

    res.status(201).json(booking);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Update booking
exports.updateBooking = async (req, res) => {
  try {
    const { startTime, endTime, rackets, shoes, coachId } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Check availability with updated times/resources
    const newStartTime = startTime ? new Date(startTime) : booking.startTime;
    const newEndTime = endTime ? new Date(endTime) : booking.endTime;
    const newRackets = rackets !== undefined ? rackets : booking.resources.rackets;
    const newShoes = shoes !== undefined ? shoes : booking.resources.shoes;
    const newCoachId = coachId !== undefined ? coachId : booking.resources.coach;

    const availability = await checkAllResources(
      booking.court,
      newStartTime,
      newEndTime,
      newRackets,
      newShoes,
      newCoachId,
      booking._id
    );

    if (!availability.available) {
      return res.status(400).json({ error: availability.message });
    }

    // Recalculate price
    const pricingBreakdown = await calculateTotalPrice(
      booking.court,
      newStartTime,
      newEndTime,
      newRackets,
      newShoes,
      newCoachId
    );

    // Update booking
    booking.startTime = newStartTime;
    booking.endTime = newEndTime;
    booking.resources.rackets = newRackets;
    booking.resources.shoes = newShoes;
    booking.resources.coach = newCoachId;
    booking.pricingBreakdown = pricingBreakdown;

    await booking.save();
    await booking.populate('user', 'name email');
    await booking.populate('court', 'name type');
    await booking.populate('resources.coach', 'name');

    res.json(booking);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Cancel booking
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: 'cancelled' },
      { new: true }
    )
      .populate('user', 'name email')
      .populate('court', 'name type');

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

