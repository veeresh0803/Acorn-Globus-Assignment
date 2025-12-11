const express = require('express');
const router = express.Router();
const {
  getAllBookings,
  getBookingById,
  getBookingsByDate,
  calculatePrice,
  createBooking,
  updateBooking,
  cancelBooking,
} = require('../controllers/bookingController');

// Public routes
router.get('/', getAllBookings);
router.get('/:id', getBookingById);
router.get('/date/:date', getBookingsByDate);
router.post('/calculate-price', calculatePrice);
router.post('/', createBooking);
router.put('/:id', updateBooking);
router.patch('/:id/cancel', cancelBooking);

module.exports = router;

