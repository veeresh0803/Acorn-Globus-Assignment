import React, { useState, useEffect } from 'react';
import {
  courtsAPI,
  coachesAPI,
  equipmentAPI,
  pricingRulesAPI,
  bookingsAPI,
} from '../services/api';
import CourtManagement from '../components/admin/CourtManagement';
import CoachManagement from '../components/admin/CoachManagement';
import EquipmentManagement from '../components/admin/EquipmentManagement';
import PricingRuleManagement from '../components/admin/PricingRuleManagement';
import BookingManagement from '../components/admin/BookingManagement';

const AdminDashboard = ({ isAdmin }) => {
  const [activeTab, setActiveTab] = useState('courts');
  const [stats, setStats] = useState({
    totalCourts: 0,
    totalCoaches: 0,
    totalBookings: 0,
    activeRules: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [courtsRes, coachesRes, bookingsRes, rulesRes] = await Promise.all([
        courtsAPI.getAll(),
        coachesAPI.getAll(),
        bookingsAPI.getAll(),
        pricingRulesAPI.getAll(),
      ]);

      setStats({
        totalCourts: courtsRes.data.length,
        totalCoaches: coachesRes.data.length,
        totalBookings: bookingsRes.data.length,
        activeRules: rulesRes.data.filter((r) => r.isActive).length,
      });
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  const tabs = [
    { id: 'courts', label: 'Courts' },
    { id: 'coaches', label: 'Coaches' },
    { id: 'equipment', label: 'Equipment' },
    { id: 'pricing-rules', label: 'Pricing Rules' },
    { id: 'bookings', label: 'Bookings' },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-gray-600 text-sm">Total Courts</div>
          <div className="text-2xl font-bold">{stats.totalCourts}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-gray-600 text-sm">Total Coaches</div>
          <div className="text-2xl font-bold">{stats.totalCoaches}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-gray-600 text-sm">Total Bookings</div>
          <div className="text-2xl font-bold">{stats.totalBookings}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-gray-600 text-sm">Active Rules</div>
          <div className="text-2xl font-bold">{stats.activeRules}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-3 text-sm font-medium border-b-2 transition ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'courts' && <CourtManagement onUpdate={loadStats} />}
          {activeTab === 'coaches' && <CoachManagement onUpdate={loadStats} />}
          {activeTab === 'equipment' && <EquipmentManagement onUpdate={loadStats} />}
          {activeTab === 'pricing-rules' && <PricingRuleManagement onUpdate={loadStats} />}
          {activeTab === 'bookings' && <BookingManagement />}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

