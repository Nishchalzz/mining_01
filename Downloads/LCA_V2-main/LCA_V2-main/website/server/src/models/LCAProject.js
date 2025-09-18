const mongoose = require('mongoose')

const lcaProjectSchema = new mongoose.Schema({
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
    enum: ['manufacturing', 'construction', 'transportation', 'energy', 'agriculture', 'other'],
    default: 'manufacturing'
  },
  status: {
    type: String,
    enum: ['draft', 'active', 'completed', 'archived'],
    default: 'draft'
  },

  // Project Metadata
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  organization: {
    type: String,
    trim: true
  },
  industry: {
    type: String,
    trim: true
  },
  location: {
    country: String,
    region: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },

  // LCA Parameters
  functionalUnit: {
    description: {
      type: String,
      required: true,
      default: '1 kg of product'
    },
    quantity: {
      type: Number,
      required: true,
      default: 1
    },
    unit: {
      type: String,
      required: true,
      default: 'kg'
    }
  },

  // System Boundaries
  systemBoundaries: {
    cradle_to_gate: { type: Boolean, default: true },
    cradle_to_grave: { type: Boolean, default: false },
    gate_to_gate: { type: Boolean, default: false },
    includeCapitalGoods: { type: Boolean, default: false },
    includeTransportation: { type: Boolean, default: true },
    includeUsePhase: { type: Boolean, default: false },
    includeEndOfLife: { type: Boolean, default: false }
  },

  // Impact Categories
  impactCategories: [{
    name: {
      type: String,
      required: true
    },
    unit: {
      type: String,
      required: true
    },
    method: {
      type: String,
      enum: ['IPCC', 'ReCiPe', 'CML', 'TRACI', 'EF', 'custom'],
      default: 'IPCC'
    },
    enabled: {
      type: Boolean,
      default: true
    }
  }],

  // Life Cycle Stages
  lifeCycleStages: [{
    name: {
      type: String,
      required: true
    },
    description: String,
    processes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LCAProcess'
    }],
    enabled: {
      type: Boolean,
      default: true
    }
  }],

  // Results Summary
  results: {
    lastCalculated: Date,
    totalCarbonFootprint: Number,
    totalEnergyUsage: Number,
    totalWaterUsage: Number,
    circularityScore: Number,
    uncertaintyLevel: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    confidenceScore: {
      type: Number,
      min: 0,
      max: 1
    },
    detailedResults: {
      type: Map,
      of: mongoose.Schema.Types.Mixed
    }
  },

  // ML Enhancement
  mlEnhancement: {
    enabled: { type: Boolean, default: true },
    modelVersion: String,
    predictions: {
      type: Map,
      of: mongoose.Schema.Types.Mixed
    },
    confidenceScores: {
      type: Map,
      of: Number
    },
    lastMLAnalysis: Date
  },

  // Blockchain Integration
  blockchain: {
    enabled: { type: Boolean, default: false },
    transactionHash: String,
    blockNumber: Number,
    verified: { type: Boolean, default: false },
    verificationDate: Date,
    immutableHash: String
  },

  // Collaboration
  collaborators: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['owner', 'editor', 'viewer'],
      default: 'viewer'
    },
    permissions: [{
      type: String,
      enum: ['read', 'write', 'delete', 'share', 'verify']
    }],
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],

  // Version Control
  version: {
    major: { type: Number, default: 1 },
    minor: { type: Number, default: 0 },
    patch: { type: Number, default: 0 }
  },
  changelog: [{
    version: String,
    changes: String,
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    changedAt: {
      type: Date,
      default: Date.now
    }
  }],

  // Compliance & Standards
  standards: [{
    name: {
      type: String,
      enum: ['ISO_14040', 'ISO_14044', 'PAS_2050', 'GHG_Protocol', 'EPD']
    },
    version: String,
    compliant: { type: Boolean, default: false },
    verifiedBy: String,
    verificationDate: Date
  }],

  // Data Quality
  dataQuality: {
    score: {
      type: Number,
      min: 0,
      max: 10,
      default: 5
    },
    completeness: Number,
    reliability: Number,
    temporal: Number,
    geographical: Number,
    technological: Number,
    assessedAt: Date
  },

  // Sensitivity Analysis
  sensitivityAnalysis: {
    enabled: { type: Boolean, default: false },
    parameters: [String],
    results: {
      type: Map,
      of: mongoose.Schema.Types.Mixed
    },
    lastAnalysis: Date
  },

  // Tags and Categories
  tags: [String],
  customFields: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  }

}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Indexes
lcaProjectSchema.index({ createdBy: 1 })
lcaProjectSchema.index({ status: 1 })
lcaProjectSchema.index({ category: 1 })
lcaProjectSchema.index({ 'results.lastCalculated': -1 })
lcaProjectSchema.index({ 'blockchain.verified': 1 })
lcaProjectSchema.index({ tags: 1 })

// Virtual for project URL
lcaProjectSchema.virtual('url').get(function() {
  return `/projects/${this._id}`
})

// Virtual for version string
lcaProjectSchema.virtual('versionString').get(function() {
  return `${this.version.major}.${this.version.minor}.${this.version.patch}`
})

// Methods
lcaProjectSchema.methods.incrementVersion = function(type = 'patch') {
  switch (type) {
    case 'major':
      this.version.major += 1
      this.version.minor = 0
      this.version.patch = 0
      break
    case 'minor':
      this.version.minor += 1
      this.version.patch = 0
      break
    default:
      this.version.patch += 1
  }
  return this.save()
}

lcaProjectSchema.methods.addCollaborator = function(userId, role = 'viewer') {
  const existingIndex = this.collaborators.findIndex(c => c.user.toString() === userId.toString())

  if (existingIndex >= 0) {
    this.collaborators[existingIndex].role = role
  } else {
    this.collaborators.push({
      user: userId,
      role: role,
      permissions: role === 'owner' ? ['read', 'write', 'delete', 'share', 'verify'] :
                   role === 'editor' ? ['read', 'write', 'share'] :
                   ['read']
    })
  }

  return this.save()
}

lcaProjectSchema.methods.canAccess = function(userId, permission = 'read') {
  if (this.createdBy.toString() === userId.toString()) {
    return true
  }

  const collaborator = this.collaborators.find(c => c.user.toString() === userId.toString())
  return collaborator && collaborator.permissions.includes(permission)
}

// Static methods
lcaProjectSchema.statics.findByUser = function(userId, role = null) {
  const query = {
    $or: [
      { createdBy: userId },
      { 'collaborators.user': userId }
    ]
  }

  if (role) {
    query['collaborators.role'] = role
  }

  return this.find(query)
}

lcaProjectSchema.statics.findPublic = function() {
  return this.find({
    'collaborators.role': 'public',
    status: { $in: ['active', 'completed'] }
  })
}

// Pre-save middleware
lcaProjectSchema.pre('save', function(next) {
  if (this.isNew) {
    // Set default impact categories
    if (!this.impactCategories || this.impactCategories.length === 0) {
      this.impactCategories = [
        { name: 'Climate Change', unit: 'kg CO₂ eq', method: 'IPCC' },
        { name: 'Ozone Depletion', unit: 'kg CFC-11 eq', method: 'IPCC' },
        { name: 'Acidification', unit: 'kg SO₂ eq', method: 'ReCiPe' },
        { name: 'Eutrophication', unit: 'kg PO₄³⁻ eq', method: 'ReCiPe' },
        { name: 'Fossil Resource Scarcity', unit: 'kg oil eq', method: 'ReCiPe' },
        { name: 'Water Consumption', unit: 'm³', method: 'custom' }
      ]
    }

    // Set default life cycle stages
    if (!this.lifeCycleStages || this.lifeCycleStages.length === 0) {
      this.lifeCycleStages = [
        { name: 'Raw Material Extraction', description: 'Extraction and processing of raw materials' },
        { name: 'Manufacturing', description: 'Production and assembly processes' },
        { name: 'Transportation', description: 'Transportation of materials and products' },
        { name: 'Use Phase', description: 'Product use and maintenance' },
        { name: 'End of Life', description: 'Disposal, recycling, or reuse' }
      ]
    }
  }

  next()
})

module.exports = mongoose.model('LCAProject', lcaProjectSchema)