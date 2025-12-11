import React, { useState, useEffect } from 'react';
import { courtsAPI, coachesAPI, equipmentAPI, bookingsAPI, usersAPI } from '../services/api';
import SlotSelector from '../components/SlotSelector';
import BookingForm from '../components/BookingForm';
import PriceDisplay from '../components/PriceDisplay';

const BookingPage = ({ isAdmin }) => {
  const [courts, setCourts] = useState([]);
  const [coaches, setCoaches] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [selectedCourt, setSelectedCourt] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [user, setUser] = useState(null);
  const [pricingBreakdown, setPricingBreakdown] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedSlot && selectedCourt) {
      calculatePrice();
    }
  }, [selectedSlot, selectedCourt]);

  const loadData = async () => {
    try {
      const [courtsRes, coachesRes, equipmentRes] = await Promise.all([
        courtsAPI.getAll(),
        coachesAPI.getAll(),
        equipmentAPI.getAll(),
      ]);
      setCourts(courtsRes.data);
      setCoaches(coachesRes.data);
      setEquipment(equipmentRes.data);

      // Create or get a default user for demo purposes
      const usersRes = await usersAPI.getAll();
      if (usersRes.data.length > 0) {
        setUser(usersRes.data[0]);
      } else {
        const newUser = await usersAPI.create({
          name: 'Demo User',
          email: 'demo@example.com',
          phone: '1234567890',
        });
        setUser(newUser.data);
      }
    } catch (err) {
      setError('Failed to load data: ' + err.message);
    }
  };

  const calculatePrice = async () => {
    if (!selectedSlot || !selectedCourt || !user) return;

    try {
      const startTime = new Date(`${selectedDate}T${selectedSlot.start}:00`);
      const endTime = new Date(`${selectedDate}T${selectedSlot.end}:00`);

      const res = await bookingsAPI.calculatePrice({
        courtId: selectedCourt._id,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        rackets: 0,
        shoes: 0,
        coachId: null,
      });

      setPricingBreakdown(res.data);
    } catch (err) {
      console.error('Failed to calculate price:', err);
    }
  };

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot);
    setError(null);
    setSuccess(null);
  };

  const handleBookingSubmit = async (formData) => {
    if (!selectedSlot || !selectedCourt || !user) {
      setError('Please select a court and time slot');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const startTime = new Date(`${selectedDate}T${selectedSlot.start}:00`);
      const endTime = new Date(`${selectedDate}T${selectedSlot.end}:00`);

      const bookingData = {
        userId: user._id,
        courtId: selectedCourt._id,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        rackets: formData.rackets || 0,
        shoes: formData.shoes || 0,
        coachId: formData.coachId || null,
      };

      const res = await bookingsAPI.create(bookingData);
      setSuccess('Booking confirmed successfully!');
      setSelectedSlot(null);
      setPricingBreakdown(null);
      
      // Reload data to refresh availability
      loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create booking: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Book a Court</h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Court Selection */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Select Court</h2>
            <div className="space-y-2">
              {courts.map((court) => (
                <button
                  key={court._id}
                  onClick={() => {
                    setSelectedCourt(court);
                    setSelectedSlot(null);
                    setPricingBreakdown(null);
                  }}
                  className={`w-full text-left p-3 rounded border-2 transition ${
                    selectedCourt?._id === court._id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <div className="font-semibold">{court.name}</div>
                  <div className="text-sm text-gray-600">
                    {court.type} • ${court.basePrice}/hour
                  </div>
                </button>
              ))}
            </div>

            {/* Date Selection */}
            {selectedCourt && (
              <div className="mt-6">
                <label className="block text-sm font-medium mb-2">Select Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    setSelectedDate(e.target.value);
                    setSelectedSlot(null);
                    setPricingBreakdown(null);
                  }}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full p-2 border rounded"
                />
              </div>
            )}
          </div>
        </div>

        {/* Slot Selection */}
        {selectedCourt && (
          <div className="lg:col-span-2">
            <SlotSelector
              court={selectedCourt}
              date={selectedDate}
              onSlotSelect={handleSlotSelect}
              selectedSlot={selectedSlot}
            />

            {selectedSlot && (
              <div className="mt-6 bg-white rounded-lg shadow p-6">
                <BookingForm
                  coaches={coaches}
                  equipment={equipment}
                  selectedSlot={selectedSlot}
                  selectedDate={selectedDate}
                  selectedCourt={selectedCourt}
                  onSubmit={handleBookingSubmit}
                  loading={loading}
                  onFormChange={calculatePrice}
                />
              </div>
            )}

            {pricingBreakdown && (
              <div className="mt-6">
                <PriceDisplay breakdown={pricingBreakdown} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingPage;

