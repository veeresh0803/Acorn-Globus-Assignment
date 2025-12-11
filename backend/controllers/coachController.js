const Coach = require('../models/Coach');

// Get all coaches
exports.getAllCoaches = async (req, res) => {
  try {
    const coaches = await Coach.find({ isAvailable: true });
    res.json(coaches);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get single coach
exports.getCoachById = async (req, res) => {
  try {
    const coach = await Coach.findById(req.params.id);
    if (!coach) {
      return res.status(404).json({ error: 'Coach not found' });
    }
    res.json(coach);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create coach (Admin only)
exports.createCoach = async (req, res) => {
  try {
    const { name, email, phone, hourlyRate } = req.body;
    const coach = new Coach({
      name,
      email,
      phone,
      hourlyRate: hourlyRate || 20,
    });
    await coach.save();
    res.status(201).json(coach);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Update coach (Admin only)
exports.updateCoach = async (req, res) => {
  try {
    const coach = await Coach.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!coach) {
      return res.status(404).json({ error: 'Coach not found' });
    }
    res.json(coach);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Delete coach (Admin only)
exports.deleteCoach = async (req, res) => {
  try {
    const coach = await Coach.findByIdAndUpdate(
      req.params.id,
      { isAvailable: false },
      { new: true }
    );
    if (!coach) {
      return res.status(404).json({ error: 'Coach not found' });
    }
    res.json({ message: 'Coach deactivated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

