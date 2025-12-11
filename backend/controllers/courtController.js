const Court = require('../models/Court');

// Get all courts
exports.getAllCourts = async (req, res) => {
  try {
    const courts = await Court.find({ isActive: true });
    res.json(courts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get single court
exports.getCourtById = async (req, res) => {
  try {
    const court = await Court.findById(req.params.id);
    if (!court) {
      return res.status(404).json({ error: 'Court not found' });
    }
    res.json(court);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create court (Admin only)
exports.createCourt = async (req, res) => {
  try {
    const { name, type, basePrice } = req.body;
    const court = new Court({
      name,
      type,
      basePrice: basePrice || 10,
    });
    await court.save();
    res.status(201).json(court);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Update court (Admin only)
exports.updateCourt = async (req, res) => {
  try {
    const court = await Court.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!court) {
      return res.status(404).json({ error: 'Court not found' });
    }
    res.json(court);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Delete court (Admin only)
exports.deleteCourt = async (req, res) => {
  try {
    const court = await Court.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!court) {
      return res.status(404).json({ error: 'Court not found' });
    }
    res.json({ message: 'Court deactivated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

