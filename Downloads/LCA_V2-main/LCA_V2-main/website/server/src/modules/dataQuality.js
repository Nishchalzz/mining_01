/**
 * Data Quality Assessment Module
 * ISO 14040/44 Compliant Pedigree Matrix Implementation
 * Based on Weidema & Wesnaes (1996) and ecoinvent methodology
 */

class DataQualityAssessment {
  constructor() {
    this.pedigreeMatrix = this.initializePedigreeMatrix();
    this.qualityIndicators = this.initializeQualityIndicators();
    this.aggregationMethods = new Map();
    this.initializeAggregationMethods();
  }

  /**
   * Initialize standard pedigree matrix according to ecoinvent methodology
   */
  initializePedigreeMatrix() {
    return {
      reliability: {
        name: 'Reliability',
        description: 'Evaluation of the sources of the data used',
        scores: {
          1: {
            description: 'Verified data based on measurements',
            uncertaintyFactor: 1.0,
            examples: 'Data from certified measurements, peer-reviewed publications'
          },
          2: {
            description: 'Verified data partly based on assumptions OR non-verified data based on measurements',
            uncertaintyFactor: 1.05,
            examples: 'Data from uncertified measurements, industry reports'
          },
          3: {
            description: 'Non-verified data partly based on qualified assumptions',
            uncertaintyFactor: 1.10,
            examples: 'Data from calculations based on engineering principles'
          },
          4: {
            description: 'Qualified estimate (e.g. by industrial expert)',
            uncertaintyFactor: 1.20,
            examples: 'Expert judgments, estimates from experienced practitioners'
          },
          5: {
            description: 'Non-qualified estimate',
            uncertaintyFactor: 1.50,
            examples: 'Rough estimates, extrapolations with high uncertainty'
          }
        }
      },
      completeness: {
        name: 'Completeness',
        description: 'Degree to which the data set represents the true population of interest',
        scores: {
          1: {
            description: 'Representative data from all sites relevant for the market considered, over an adequate period to even out normal fluctuations',
            uncertaintyFactor: 1.0,
            examples: 'Data covering >80% of market, multiple years'
          },
          2: {
            description: 'Representative data from >50% of the sites relevant for the market considered, over an adequate period to even out normal fluctuations',
            uncertaintyFactor: 1.02,
            examples: 'Data covering 50-80% of market'
          },
          3: {
            description: 'Representative data from only some sites (<<50%) relevant for the market considered OR >50% of sites but from shorter periods',
            uncertaintyFactor: 1.05,
            examples: 'Data covering 20-50% of market, or limited time period'
          },
          4: {
            description: 'Representative data from only one site relevant for the market considered OR some sites but from shorter periods',
            uncertaintyFactor: 1.10,
            examples: 'Single facility data, seasonal data only'
          },
          5: {
            description: 'Representativeness unknown or data from a small number of sites and from shorter periods',
            uncertaintyFactor: 1.20,
            examples: 'Limited data with unknown representativeness'
          }
        }
      },
      temporalCorrelation: {
        name: 'Temporal Correlation',
        description: 'Degree to which the data set represents the true temporal distribution',
        scores: {
          1: {
            description: 'Less than 3 years of difference to the time period of the data set',
            uncertaintyFactor: 1.0,
            examples: 'Recent data (within 3 years)'
          },
          2: {
            description: 'Less than 6 years of difference to the time period of the data set',
            uncertaintyFactor: 1.03,
            examples: 'Data 3-6 years old'
          },
          3: {
            description: 'Less than 10 years of difference to the time period of the data set',
            uncertaintyFactor: 1.10,
            examples: 'Data 6-10 years old'
          },
          4: {
            description: 'Less than 15 years of difference to the time period of the data set',
            uncertaintyFactor: 1.20,
            examples: 'Data 10-15 years old'
          },
          5: {
            description: 'Age of data unknown or more than 15 years of difference to the time period of the data set',
            uncertaintyFactor: 1.50,
            examples: 'Very old data or unknown age'
          }
        }
      },
      geographicalCorrelation: {
        name: 'Geographical Correlation',
        description: 'Degree to which the data set represents the true geographical distribution',
        scores: {
          1: {
            description: 'Data from area under study',
            uncertaintyFactor: 1.0,
            examples: 'Local data from study region'
          },
          2: {
            description: 'Average data from larger area in which the area under study is included',
            uncertaintyFactor: 1.01,
            examples: 'National average for regional study'
          },
          3: {
            description: 'Data from area with slightly similar production conditions',
            uncertaintyFactor: 1.02,
            examples: 'Data from similar climate/economic conditions'
          },
          4: {
            description: 'Data from area with similar production conditions',
            uncertaintyFactor: 1.05,
            examples: 'Data from similar technology level'
          },
          5: {
            description: 'Data from unknown or distinctly different area',
            uncertaintyFactor: 1.10,
            examples: 'Data from very different economic/technological context'
          }
        }
      },
      technologyCorrelation: {
        name: 'Technology Correlation',
        description: 'Degree to which the data set represents the true technology distribution',
        scores: {
          1: {
            description: 'Data from enterprises, processes and materials under study',
            uncertaintyFactor: 1.0,
            examples: 'Exact technology match'
          },
          2: {
            description: 'Data from processes and materials under study (i.e. identical technology) but from different enterprises',
            uncertaintyFactor: 1.05,
            examples: 'Same technology, different companies'
          },
          3: {
            description: 'Data from processes and materials under study but from different technology',
            uncertaintyFactor: 1.20,
            examples: 'Similar process, different technology generation'
          },
          4: {
            description: 'Data on related processes or materials',
            uncertaintyFactor: 1.50,
            examples: 'Related but not identical processes'
          },
          5: {
            description: 'Data on related processes or materials but from different technology',
            uncertaintyFactor: 2.00,
            examples: 'Significantly different technology'
          }
        }
      }
    };
  }

  /**
   * Initialize additional quality indicators
   */
  initializeQualityIndicators() {
    return {
      dataSource: {
        primary: { score: 1, description: 'Direct measurements or observations' },
        secondary: { score: 2, description: 'Literature values, databases' },
        tertiary: { score: 3, description: 'Estimates, extrapolations' }
      },
      methodological: {
        validated: { score: 1, description: 'Standardized, validated methodology' },
        established: { score: 2, description: 'Established but not standardized' },
        emerging: { score: 3, description: 'New or experimental methodology' }
      },
      reviewStatus: {
        peer_reviewed: { score: 1, description: 'Peer-reviewed publication' },
        internal_review: { score: 2, description: 'Internal quality review' },
        no_review: { score: 3, description: 'No formal review' }
      }
    };
  }

  /**
   * Initialize aggregation methods
   */
  initializeAggregationMethods() {
    this.aggregationMethods.set('geometric_mean', {
      name: 'Geometric Mean',
      description: 'Standard ecoinvent approach',
      calculate: this.calculateGeometricMean.bind(this)
    });

    this.aggregationMethods.set('weighted_average', {
      name: 'Weighted Average',
      description: 'Weighted by data quantity or importance',
      calculate: this.calculateWeightedAverage.bind(this)
    });

    this.aggregationMethods.set('squared_geometric_mean', {
      name: 'Squared Geometric Mean',
      description: 'Conservative approach emphasizing worst scores',
      calculate: this.calculateSquaredGeometricMean.bind(this)
    });
  }

  /**
   * Assess data quality using pedigree matrix
   * @param {Object} dataEntry - Data entry with quality scores
   * @returns {Object} Quality assessment results
   */
  assessDataQuality(dataEntry) {
    const {
      reliability = 3,
      completeness = 3,
      temporalCorrelation = 3,
      geographicalCorrelation = 3,
      technologyCorrelation = 3,
      sampleSize = null,
      dataSource = 'secondary',
      methodological = 'established',
      reviewStatus = 'internal_review'
    } = dataEntry.qualityScores || {};

    // Validate scores
    this.validatePedigreeScores({
      reliability,
      completeness,
      temporalCorrelation,
      geographicalCorrelation,
      technologyCorrelation
    });

    // Calculate uncertainty factors
    const uncertaintyFactors = {
      reliability: this.pedigreeMatrix.reliability.scores[reliability].uncertaintyFactor,
      completeness: this.pedigreeMatrix.completeness.scores[completeness].uncertaintyFactor,
      temporalCorrelation: this.pedigreeMatrix.temporalCorrelation.scores[temporalCorrelation].uncertaintyFactor,
      geographicalCorrelation: this.pedigreeMatrix.geographicalCorrelation.scores[geographicalCorrelation].uncertaintyFactor,
      technologyCorrelation: this.pedigreeMatrix.technologyCorrelation.scores[technologyCorrelation].uncertaintyFactor
    };

    // Calculate overall data quality score
    const overallScore = this.calculateOverallScore({
      reliability,
      completeness,
      temporalCorrelation,
      geographicalCorrelation,
      technologyCorrelation
    });

    // Calculate uncertainty (geometric standard deviation)
    const geometricSD = this.calculateGeometricStandardDeviation(uncertaintyFactors, sampleSize);

    // Determine quality class
    const qualityClass = this.determineQualityClass(overallScore);

    return {
      pedigreeScores: {
        reliability,
        completeness,
        temporalCorrelation,
        geographicalCorrelation,
        technologyCorrelation
      },
      uncertaintyFactors,
      overallScore,
      qualityClass,
      geometricStandardDeviation: geometricSD,
      additionalIndicators: {
        dataSource: this.qualityIndicators.dataSource[dataSource],
        methodological: this.qualityIndicators.methodological[methodological],
        reviewStatus: this.qualityIndicators.reviewStatus[reviewStatus]
      },
      assessment: {
        timestamp: new Date().toISOString(),
        method: 'Pedigree Matrix (Weidema & Wesnaes 1996)',
        standard: 'ISO 14044:2006'
      }
    };
  }

  /**
   * Calculate overall data quality score
   */
  calculateOverallScore(scores, method = 'geometric_mean') {
    const aggregationMethod = this.aggregationMethods.get(method);
    if (!aggregationMethod) {
      throw new Error(`Unknown aggregation method: ${method}`);
    }

    return aggregationMethod.calculate(Object.values(scores));
  }

  /**
   * Calculate geometric mean
   */
  calculateGeometricMean(values) {
    const product = values.reduce((acc, val) => acc * val, 1);
    return Math.pow(product, 1 / values.length);
  }

  /**
   * Calculate weighted average
   */
  calculateWeightedAverage(values, weights = null) {
    if (!weights) {
      weights = Array(values.length).fill(1 / values.length);
    }

    const weightedSum = values.reduce((sum, val, idx) => sum + (val * weights[idx]), 0);
    return weightedSum;
  }

  /**
   * Calculate squared geometric mean (conservative approach)
   */
  calculateSquaredGeometricMean(values) {
    const squaredValues = values.map(val => val * val);
    const product = squaredValues.reduce((acc, val) => acc * val, 1);
    return Math.sqrt(Math.pow(product, 1 / values.length));
  }

  /**
   * Calculate geometric standard deviation for uncertainty
   */
  calculateGeometricStandardDeviation(uncertaintyFactors, sampleSize = null) {
    // Base uncertainty from pedigree matrix
    const pedigreeUncertainty = Object.values(uncertaintyFactors).reduce((product, factor) => {
      return product * Math.pow(factor, 2);
    }, 1);

    const baseSD = Math.sqrt(pedigreeUncertainty);

    // Apply sample size correction if available
    if (sampleSize && sampleSize > 1) {
      // Student's t-distribution correction for small samples
      const tFactor = this.getStudentTFactor(sampleSize);
      return baseSD * tFactor;
    }

    return baseSD;
  }

  /**
   * Get Student's t-factor for sample size correction
   */
  getStudentTFactor(sampleSize, confidenceLevel = 0.95) {
    // Simplified t-factors for 95% confidence
    const tFactors = {
      1: 12.71, 2: 4.30, 3: 3.18, 4: 2.78, 5: 2.57,
      6: 2.45, 7: 2.36, 8: 2.31, 9: 2.26, 10: 2.23,
      15: 2.13, 20: 2.09, 25: 2.06, 30: 2.04
    };

    if (sampleSize <= 30) {
      return tFactors[sampleSize] || tFactors[30];
    }

    return 1.96; // Normal distribution for large samples
  }

  /**
   * Determine quality class based on overall score
   */
  determineQualityClass(overallScore) {
    if (overallScore <= 1.5) {
      return {
        class: 'Excellent',
        level: 1,
        description: 'Very high data quality, suitable for decision making'
      };
    } else if (overallScore <= 2.5) {
      return {
        class: 'Good',
        level: 2,
        description: 'Good data quality, acceptable for most applications'
      };
    } else if (overallScore <= 3.5) {
      return {
        class: 'Fair',
        level: 3,
        description: 'Fair data quality, caution advised for critical decisions'
      };
    } else if (overallScore <= 4.5) {
      return {
        class: 'Poor',
        level: 4,
        description: 'Poor data quality, significant uncertainty'
      };
    } else {
      return {
        class: 'Very Poor',
        level: 5,
        description: 'Very poor data quality, not recommended for decision making'
      };
    }
  }

  /**
   * Validate pedigree scores
   */
  validatePedigreeScores(scores) {
    Object.entries(scores).forEach(([indicator, score]) => {
      if (!Number.isInteger(score) || score < 1 || score > 5) {
        throw new Error(`Invalid pedigree score for ${indicator}: ${score}. Must be integer between 1 and 5.`);
      }
    });
  }

  /**
   * Aggregate data quality across multiple data entries
   */
  aggregateDataQuality(dataEntries, aggregationMethod = 'weighted_average') {
    if (!dataEntries || dataEntries.length === 0) {
      throw new Error('No data entries provided for aggregation');
    }

    // Assess quality for each entry
    const qualityAssessments = dataEntries.map(entry => ({
      ...entry,
      quality: this.assessDataQuality(entry)
    }));

    // Calculate weights based on data importance or quantity
    const weights = qualityAssessments.map(entry => {
      return entry.weight || entry.dataQuantity || 1;
    });

    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
    const normalizedWeights = weights.map(weight => weight / totalWeight);

    // Aggregate pedigree scores
    const aggregatedScores = {};
    Object.keys(this.pedigreeMatrix).forEach(indicator => {
      const scores = qualityAssessments.map(entry => entry.quality.pedigreeScores[indicator]);
      aggregatedScores[indicator] = this.calculateWeightedAverage(scores, normalizedWeights);
    });

    // Aggregate uncertainty
    const uncertainties = qualityAssessments.map(entry => entry.quality.geometricStandardDeviation);
    const aggregatedUncertainty = Math.sqrt(
      uncertainties.reduce((sum, unc, idx) => {
        return sum + Math.pow(unc * normalizedWeights[idx], 2);
      }, 0)
    );

    return {
      aggregatedScores,
      aggregatedUncertainty,
      qualityClass: this.determineQualityClass(this.calculateOverallScore(aggregatedScores)),
      dataEntries: qualityAssessments.length,
      aggregationMethod,
      weights: normalizedWeights
    };
  }

  /**
   * Generate data quality report
   */
  generateQualityReport(qualityAssessment) {
    const report = {
      summary: {
        overallScore: qualityAssessment.overallScore.toFixed(2),
        qualityClass: qualityAssessment.qualityClass.class,
        uncertainty: qualityAssessment.geometricStandardDeviation.toFixed(3)
      },
      pedigreeMatrix: {},
      recommendations: []
    };

    // Detail each pedigree indicator
    Object.entries(qualityAssessment.pedigreeScores).forEach(([indicator, score]) => {
      const matrixEntry = this.pedigreeMatrix[indicator];
      report.pedigreeMatrix[indicator] = {
        score,
        description: matrixEntry.scores[score].description,
        uncertaintyFactor: matrixEntry.scores[score].uncertaintyFactor
      };

      // Generate recommendations for improvement
      if (score >= 4) {
        report.recommendations.push({
          indicator,
          currentScore: score,
          recommendation: this.getImprovementRecommendation(indicator, score)
        });
      }
    });

    return report;
  }

  /**
   * Get improvement recommendations
   */
  getImprovementRecommendation(indicator, currentScore) {
    const recommendations = {
      reliability: {
        4: 'Seek verified data from measurements or peer-reviewed sources',
        5: 'Obtain qualified estimates from industry experts or similar processes'
      },
      completeness: {
        4: 'Expand data collection to cover more sites or longer time periods',
        5: 'Assess representativeness and collect additional data if needed'
      },
      temporalCorrelation: {
        4: 'Update with more recent data if available',
        5: 'Verify data age and seek more recent alternatives'
      },
      geographicalCorrelation: {
        4: 'Find data from regions with more similar conditions',
        5: 'Identify geographical applicability and seek local data'
      },
      technologyCorrelation: {
        4: 'Seek data from more similar technologies or processes',
        5: 'Verify technology similarity and find closer matches'
      }
    };

    return recommendations[indicator]?.[currentScore] || 'Improve data quality through better sources';
  }

  /**
   * Get pedigree matrix structure for UI
   */
  getPedigreeMatrix() {
    return Object.entries(this.pedigreeMatrix).map(([key, indicator]) => ({
      id: key,
      name: indicator.name,
      description: indicator.description,
      scores: Object.entries(indicator.scores).map(([score, details]) => ({
        value: parseInt(score),
        description: details.description,
        uncertaintyFactor: details.uncertaintyFactor,
        examples: details.examples
      }))
    }));
  }
}

module.exports = DataQualityAssessment;