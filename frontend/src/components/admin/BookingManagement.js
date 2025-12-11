import React, { useState, useEffect } from 'react';
import { bookingsAPI } from '../../services/api';
import { format } from 'date-fns';

const BookingManagement = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadBookings();
  }, [filter]);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const res = await bookingsAPI.getAll();
      let filtered = res.data;
      if (filter === 'confirmed') {
        filtered = filtered.filter((b) => b.status === 'confirmed');
      } else if (filter === 'cancelled') {
        filtered = filtered.filter((b) => b.status === 'cancelled');
      }
      setBookings(filtered);
    } catch (err) {
      console.error('Failed to load bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await bookingsAPI.cancel(id);
      loadBookings();
    } catch (err) {
      alert('Failed to cancel booking: ' + (err.response?.data?.error || err.message));
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Booking Management</h2>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-2 border rounded"
        >
          <option value="all">All Bookings</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left">User</th>
              <th className="px-4 py-2 text-left">Court</th>
              <th className="px-4 py-2 text-left">Date & Time</th>
              <th className="px-4 py-2 text-left">Resources</th>
              <th className="px-4 py-2 text-left">Total Price</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking._id} className="border-t">
                <td className="px-4 py-2">
                  <div>{booking.user?.name}</div>
                  <div className="text-xs text-gray-500">{booking.user?.email}</div>
                </td>
                <td className="px-4 py-2">
                  <div>{booking.court?.name}</div>
                  <div className="text-xs text-gray-500 capitalize">{booking.court?.type}</div>
                </td>
                <td className="px-4 py-2">
                  <div>{format(new Date(booking.startTime), 'MMM dd, yyyy')}</div>
                  <div className="text-xs text-gray-500">
                    {format(new Date(booking.startTime), 'HH:mm')} -{' '}
                    {format(new Date(booking.endTime), 'HH:mm')}
                  </div>
                </td>
                <td className="px-4 py-2">
                  <div className="text-sm">
                    {booking.resources.rackets > 0 && (
                      <div>Rackets: {booking.resources.rackets}</div>
                    )}
                    {booking.resources.shoes > 0 && (
                      <div>Shoes: {booking.resources.shoes}</div>
                    )}
                    {booking.resources.coach && (
                      <div>Coach: {booking.resources.coach.name}</div>
                    )}
                    {!booking.resources.rackets &&
                      !booking.resources.shoes &&
                      !booking.resources.coach && <div className="text-gray-400">None</div>}
                  </div>
                </td>
                <td className="px-4 py-2">${booking.pricingBreakdown?.total?.toFixed(2)}</td>
                <td className="px-4 py-2">
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      booking.status === 'confirmed'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {booking.status}
                  </span>
                </td>
                <td className="px-4 py-2">
                  {booking.status === 'confirmed' && (
                    <button
                      onClick={() => handleCancel(booking._id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BookingManagement;

