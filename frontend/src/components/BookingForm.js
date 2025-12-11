import React, { useState, useEffect } from 'react';
import { bookingsAPI } from '../services/api';

const BookingForm = ({
  coaches,
  equipment,
  selectedSlot,
  selectedDate,
  selectedCourt,
  onSubmit,
  loading,
  onFormChange,
}) => {
  const [rackets, setRackets] = useState(0);
  const [shoes, setShoes] = useState(0);
  const [coachId, setCoachId] = useState('');
  const [pricingBreakdown, setPricingBreakdown] = useState(null);

  const racketEquipment = equipment.find((eq) => eq.type === 'racket');
  const shoesEquipment = equipment.find((eq) => eq.type === 'shoes');

  useEffect(() => {
    calculatePrice();
  }, [rackets, shoes, coachId, selectedSlot, selectedCourt]);

  const calculatePrice = async () => {
    if (!selectedSlot || !selectedCourt) return;

    try {
      const startTime = new Date(`${selectedDate}T${selectedSlot.start}:00`);
      const endTime = new Date(`${selectedDate}T${selectedSlot.end}:00`);

      const res = await bookingsAPI.calculatePrice({
        courtId: selectedCourt._id,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        rackets: rackets || 0,
        shoes: shoes || 0,
        coachId: coachId || null,
      });

      setPricingBreakdown(res.data);
      if (onFormChange) {
        onFormChange(res.data);
      }
    } catch (err) {
      console.error('Failed to calculate price:', err);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      rackets,
      shoes,
      coachId: coachId || null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-semibold mb-4">Booking Details</h3>

      {/* Equipment Selection */}
      {racketEquipment && (
        <div>
          <label className="block text-sm font-medium mb-2">
            Rackets (${racketEquipment.rentalPrice} each)
          </label>
          <input
            type="number"
            min="0"
            max={racketEquipment.totalStock}
            value={rackets}
            onChange={(e) => setRackets(parseInt(e.target.value) || 0)}
            className="w-full p-2 border rounded"
          />
          <p className="text-xs text-gray-500 mt-1">
            Available: {racketEquipment.totalStock}
          </p>
        </div>
      )}

      {shoesEquipment && (
        <div>
          <label className="block text-sm font-medium mb-2">
            Shoes (${shoesEquipment.rentalPrice} each)
          </label>
          <input
            type="number"
            min="0"
            max={shoesEquipment.totalStock}
            value={shoes}
            onChange={(e) => setShoes(parseInt(e.target.value) || 0)}
            className="w-full p-2 border rounded"
          />
          <p className="text-xs text-gray-500 mt-1">
            Available: {shoesEquipment.totalStock}
          </p>
        </div>
      )}

      {/* Coach Selection */}
      <div>
        <label className="block text-sm font-medium mb-2">
          Add Coach (Optional)
        </label>
        <select
          value={coachId}
          onChange={(e) => setCoachId(e.target.value)}
          className="w-full p-2 border rounded"
        >
          <option value="">No Coach</option>
          {coaches.map((coach) => (
            <option key={coach._id} value={coach._id}>
              {coach.name} - ${coach.hourlyRate}/hour
            </option>
          ))}
        </select>
      </div>

      {/* Price Display */}
      {pricingBreakdown && (
        <div className="bg-gray-50 p-4 rounded border">
          <div className="flex justify-between mb-2">
            <span>Base Price:</span>
            <span>${pricingBreakdown.basePrice.toFixed(2)}</span>
          </div>
          {pricingBreakdown.peakHourFee > 0 && (
            <div className="flex justify-between mb-2 text-blue-600">
              <span>Peak Hour Fee:</span>
              <span>${pricingBreakdown.peakHourFee.toFixed(2)}</span>
            </div>
          )}
          {pricingBreakdown.weekendFee > 0 && (
            <div className="flex justify-between mb-2 text-blue-600">
              <span>Weekend Fee:</span>
              <span>${pricingBreakdown.weekendFee.toFixed(2)}</span>
            </div>
          )}
          {pricingBreakdown.equipmentFee > 0 && (
            <div className="flex justify-between mb-2">
              <span>Equipment Fee:</span>
              <span>${pricingBreakdown.equipmentFee.toFixed(2)}</span>
            </div>
          )}
          {pricingBreakdown.coachFee > 0 && (
            <div className="flex justify-between mb-2">
              <span>Coach Fee:</span>
              <span>${pricingBreakdown.coachFee.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-lg pt-2 border-t">
            <span>Total:</span>
            <span>${pricingBreakdown.total.toFixed(2)}</span>
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        {loading ? 'Processing...' : 'Confirm Booking'}
      </button>
    </form>
  );
};

export default BookingForm;

