import React, { useState, useEffect } from 'react';
import { courtsAPI } from '../../services/api';

const CourtManagement = ({ onUpdate }) => {
  const [courts, setCourts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingCourt, setEditingCourt] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'indoor',
    basePrice: 10,
  });

  useEffect(() => {
    loadCourts();
  }, []);

  const loadCourts = async () => {
    setLoading(true);
    try {
      const res = await courtsAPI.getAll();
      setCourts(res.data);
    } catch (err) {
      console.error('Failed to load courts:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingCourt) {
        await courtsAPI.update(editingCourt._id, formData);
      } else {
        await courtsAPI.create(formData);
      }
      setShowForm(false);
      setEditingCourt(null);
      setFormData({ name: '', type: 'indoor', basePrice: 10 });
      loadCourts();
      if (onUpdate) onUpdate();
    } catch (err) {
      alert('Failed to save court: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (court) => {
    setEditingCourt(court);
    setFormData({
      name: court.name,
      type: court.type,
      basePrice: court.basePrice,
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to deactivate this court?')) return;
    try {
      await courtsAPI.delete(id);
      loadCourts();
      if (onUpdate) onUpdate();
    } catch (err) {
      alert('Failed to delete court: ' + (err.response?.data?.error || err.message));
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Court Management</h2>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setEditingCourt(null);
            setFormData({ name: '', type: 'indoor', basePrice: 10 });
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          {showForm ? 'Cancel' : 'Add Court'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-50 p-4 rounded mb-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Court Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full p-2 border rounded"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full p-2 border rounded"
                required
              >
                <option value="indoor">Indoor</option>
                <option value="outdoor">Outdoor</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Base Price ($)</label>
              <input
                type="number"
                step="0.01"
                value={formData.basePrice}
                onChange={(e) =>
                  setFormData({ ...formData, basePrice: parseFloat(e.target.value) })
                }
                className="w-full p-2 border rounded"
                required
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            {loading ? 'Saving...' : editingCourt ? 'Update' : 'Create'}
          </button>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left">Name</th>
              <th className="px-4 py-2 text-left">Type</th>
              <th className="px-4 py-2 text-left">Base Price</th>
              <th className="px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {courts.map((court) => (
              <tr key={court._id} className="border-t">
                <td className="px-4 py-2">{court.name}</td>
                <td className="px-4 py-2 capitalize">{court.type}</td>
                <td className="px-4 py-2">${court.basePrice}</td>
                <td className="px-4 py-2">
                  <button
                    onClick={() => handleEdit(court)}
                    className="text-blue-600 hover:text-blue-800 mr-2"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(court._id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CourtManagement;

