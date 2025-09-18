const mongoose = require('mongoose')

const lcaProcessSchema = new mongoose.Schema({
  // Basic Information
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    maxlength: 1000
  },
  category: {
    type: String,
    enum: ['extraction', 'manufacturing', 'transport', 'energy', 'waste', 'recycling', 'other'],
    required: true
  },
  subcategory: {
    type: String,
    trim: true
  },

  // Process Details
  processType: {
    type: String,
    enum: ['unit_process', 'system_process', 'aggregated'],
    default: 'unit_process'
  },
  technology: {
    type: String,
    trim: true
  },
  geography: {
    scope: {
      type: String,
      enum: ['global', 'continental', 'country', 'regional', 'local', 'site-specific'],
      default: 'global'
    },
    location: String,
    representativeness: {
      type: String,
      enum: ['very_representative', 'representative', 'somewhat_representative', 'not_representative'],
      default: 'representative'
    }
  },
  temporality: {
    validFrom: Date,
    validUntil: Date,
    dataVintage: Number, // Year of data
    representativeness: {
      type: String,
      enum: ['current', 'recent', 'historical', 'projected'],
      default: 'current'
    }
  },

  // Reference Flow
  referenceFlow: {
    amount: {
      type: Number,
      required: true,
      default: 1
    },
    unit: {
      type: String,
      required: true,
      default: 'kg'
    },
    substance: {
      type: String,
      required: true
    },
    direction: {
      type: String,
      enum: ['input', 'output'],
      default: 'output'
    }
  },

  // Inputs (Elementary and Technosphere)
  inputs: [{
    type: {
      type: String,
      enum: ['elementary', 'technosphere'],
      required: true
    },
    substance: {
      type: String,
      required: true
    },
    amount: {
      type: Number,
      required: true
    },
    unit: {
      type: String,
      required: true
    },
    compartment: {
      type: String,
      enum: ['air', 'water', 'soil', 'resource', 'technosphere'],
      required: true
    },
    uncertainty: {
      distributionType: {
        type: String,
        enum: ['normal', 'lognormal', 'uniform', 'triangular', 'beta'],
        default: 'normal'
      },
      standardDeviation: Number,
      minimum: Number,
      maximum: Number,
      mode: Number
    },
    dataQuality: {
      reliability: { type: Number, min: 1, max: 5, default: 3 },
      completeness: { type: Number, min: 1, max: 5, default: 3 },
      temporal: { type: Number, min: 1, max: 5, default: 3 },
      geographical: { type: Number, min: 1, max: 5, default: 3 },
      technological: { type: Number, min: 1, max: 5, default: 3 }
    },
    source: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DataSource'
    },
    comment: String
  }],

  // Outputs (Elementary and Technosphere)
  outputs: [{
    type: {
      type: String,
      enum: ['elementary', 'technosphere'],
      required: true
    },
    substance: {
      type: String,
      required: true
    },
    amount: {
      type: Number,
      required: true
    },
    unit: {
      type: String,
      required: true
    },
    compartment: {
      type: String,
      enum: ['air', 'water', 'soil', 'waste', 'technosphere'],
      required: true
    },
    uncertainty: {
      distributionType: {
        type: String,
        enum: ['normal', 'lognormal', 'uniform', 'triangular', 'beta'],
        default: 'normal'
      },
      standardDeviation: Number,
      minimum: Number,
      maximum: Number,
      mode: Number
    },
    dataQuality: {
      reliability: { type: Number, min: 1, max: 5, default: 3 },
      completeness: { type: Number, min: 1, max: 5, default: 3 },
      temporal: { type: Number, min: 1, max: 5, default: 3 },
      geographical: { type: Number, min: 1, max: 5, default: 3 },
      technological: { type: Number, min: 1, max: 5, default: 3 }
    },
    source: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DataSource'
    },
    comment: String
  }],

  // Impact Assessment
  characterizationFactors: {
    type: Map,
    of: {
      value: Number,
      unit: String,
      method: String,
      source: String
    }
  },

  // ML Enhancement
  mlPredictions: {
    enabled: { type: Boolean, default: true },
    predictions: {
      type: Map,
      of: {
        value: Number,
        confidence: Number,
        method: String,
        timestamp: Date
      }
    },
    uncertaintyAnalysis: {
      type: Map,
      of: {
        mean: Number,
        standardDeviation: Number,
        confidenceInterval95: {
          lower: Number,
          upper: Number
        }
      }
    }
  },

  // Data Sources and Provenance
  dataSources: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DataSource'
  }],
  originalSource: String,
  derivedFrom: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LCAProcess'
  }],

  // Quality Metrics
  dataQualityIndicator: {
    overall: { type: Number, min: 1, max: 5, default: 3 },
    reliability: { type: Number, min: 1, max: 5, default: 3 },
    completeness: { type: Number, min: 1, max: 5, default: 3 },
    temporal: { type: Number, min: 1, max: 5, default: 3 },
    geographical: { type: Number, min: 1, max: 5, default: 3 },
    technological: { type: Number, min: 1, max: 5, default: 3 }
  },

  // Process Parameters
  parameters: [{
    name: String,
    value: mongoose.Schema.Types.Mixed,
    unit: String,
    description: String,
    isVariable: { type: Boolean, default: false },
    range: {
      min: Number,
      max: Number
    }
  }],

  // Allocation
  allocation: {
    method: {
      type: String,
      enum: ['none', 'mass', 'economic', 'energy', 'exergy', 'custom'],
      default: 'none'
    },
    factors: [{
      product: String,
      factor: Number,
      basis: String
    }]
  },

  // Metadata
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LCAProject'
  },
  isTemplate: {
    type: Boolean,
    default: false
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  tags: [String],
  version: {
    type: String,
    default: '1.0.0'
  },

  // Status and Validation
  status: {
    type: String,
    enum: ['draft', 'validated', 'verified', 'published', 'deprecated'],
    default: 'draft'
  },
  validationStatus: {
    isValid: { type: Boolean, default: false },
    validatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    validatedAt: Date,
    validationNotes: String,
    errors: [String],
    warnings: [String]
  }

}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Indexes
lcaProcessSchema.index({ category: 1 })
lcaProcessSchema.index({ 'geography.location': 1 })
lcaProcessSchema.index({ createdBy: 1 })
lcaProcessSchema.index({ project: 1 })
lcaProcessSchema.index({ isTemplate: 1 })
lcaProcessSchema.index({ isPublic: 1 })
lcaProcessSchema.index({ status: 1 })
lcaProcessSchema.index({ tags: 1 })
lcaProcessSchema.index({ 'referenceFlow.substance': 1 })

// Virtuals
lcaProcessSchema.virtual('totalInputs').get(function() {
  return this.inputs.length
})

lcaProcessSchema.virtual('totalOutputs').get(function() {
  return this.outputs.length
})

lcaProcessSchema.virtual('dataQualityScore').get(function() {
  const dqi = this.dataQualityIndicator
  return Math.round(((dqi.reliability + dqi.completeness + dqi.temporal +
                     dqi.geographical + dqi.technological) / 5) * 100) / 100
})

// Methods
lcaProcessSchema.methods.addInput = function(inputData) {
  this.inputs.push(inputData)
  return this.save()
}

lcaProcessSchema.methods.addOutput = function(outputData) {
  this.outputs.push(outputData)
  return this.save()
}

lcaProcessSchema.methods.calculateMassBalance = function() {
  const totalInputMass = this.inputs
    .filter(input => ['kg', 'g', 't'].includes(input.unit))
    .reduce((sum, input) => {
      const massInKg = input.unit === 'g' ? input.amount / 1000 :
                       input.unit === 't' ? input.amount * 1000 :
                       input.amount
      return sum + massInKg
    }, 0)

  const totalOutputMass = this.outputs
    .filter(output => ['kg', 'g', 't'].includes(output.unit))
    .reduce((sum, output) => {
      const massInKg = output.unit === 'g' ? output.amount / 1000 :
                       output.unit === 't' ? output.amount * 1000 :
                       output.amount
      return sum + massInKg
    }, 0)

  return {
    totalInputMass,
    totalOutputMass,
    massBalance: totalInputMass - totalOutputMass,
    isBalanced: Math.abs(totalInputMass - totalOutputMass) < 0.01
  }
}

lcaProcessSchema.methods.validate = function() {
  const errors = []
  const warnings = []

  // Check reference flow
  if (!this.referenceFlow || !this.referenceFlow.substance) {
    errors.push('Reference flow substance is required')
  }

  // Check mass balance
  const massBalance = this.calculateMassBalance()
  if (!massBalance.isBalanced) {
    warnings.push(`Mass balance issue: ${massBalance.massBalance.toFixed(3)} kg difference`)
  }

  // Check for required outputs
  if (this.outputs.length === 0) {
    errors.push('At least one output is required')
  }

  // Check data quality
  if (this.dataQualityScore < 2) {
    warnings.push('Low data quality score')
  }

  this.validationStatus = {
    isValid: errors.length === 0,
    validatedAt: new Date(),
    errors,
    warnings
  }

  return this.save()
}

// Static methods
lcaProcessSchema.statics.findByCategory = function(category) {
  return this.find({ category })
}

lcaProcessSchema.statics.findTemplates = function() {
  return this.find({ isTemplate: true, isPublic: true })
}

lcaProcessSchema.statics.findBySubstance = function(substance) {
  return this.find({
    $or: [
      { 'inputs.substance': new RegExp(substance, 'i') },
      { 'outputs.substance': new RegExp(substance, 'i') },
      { 'referenceFlow.substance': new RegExp(substance, 'i') }
    ]
  })
}

// Pre-save middleware
lcaProcessSchema.pre('save', function(next) {
  // Calculate overall data quality indicator
  if (this.isModified('dataQualityIndicator')) {
    const dqi = this.dataQualityIndicator
    this.dataQualityIndicator.overall = Math.round(
      (dqi.reliability + dqi.completeness + dqi.temporal +
       dqi.geographical + dqi.technological) / 5
    )
  }

  next()
})

module.exports = mongoose.model('LCAProcess', lcaProcessSchema)