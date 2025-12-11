import React, { useState, useEffect } from 'react';
import { bookingsAPI } from '../services/api';
import { format, parseISO } from 'date-fns';

const SlotSelector = ({ court, date, onSlotSelect, selectedSlot }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (court && date) {
      loadBookings();
    }
  }, [court, date]);

  const loadBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await bookingsAPI.getByDate(date);
      // Filter bookings for this court
      const courtBookings = res.data.filter(
        (booking) => booking.court._id === court._id && booking.status === 'confirmed'
      );
      setBookings(courtBookings);
    } catch (err) {
      setError('Failed to load bookings');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Generate time slots (9 AM to 9 PM, 1 hour slots)
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour < 21; hour++) {
      const startHour = hour.toString().padStart(2, '0');
      const endHour = (hour + 1).toString().padStart(2, '0');
      slots.push({
        start: `${startHour}:00`,
        end: `${endHour}:00`,
        label: `${startHour}:00 - ${endHour}:00`,
      });
    }
    return slots;
  };

  const isSlotBooked = (slot) => {
    return bookings.some((booking) => {
      const bookingStart = new Date(booking.startTime);
      const bookingEnd = new Date(booking.endTime);
      const slotStart = new Date(`${date}T${slot.start}:00`);
      const slotEnd = new Date(`${date}T${slot.end}:00`);

      return (
        (slotStart >= bookingStart && slotStart < bookingEnd) ||
        (slotEnd > bookingStart && slotEnd <= bookingEnd) ||
        (slotStart <= bookingStart && slotEnd >= bookingEnd)
      );
    });
  };

  const slots = generateTimeSlots();

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-4">Available Time Slots</h2>
      {loading && <p className="text-gray-600">Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}
      <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
        {slots.map((slot) => {
          const isBooked = isSlotBooked(slot);
          const isSelected = selectedSlot?.start === slot.start && selectedSlot?.end === slot.end;

          return (
            <button
              key={slot.start}
              onClick={() => !isBooked && onSlotSelect(slot)}
              disabled={isBooked}
              className={`p-3 rounded border-2 transition ${
                isBooked
                  ? 'bg-gray-200 border-gray-300 text-gray-500 cursor-not-allowed'
                  : isSelected
                  ? 'bg-blue-500 border-blue-600 text-white'
                  : 'bg-white border-gray-300 hover:border-blue-500 hover:bg-blue-50'
              }`}
            >
              <div className="text-sm font-medium">{slot.label}</div>
              {isBooked && <div className="text-xs mt-1">Booked</div>}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default SlotSelector;

