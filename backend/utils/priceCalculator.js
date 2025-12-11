const PricingRule = require('../models/PricingRule');
const Court = require('../models/Court');
const Equipment = require('../models/Equipment');
const Coach = require('../models/Coach');

/**
 * Calculate the total price for a booking based on dynamic pricing rules
 * @param {ObjectId} courtId - The court being booked
 * @param {Date} startTime - Booking start time
 * @param {Date} endTime - Booking end time
 * @param {Number} rackets - Number of rackets requested
 * @param {Number} shoes - Number of shoes requested
 * @param {ObjectId} coachId - Optional coach ID
 * @returns {Promise<Object>} Pricing breakdown
 */
async function calculateTotalPrice(courtId, startTime, endTime, rackets = 0, shoes = 0, coachId = null) {
  // Get base price from court
  const court = await Court.findById(courtId);
  if (!court) {
    throw new Error('Court not found');
  }

  let basePrice = court.basePrice;
  const breakdown = {
    basePrice: basePrice,
    peakHourFee: 0,
    weekendFee: 0,
    equipmentFee: 0,
    coachFee: 0,
    total: basePrice,
  };

  // Get all active pricing rules
  const rules = await PricingRule.find({ isActive: true });

  const bookingDate = new Date(startTime);
  const hour = bookingDate.getHours();
  const dayOfWeek = bookingDate.getDay(); // 0 = Sunday, 6 = Saturday
  const minutes = bookingDate.getMinutes();
  const timeInMinutes = hour * 60 + minutes;

  // Apply each rule
  for (const rule of rules) {
    let applies = false;

    // Check if rule applies to this court type
    if (rule.courtType !== 'all' && rule.courtType !== court.type) {
      continue;
    }

    switch (rule.type) {
      case 'weekend':
        if (rule.daysOfWeek && rule.daysOfWeek.includes(dayOfWeek)) {
          applies = true;
        } else if (!rule.daysOfWeek && (dayOfWeek === 0 || dayOfWeek === 6)) {
          applies = true;
        }
        if (applies) {
          if (rule.surcharge) {
            breakdown.weekendFee += rule.surcharge;
          } else if (rule.multiplier) {
            breakdown.weekendFee += basePrice * (rule.multiplier - 1);
          }
        }
        break;

      case 'peak_hour':
        if (rule.startTime && rule.endTime) {
          const [startHour, startMin] = rule.startTime.split(':').map(Number);
          const [endHour, endMin] = rule.endTime.split(':').map(Number);
          const ruleStartMinutes = startHour * 60 + startMin;
          const ruleEndMinutes = endHour * 60 + endMin;

          if (timeInMinutes >= ruleStartMinutes && timeInMinutes < ruleEndMinutes) {
            applies = true;
          }
        }
        if (applies) {
          if (rule.surcharge) {
            breakdown.peakHourFee += rule.surcharge;
          } else if (rule.multiplier) {
            breakdown.peakHourFee += basePrice * (rule.multiplier - 1);
          }
        }
        break;

      case 'premium_court':
        if (court.type === 'indoor') {
          applies = true;
        }
        if (applies && rule.surcharge) {
          breakdown.basePrice += rule.surcharge;
        }
        break;

      case 'holiday':
        // For simplicity, we'll check if it's a weekend (can be extended)
        if (dayOfWeek === 0 || dayOfWeek === 6) {
          applies = true;
        }
        if (applies && rule.surcharge) {
          breakdown.weekendFee += rule.surcharge;
        }
        break;
    }
  }

  // Calculate equipment fees
  if (rackets > 0) {
    const racketEquipment = await Equipment.findOne({ type: 'racket' });
    if (racketEquipment) {
      breakdown.equipmentFee += racketEquipment.rentalPrice * rackets;
    }
  }

  if (shoes > 0) {
    const shoesEquipment = await Equipment.findOne({ type: 'shoes' });
    if (shoesEquipment) {
      breakdown.equipmentFee += shoesEquipment.rentalPrice * shoes;
    }
  }

  // Calculate coach fee
  if (coachId) {
    const coach = await Coach.findById(coachId);
    if (coach) {
      // Calculate hours (assuming 1 hour slots for simplicity)
      const hours = (endTime - startTime) / (1000 * 60 * 60);
      breakdown.coachFee = coach.hourlyRate * hours;
    }
  }

  // Calculate total
  breakdown.total =
    breakdown.basePrice +
    breakdown.peakHourFee +
    breakdown.weekendFee +
    breakdown.equipmentFee +
    breakdown.coachFee;

  return breakdown;
}

module.exports = { calculateTotalPrice };

