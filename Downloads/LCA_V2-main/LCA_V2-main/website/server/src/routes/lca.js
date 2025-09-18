const express = require('express')
const { body, validationResult } = require('express-validator')
const { predictLCAWithML, batchProcessLCA, validateMLService } = require('../utils/mlService')
const router = express.Router()

// Validation middleware
const validateLCAInput = [
  body('material').isIn(['steel', 'aluminum', 'plastic', 'wood']).withMessage('Invalid material type'),
  body('quantity').isNumeric().withMessage('Quantity must be a number'),
  body('energy').optional().isNumeric().withMessage('Energy must be a number'),
  body('transportation').optional().isNumeric().withMessage('Transportation must be a number')
]

// POST /api/lca/calculate - Calculate LCA metrics with ML predictions
router.post('/calculate', validateLCAInput, async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      })
    }

    const { material, quantity, energy = 0, transportation = 0, processType = 'manufacturing' } = req.body

    // Use enhanced ML predictions
    const mlResults = await predictLCAWithML({
      material,
      quantity,
      energy,
      transportation,
      processType
    })

    res.json({
      success: true,
      input: req.body,
      ...mlResults,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('LCA calculation error:', error)
    res.status(500).json({
      error: 'Failed to calculate LCA',
      message: error.message
    })
  }
})

// GET /api/lca/materials - Get available materials
router.get('/materials', (req, res) => {
  const materials = [
    {
      id: 'steel',
      name: 'Steel',
      carbonFactor: 2.5,
      description: 'High-strength structural material'
    },
    {
      id: 'aluminum',
      name: 'Aluminum',
      carbonFactor: 8.2,
      description: 'Lightweight, corrosion-resistant metal'
    },
    {
      id: 'plastic',
      name: 'Plastic (PET)',
      carbonFactor: 3.8,
      description: 'Versatile polymer material'
    },
    {
      id: 'wood',
      name: 'Wood',
      carbonFactor: 0.9,
      description: 'Renewable natural material'
    }
  ]

  res.json({ materials })
})

// GET /api/lca/credits - Get carbon credits
router.get('/credits', (req, res) => {
  // Demo carbon credits data
  const credits = [
    {
      id: 'CC001',
      type: 'Renewable Energy',
      amount: 50,
      price: 15.50,
      status: 'verified',
      project: 'Solar Farm Alpha'
    },
    {
      id: 'CC002',
      type: 'Reforestation',
      amount: 75,
      price: 18.20,
      status: 'verified',
      project: 'Amazon Restoration'
    },
    {
      id: 'CC003',
      type: 'Energy Efficiency',
      amount: 25,
      price: 12.80,
      status: 'pending',
      project: 'Industrial Optimization'
    }
  ]

  const summary = {
    totalCredits: credits.reduce((sum, c) => sum + c.amount, 0),
    totalValue: credits.reduce((sum, c) => sum + (c.amount * c.price), 0),
    verified: credits.filter(c => c.status === 'verified').length
  }

  res.json({ credits, summary })
})

// POST /api/lca/batch - Batch process multiple LCA calculations
router.post('/batch', async (req, res) => {
  try {
    const { batchData } = req.body

    if (!Array.isArray(batchData) || batchData.length === 0) {
      return res.status(400).json({
        error: 'Invalid batch data',
        message: 'Batch data must be a non-empty array'
      })
    }

    if (batchData.length > 100) {
      return res.status(400).json({
        error: 'Batch too large',
        message: 'Maximum 100 items per batch'
      })
    }

    const results = await batchProcessLCA(batchData)

    res.json({
      success: true,
      ...results,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Batch processing error:', error)
    res.status(500).json({
      error: 'Batch processing failed',
      message: error.message
    })
  }
})

// GET /api/lca/ml-status - Check ML service status
router.get('/ml-status', async (req, res) => {
  try {
    const status = await validateMLService()
    res.json({
      success: true,
      ...status,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('ML service status error:', error)
    res.status(500).json({
      error: 'Failed to check ML service',
      message: error.message
    })
  }
})

// POST /api/lca/predict-missing - Predict missing LCA values
router.post('/predict-missing', async (req, res) => {
  try {
    const { knownValues } = req.body

    if (!knownValues || Object.keys(knownValues).length === 0) {
      return res.status(400).json({
        error: 'Invalid input',
        message: 'Known values must be provided'
      })
    }

    // Use ML service to predict missing values
    const predictions = await predictLCAWithML({
      ...knownValues,
      quantity: knownValues.quantity || 1
    })

    res.json({
      success: true,
      knownValues,
      predictions: predictions.predictions,
      confidence: predictions.confidence,
      modelInfo: predictions.modelInfo,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Missing value prediction error:', error)
    res.status(500).json({
      error: 'Failed to predict missing values',
      message: error.message
    })
  }
})

// Helper function to calculate LCA metrics
function calculateLCA(material, quantity, energy, transportation) {
  // Material carbon factors (kg CO2 per kg material)
  const materialFactors = {
    steel: { carbon: 2.5, energy: 1.2, water: 0.8 },
    aluminum: { carbon: 8.2, energy: 15.7, water: 2.1 },
    plastic: { carbon: 3.8, energy: 2.2, water: 1.1 },
    wood: { carbon: 0.9, energy: 0.5, water: 0.3 }
  }

  const factors = materialFactors[material] || materialFactors.steel

  // Calculate basic impacts
  const materialCarbon = quantity * factors.carbon
  const materialEnergy = quantity * factors.energy
  const materialWater = quantity * factors.water

  // Add energy consumption impact (0.5 kg CO2 per kWh)
  const energyCarbon = energy * 0.5

  // Add transportation impact (0.1 kg CO2 per km)
  const transportCarbon = transportation * 0.1

  // Total calculations
  const totalCarbon = materialCarbon + energyCarbon + transportCarbon
  const totalEnergy = materialEnergy + energy
  const totalWater = materialWater

  // Calculate circularity score (0-100)
  let circularityScore = 40 // Base score

  // Bonuses for efficiency
  if (material === 'wood') circularityScore += 20 // Renewable material
  if (material === 'aluminum') circularityScore += 10 // Highly recyclable
  if (energy < 100) circularityScore += 15 // Energy efficient
  if (transportation < 500) circularityScore += 10 // Local sourcing

  circularityScore = Math.min(100, circularityScore)

  // Generate recommendations
  const recommendations = generateRecommendations(material, totalCarbon, energy, transportation)

  return {
    results: {
      carbonFootprint: Math.round(totalCarbon * 100) / 100,
      energyUsage: Math.round(totalEnergy * 100) / 100,
      waterUsage: Math.round(totalWater * 100) / 100,
      circularityScore: Math.round(circularityScore),
      breakdown: {
        material: Math.round(materialCarbon * 100) / 100,
        energy: Math.round(energyCarbon * 100) / 100,
        transportation: Math.round(transportCarbon * 100) / 100
      }
    },
    recommendations
  }
}

// Helper function to generate recommendations
function generateRecommendations(material, carbonFootprint, energy, transportation) {
  const recommendations = []

  // Material-specific recommendations
  if (material === 'steel') {
    recommendations.push('Consider using recycled steel content to reduce carbon footprint by 30%')
  } else if (material === 'aluminum') {
    recommendations.push('Implement renewable energy in smelting processes')
  } else if (material === 'plastic') {
    recommendations.push('Explore bio-based plastic alternatives')
  }

  // Energy recommendations
  if (energy > 100) {
    recommendations.push('Switch to renewable energy sources to reduce emissions')
  }

  // Transportation recommendations
  if (transportation > 500) {
    recommendations.push('Optimize supply chain and reduce transportation distances')
  }

  // General recommendations
  if (carbonFootprint > 3000) {
    recommendations.push('Consider implementing carbon offset programs')
  }

  recommendations.push('Design for circularity and end-of-life recycling')

  return recommendations.slice(0, 4) // Limit to 4 recommendations
}

module.exports = router