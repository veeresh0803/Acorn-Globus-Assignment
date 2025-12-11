import React, { useState, useEffect } from 'react';
import { equipmentAPI } from '../../services/api';

const EquipmentManagement = ({ onUpdate }) => {
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'racket',
    totalStock: 0,
    rentalPrice: 5,
  });

  useEffect(() => {
    loadEquipment();
  }, []);

  const loadEquipment = async () => {
    setLoading(true);
    try {
      const res = await equipmentAPI.getAll();
      setEquipment(res.data);
    } catch (err) {
      console.error('Failed to load equipment:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingEquipment) {
        await equipmentAPI.update(editingEquipment._id, formData);
      } else {
        await equipmentAPI.create(formData);
      }
      setShowForm(false);
      setEditingEquipment(null);
      setFormData({ name: '', type: 'racket', totalStock: 0, rentalPrice: 5 });
      loadEquipment();
      if (onUpdate) onUpdate();
    } catch (err) {
      alert('Failed to save equipment: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (eq) => {
    setEditingEquipment(eq);
    setFormData({
      name: eq.name,
      type: eq.type,
      totalStock: eq.totalStock,
      rentalPrice: eq.rentalPrice,
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this equipment?')) return;
    try {
      await equipmentAPI.delete(id);
      loadEquipment();
      if (onUpdate) onUpdate();
    } catch (err) {
      alert('Failed to delete equipment: ' + (err.response?.data?.error || err.message));
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Equipment Management</h2>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setEditingEquipment(null);
            setFormData({ name: '', type: 'racket', totalStock: 0, rentalPrice: 5 });
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          {showForm ? 'Cancel' : 'Add Equipment'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-50 p-4 rounded mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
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
                <option value="racket">Racket</option>
                <option value="shoes">Shoes</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Total Stock</label>
              <input
                type="number"
                min="0"
                value={formData.totalStock}
                onChange={(e) =>
                  setFormData({ ...formData, totalStock: parseInt(e.target.value) })
                }
                className="w-full p-2 border rounded"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Rental Price ($)</label>
              <input
                type="number"
                step="0.01"
                value={formData.rentalPrice}
                onChange={(e) =>
                  setFormData({ ...formData, rentalPrice: parseFloat(e.target.value) })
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
            {loading ? 'Saving...' : editingEquipment ? 'Update' : 'Create'}
          </button>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left">Name</th>
              <th className="px-4 py-2 text-left">Type</th>
              <th className="px-4 py-2 text-left">Total Stock</th>
              <th className="px-4 py-2 text-left">Rental Price</th>
              <th className="px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {equipment.map((eq) => (
              <tr key={eq._id} className="border-t">
                <td className="px-4 py-2">{eq.name}</td>
                <td className="px-4 py-2 capitalize">{eq.type}</td>
                <td className="px-4 py-2">{eq.totalStock}</td>
                <td className="px-4 py-2">${eq.rentalPrice}</td>
                <td className="px-4 py-2">
                  <button
                    onClick={() => handleEdit(eq)}
                    className="text-blue-600 hover:text-blue-800 mr-2"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(eq._id)}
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

export default EquipmentManagement;

