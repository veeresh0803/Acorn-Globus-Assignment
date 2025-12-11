const mongoose = require('mongoose');
require('dotenv').config();
const connectDB = require('../config/database');

const Court = require('../models/Court');
const Coach = require('../models/Coach');
const Equipment = require('../models/Equipment');
const PricingRule = require('../models/PricingRule');
const User = require('../models/User');

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data (optional - comment out if you want to keep existing data)
    // await Court.deleteMany({});
    // await Coach.deleteMany({});
    // await Equipment.deleteMany({});
    // await PricingRule.deleteMany({});
    // await User.deleteMany({});

    // Create Courts (skip if already exists)
    const courtData = [
      {
        name: 'Court 1 - Indoor',
        type: 'indoor',
        basePrice: 15,
        isActive: true,
      },
      {
        name: 'Court 2 - Indoor',
        type: 'indoor',
        basePrice: 15,
        isActive: true,
      },
      {
        name: 'Court 3 - Outdoor',
        type: 'outdoor',
        basePrice: 10,
        isActive: true,
      },
    ];

    const courts = [];
    for (const court of courtData) {
      const existing = await Court.findOne({ name: court.name });
      if (!existing) {
        const newCourt = await Court.create(court);
        courts.push(newCourt);
      } else {
        courts.push(existing);
      }
    }

    console.log('✓ Courts checked/created');

    // Create Coaches (skip if already exists)
    const coachData = [
      {
        name: 'John Smith',
        email: 'john.smith@example.com',
        phone: '123-456-7890',
        hourlyRate: 25,
        isAvailable: true,
      },
      {
        name: 'Sarah Johnson',
        email: 'sarah.johnson@example.com',
        phone: '123-456-7891',
        hourlyRate: 30,
        isAvailable: true,
      },
    ];

    const coaches = [];
    for (const coach of coachData) {
      const existing = await Coach.findOne({ email: coach.email });
      if (!existing) {
        const newCoach = await Coach.create(coach);
        coaches.push(newCoach);
      } else {
        coaches.push(existing);
      }
    }

    console.log('✓ Coaches checked/created');

    // Create Equipment (skip if already exists)
    const equipmentData = [
      {
        name: 'Badminton Racket',
        type: 'racket',
        totalStock: 20,
        rentalPrice: 5,
      },
      {
        name: 'Sports Shoes',
        type: 'shoes',
        totalStock: 15,
        rentalPrice: 3,
      },
    ];

    const equipment = [];
    for (const eq of equipmentData) {
      const existing = await Equipment.findOne({ name: eq.name, type: eq.type });
      if (!existing) {
        const newEq = await Equipment.create(eq);
        equipment.push(newEq);
      } else {
        equipment.push(existing);
      }
    }

    console.log('✓ Equipment checked/created');

    // Create Pricing Rules (skip if already exists)
    const ruleData = [
      {
        name: 'Evening Peak Hours',
        type: 'peak_hour',
        startTime: '18:00',
        endTime: '21:00',
        multiplier: 1.5,
        isActive: true,
        courtType: 'all',
      },
      {
        name: 'Weekend Surcharge',
        type: 'weekend',
        daysOfWeek: [0, 6], // Sunday and Saturday
        surcharge: 5,
        isActive: true,
        courtType: 'all',
      },
      {
        name: 'Indoor Premium',
        type: 'premium_court',
        surcharge: 3,
        isActive: true,
        courtType: 'indoor',
      },
    ];

    const pricingRules = [];
    for (const rule of ruleData) {
      const existing = await PricingRule.findOne({ name: rule.name });
      if (!existing) {
        const newRule = await PricingRule.create(rule);
        pricingRules.push(newRule);
      } else {
        pricingRules.push(existing);
      }
    }

    console.log('✓ Pricing rules checked/created');

    // Create Admin User (skip if already exists)
    let adminUser = await User.findOne({ email: 'admin@example.com' });
    if (!adminUser) {
      adminUser = await User.create({
        name: 'Admin User',
        email: 'admin@example.com',
        phone: '123-456-7899',
        role: 'admin',
      });
    }

    // Create Regular User (skip if already exists)
    let regularUser = await User.findOne({ email: 'demo@example.com' });
    if (!regularUser) {
      regularUser = await User.create({
        name: 'Demo User',
        email: 'demo@example.com',
        phone: '123-456-7898',
        role: 'user',
      });
    }

    console.log('✓ Users checked/created');

    console.log('\n✅ Seed data created successfully!');
    console.log('\nSample Data Summary:');
    console.log(`- Courts: ${courts.length}`);
    console.log(`- Coaches: ${coaches.length}`);
    console.log(`- Equipment: ${equipment.length}`);
    console.log(`- Pricing Rules: ${pricingRules.length}`);
    console.log(`- Users: 2 (1 admin, 1 regular)`);

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();

