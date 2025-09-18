const mongoose = require('mongoose')

const lcaResultSchema = new mongoose.Schema({
  // Input parameters
  material: {
    type: String,
    required: true,
    enum: ['steel', 'aluminum', 'plastic', 'wood']
  },
  quantity: {
    type: Number,
    required: true,
    min: 0
  },
  energy: {
    type: Number,
    default: 0,
    min: 0
  },
  transportation: {
    type: Number,
    default: 0,
    min: 0
  },

  // Results
  results: {
    carbonFootprint: {
      type: Number,
      required: true
    },
    energyUsage: {
      type: Number,
      required: true
    },
    waterUsage: {
      type: Number,
      required: true
    },
    circularityScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    breakdown: {
      material: Number,
      energy: Number,
      transportation: Number
    }
  },

  // AI recommendations
  recommendations: [{
    type: String
  }],

  // Metadata
  calculatedAt: {
    type: Date,
    default: Date.now
  },
  version: {
    type: String,
    default: '1.0'
  },
  userId: {
    type: String,
    default: 'anonymous'
  }
}, {
  timestamps: true
})

// Index for efficient queries
lcaResultSchema.index({ material: 1, calculatedAt: -1 })
lcaResultSchema.index({ 'results.carbonFootprint': 1 })

// Virtual for environmental impact grade
lcaResultSchema.virtual('environmentalGrade').get(function() {
  const score = this.results.circularityScore
  if (score >= 80) return 'A'
  if (score >= 60) return 'B'
  if (score >= 40) return 'C'
  if (score >= 20) return 'D'
  return 'F'
})

// Method to compare with industry benchmarks
lcaResultSchema.methods.compareWithBenchmarks = function() {
  const benchmarks = {
    steel: { carbon: 2500, energy: 1200, water: 800 },
    aluminum: { carbon: 8200, energy: 15700, water: 2100 },
    plastic: { carbon: 3800, energy: 2200, water: 1100 },
    wood: { carbon: 900, energy: 500, water: 300 }
  }

  const benchmark = benchmarks[this.material]
  if (!benchmark) return null

  return {
    carbonFootprint: {
      value: this.results.carbonFootprint,
      benchmark: benchmark.carbon,
      performance: this.results.carbonFootprint < benchmark.carbon ? 'better' : 'worse',
      difference: Math.round(((this.results.carbonFootprint - benchmark.carbon) / benchmark.carbon) * 100)
    },
    energyUsage: {
      value: this.results.energyUsage,
      benchmark: benchmark.energy,
      performance: this.results.energyUsage < benchmark.energy ? 'better' : 'worse',
      difference: Math.round(((this.results.energyUsage - benchmark.energy) / benchmark.energy) * 100)
    },
    waterUsage: {
      value: this.results.waterUsage,
      benchmark: benchmark.water,
      performance: this.results.waterUsage < benchmark.water ? 'better' : 'worse',
      difference: Math.round(((this.results.waterUsage - benchmark.water) / benchmark.water) * 100)
    }
  }
}

module.exports = mongoose.model('LCAResult', lcaResultSchema)