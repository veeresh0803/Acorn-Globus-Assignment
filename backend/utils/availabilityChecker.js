const Booking = require('../models/Booking');
const Equipment = require('../models/Equipment');

/**
 * Check if a court is available for the given time slot
 * @param {ObjectId} courtId - The court to check
 * @param {Date} startTime - Booking start time
 * @param {Date} endTime - Booking end time
 * @param {ObjectId} excludeBookingId - Optional booking ID to exclude from check (for updates)
 * @returns {Promise<Boolean>} True if available
 */
async function isCourtAvailable(courtId, startTime, endTime, excludeBookingId = null) {
  const query = {
    court: courtId,
    status: 'confirmed',
    $or: [
      // Case 1: New booking starts inside an existing booking
      { startTime: { $lt: endTime, $gte: startTime } },
      // Case 2: New booking ends inside an existing booking
      { endTime: { $gt: startTime, $lte: endTime } },
      // Case 3: New booking wraps around an existing booking
      { startTime: { $lte: startTime }, endTime: { $gte: endTime } },
    ],
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  const existingBooking = await Booking.findOne(query);
  return !existingBooking;
}

/**
 * Check if a coach is available for the given time slot
 * @param {ObjectId} coachId - The coach to check
 * @param {Date} startTime - Booking start time
 * @param {Date} endTime - Booking end time
 * @param {ObjectId} excludeBookingId - Optional booking ID to exclude from check
 * @returns {Promise<Boolean>} True if available
 */
async function isCoachAvailable(coachId, startTime, endTime, excludeBookingId = null) {
  if (!coachId) {
    return true; // No coach requested
  }

  const query = {
    'resources.coach': coachId,
    status: 'confirmed',
    $or: [
      { startTime: { $lt: endTime, $gte: startTime } },
      { endTime: { $gt: startTime, $lte: endTime } },
      { startTime: { $lte: startTime }, endTime: { $gte: endTime } },
    ],
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  const existingBooking = await Booking.findOne(query);
  return !existingBooking;
}

/**
 * Check if equipment is available
 * @param {Number} rackets - Number of rackets requested
 * @param {Number} shoes - Number of shoes requested
 * @param {Date} startTime - Booking start time
 * @param {Date} endTime - Booking end time
 * @param {ObjectId} excludeBookingId - Optional booking ID to exclude from check
 * @returns {Promise<Object>} { available: Boolean, message: String }
 */
async function isEquipmentAvailable(rackets, shoes, startTime, endTime, excludeBookingId = null) {
  const racketEquipment = await Equipment.findOne({ type: 'racket' });
  const shoesEquipment = await Equipment.findOne({ type: 'shoes' });

  if (!racketEquipment && rackets > 0) {
    return { available: false, message: 'Racket equipment not found in inventory' };
  }

  if (!shoesEquipment && shoes > 0) {
    return { available: false, message: 'Shoes equipment not found in inventory' };
  }

  // Get all bookings that overlap with the requested time
  const query = {
    status: 'confirmed',
    $or: [
      { startTime: { $lt: endTime, $gte: startTime } },
      { endTime: { $gt: startTime, $lte: endTime } },
      { startTime: { $lte: startTime }, endTime: { $gte: endTime } },
    ],
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  const overlappingBookings = await Booking.find(query);

  // Calculate total booked equipment
  let totalBookedRackets = 0;
  let totalBookedShoes = 0;

  overlappingBookings.forEach((booking) => {
    totalBookedRackets += booking.resources.rackets || 0;
    totalBookedShoes += booking.resources.shoes || 0;
  });

  // Check availability
  if (racketEquipment) {
    const availableRackets = racketEquipment.totalStock - totalBookedRackets;
    if (rackets > availableRackets) {
      return {
        available: false,
        message: `Only ${availableRackets} rackets available, but ${rackets} requested`,
      };
    }
  }

  if (shoesEquipment) {
    const availableShoes = shoesEquipment.totalStock - totalBookedShoes;
    if (shoes > availableShoes) {
      return {
        available: false,
        message: `Only ${availableShoes} shoes available, but ${shoes} requested`,
      };
    }
  }

  return { available: true, message: 'Equipment available' };
}

/**
 * Check all resources for availability (court, coach, equipment)
 * @param {ObjectId} courtId - The court to check
 * @param {Date} startTime - Booking start time
 * @param {Date} endTime - Booking end time
 * @param {Number} rackets - Number of rackets requested
 * @param {Number} shoes - Number of shoes requested
 * @param {ObjectId} coachId - Optional coach ID
 * @param {ObjectId} excludeBookingId - Optional booking ID to exclude
 * @returns {Promise<Object>} { available: Boolean, message: String }
 */
async function checkAllResources(
  courtId,
  startTime,
  endTime,
  rackets = 0,
  shoes = 0,
  coachId = null,
  excludeBookingId = null
) {
  // Check court availability
  const courtAvailable = await isCourtAvailable(courtId, startTime, endTime, excludeBookingId);
  if (!courtAvailable) {
    return { available: false, message: 'Court is not available for the selected time slot' };
  }

  // Check coach availability
  const coachAvailable = await isCoachAvailable(coachId, startTime, endTime, excludeBookingId);
  if (!coachAvailable) {
    return { available: false, message: 'Coach is not available for the selected time slot' };
  }

  // Check equipment availability
  const equipmentCheck = await isEquipmentAvailable(rackets, shoes, startTime, endTime, excludeBookingId);
  if (!equipmentCheck.available) {
    return { available: false, message: equipmentCheck.message };
  }

  return { available: true, message: 'All resources are available' };
}

module.exports = {
  isCourtAvailable,
  isCoachAvailable,
  isEquipmentAvailable,
  checkAllResources,
};

