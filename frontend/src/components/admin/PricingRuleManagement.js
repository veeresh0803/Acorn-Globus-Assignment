import React, { useState, useEffect } from 'react';
import { pricingRulesAPI } from '../../services/api';

const PricingRuleManagement = ({ onUpdate }) => {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'peak_hour',
    startTime: '',
    endTime: '',
    daysOfWeek: [],
    multiplier: 1.0,
    surcharge: 0,
    isActive: true,
    courtType: 'all',
  });

  useEffect(() => {
    loadRules();
  }, []);

  const loadRules = async () => {
    setLoading(true);
    try {
      const res = await pricingRulesAPI.getAll();
      setRules(res.data);
    } catch (err) {
      console.error('Failed to load rules:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const submitData = { ...formData };
      if (formData.type !== 'peak_hour') {
        delete submitData.startTime;
        delete submitData.endTime;
      }
      if (formData.type !== 'weekend') {
        delete submitData.daysOfWeek;
      }

      if (editingRule) {
        await pricingRulesAPI.update(editingRule._id, submitData);
      } else {
        await pricingRulesAPI.create(submitData);
      }
      setShowForm(false);
      setEditingRule(null);
      resetForm();
      loadRules();
      if (onUpdate) onUpdate();
    } catch (err) {
      alert('Failed to save rule: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'peak_hour',
      startTime: '',
      endTime: '',
      daysOfWeek: [],
      multiplier: 1.0,
      surcharge: 0,
      isActive: true,
      courtType: 'all',
    });
  };

  const handleEdit = (rule) => {
    setEditingRule(rule);
    setFormData({
      name: rule.name,
      type: rule.type,
      startTime: rule.startTime || '',
      endTime: rule.endTime || '',
      daysOfWeek: rule.daysOfWeek || [],
      multiplier: rule.multiplier || 1.0,
      surcharge: rule.surcharge || 0,
      isActive: rule.isActive !== undefined ? rule.isActive : true,
      courtType: rule.courtType || 'all',
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this pricing rule?')) return;
    try {
      await pricingRulesAPI.delete(id);
      loadRules();
      if (onUpdate) onUpdate();
    } catch (err) {
      alert('Failed to delete rule: ' + (err.response?.data?.error || err.message));
    }
  };

  const toggleDay = (day) => {
    const days = formData.daysOfWeek || [];
    if (days.includes(day)) {
      setFormData({ ...formData, daysOfWeek: days.filter((d) => d !== day) });
    } else {
      setFormData({ ...formData, daysOfWeek: [...days, day] });
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Pricing Rule Management</h2>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setEditingRule(null);
            resetForm();
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          {showForm ? 'Cancel' : 'Add Rule'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-50 p-4 rounded mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Rule Name</label>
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
                <option value="peak_hour">Peak Hour</option>
                <option value="weekend">Weekend</option>
                <option value="holiday">Holiday</option>
                <option value="premium_court">Premium Court</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            {formData.type === 'peak_hour' && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-1">Start Time (HH:mm)</label>
                  <input
                    type="time"
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">End Time (HH:mm)</label>
                  <input
                    type="time"
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    className="w-full p-2 border rounded"
                  />
                </div>
              </>
            )}
            {formData.type === 'weekend' && (
              <div>
                <label className="block text-sm font-medium mb-1">Days of Week</label>
                <div className="flex gap-2 flex-wrap">
                  {[0, 1, 2, 3, 4, 5, 6].map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(day)}
                      className={`px-3 py-1 rounded ${
                        formData.daysOfWeek?.includes(day)
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-200'
                      }`}
                    >
                      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][day]}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium mb-1">Multiplier</label>
              <input
                type="number"
                step="0.1"
                value={formData.multiplier}
                onChange={(e) =>
                  setFormData({ ...formData, multiplier: parseFloat(e.target.value) })
                }
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Surcharge ($)</label>
              <input
                type="number"
                step="0.01"
                value={formData.surcharge}
                onChange={(e) =>
                  setFormData({ ...formData, surcharge: parseFloat(e.target.value) })
                }
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Court Type</label>
              <select
                value={formData.courtType}
                onChange={(e) => setFormData({ ...formData, courtType: e.target.value })}
                className="w-full p-2 border rounded"
              >
                <option value="all">All</option>
                <option value="indoor">Indoor</option>
                <option value="outdoor">Outdoor</option>
              </select>
            </div>
            <div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="mr-2"
                />
                Active
              </label>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            {loading ? 'Saving...' : editingRule ? 'Update' : 'Create'}
          </button>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left">Name</th>
              <th className="px-4 py-2 text-left">Type</th>
              <th className="px-4 py-2 text-left">Time/Days</th>
              <th className="px-4 py-2 text-left">Multiplier</th>
              <th className="px-4 py-2 text-left">Surcharge</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rules.map((rule) => (
              <tr key={rule._id} className="border-t">
                <td className="px-4 py-2">{rule.name}</td>
                <td className="px-4 py-2 capitalize">{rule.type.replace('_', ' ')}</td>
                <td className="px-4 py-2">
                  {rule.startTime && rule.endTime
                    ? `${rule.startTime} - ${rule.endTime}`
                    : rule.daysOfWeek && rule.daysOfWeek.length > 0
                    ? rule.daysOfWeek.map((d) => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d]).join(', ')
                    : '-'}
                </td>
                <td className="px-4 py-2">{rule.multiplier || '-'}</td>
                <td className="px-4 py-2">${rule.surcharge || 0}</td>
                <td className="px-4 py-2">
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      rule.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {rule.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-2">
                  <button
                    onClick={() => handleEdit(rule)}
                    className="text-blue-600 hover:text-blue-800 mr-2"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(rule._id)}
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

export default PricingRuleManagement;

