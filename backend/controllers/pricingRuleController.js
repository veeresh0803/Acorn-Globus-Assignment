const PricingRule = require('../models/PricingRule');

// Get all pricing rules
exports.getAllPricingRules = async (req, res) => {
  try {
    const rules = await PricingRule.find();
    res.json(rules);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get single pricing rule
exports.getPricingRuleById = async (req, res) => {
  try {
    const rule = await PricingRule.findById(req.params.id);
    if (!rule) {
      return res.status(404).json({ error: 'Pricing rule not found' });
    }
    res.json(rule);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create pricing rule (Admin only)
exports.createPricingRule = async (req, res) => {
  try {
    const rule = new PricingRule(req.body);
    await rule.save();
    res.status(201).json(rule);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Update pricing rule (Admin only)
exports.updatePricingRule = async (req, res) => {
  try {
    const rule = await PricingRule.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!rule) {
      return res.status(404).json({ error: 'Pricing rule not found' });
    }
    res.json(rule);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Delete pricing rule (Admin only)
exports.deletePricingRule = async (req, res) => {
  try {
    await PricingRule.findByIdAndDelete(req.params.id);
    res.json({ message: 'Pricing rule deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

