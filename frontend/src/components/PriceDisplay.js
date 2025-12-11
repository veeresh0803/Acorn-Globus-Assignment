import React from 'react';

const PriceDisplay = ({ breakdown }) => {
  if (!breakdown) return null;

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold mb-4">Pricing Breakdown</h3>
      <div className="space-y-2">
        <div className="flex justify-between">
          <span>Base Price:</span>
          <span>${breakdown.basePrice.toFixed(2)}</span>
        </div>
        {breakdown.peakHourFee > 0 && (
          <div className="flex justify-between text-blue-600">
            <span>Peak Hour Fee:</span>
            <span>${breakdown.peakHourFee.toFixed(2)}</span>
          </div>
        )}
        {breakdown.weekendFee > 0 && (
          <div className="flex justify-between text-blue-600">
            <span>Weekend Fee:</span>
            <span>${breakdown.weekendFee.toFixed(2)}</span>
          </div>
        )}
        {breakdown.equipmentFee > 0 && (
          <div className="flex justify-between">
            <span>Equipment Fee:</span>
            <span>${breakdown.equipmentFee.toFixed(2)}</span>
          </div>
        )}
        {breakdown.coachFee > 0 && (
          <div className="flex justify-between">
            <span>Coach Fee:</span>
            <span>${breakdown.coachFee.toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between font-bold text-xl pt-2 border-t-2">
          <span>Total:</span>
          <span>${breakdown.total.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};

export default PriceDisplay;

