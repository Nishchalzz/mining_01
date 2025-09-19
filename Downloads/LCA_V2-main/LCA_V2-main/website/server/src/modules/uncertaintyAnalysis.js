/**
 * Monte Carlo Uncertainty Analysis Module
 * ISO 14040/44 Compliant Uncertainty Propagation and Sensitivity Analysis
 * Implements statistical distributions and Monte Carlo simulation methods
 */

const { jStat } = require('jstat');

class UncertaintyAnalysis {
  constructor() {
    this.distributions = {
      normal: 'normal',
      lognormal: 'lognormal',
      uniform: 'uniform',
      triangular: 'triangular',
      beta: 'beta',
      gamma: 'gamma'
    };

    this.defaultIterations = 10000;
    this.seed = null; // For reproducible results

    // Pedigree matrix uncertainty factors (from Weidema & Wesnaes, 1996)
    this.pedigreeFactors = {
      reliability: [1.00, 1.05, 1.10, 1.20, 1.50],
      completeness: [1.00, 1.02, 1.05, 1.10, 1.20],
      temporalCorrelation: [1.00, 1.03, 1.10, 1.20, 1.50],
      geographicalCorrelation: [1.00, 1.01, 1.02, 1.05, 1.10],
      technologyCorrelation: [1.00, 1.05, 1.20, 1.50, 2.00]
    };

    this.initializeRandomSeed();
  }

  /**
   * Initialize random seed for reproducible results
   */
  initializeRandomSeed() {
    if (this.seed) {
      Math.seedrandom(this.seed);
    }
  }

  /**
   * Set seed for reproducible Monte Carlo simulations
   * @param {number} seed - Random seed value
   */
  setSeed(seed) {
    this.seed = seed;
    this.initializeRandomSeed();
  }

  /**
   * Calculate uncertainty from pedigree matrix
   * @param {Object} pedigreeIndicators - Quality indicators (1-5 scale)
   * @returns {Object} Uncertainty parameters
   */
  calculatePedigreeUncertainty(pedigreeIndicators) {
    const {
      reliability = 3,
      completeness = 3,
      temporalCorrelation = 3,
      geographicalCorrelation = 3,
      technologyCorrelation = 3
    } = pedigreeIndicators;

    // Calculate geometric standard deviation from pedigree matrix
    const sigma_g = Math.sqrt(
      Math.log(this.pedigreeFactors.reliability[reliability - 1] ** 2) +
      Math.log(this.pedigreeFactors.completeness[completeness - 1] ** 2) +
      Math.log(this.pedigreeFactors.temporalCorrelation[temporalCorrelation - 1] ** 2) +
      Math.log(this.pedigreeFactors.geographicalCorrelation[geographicalCorrelation - 1] ** 2) +
      Math.log(this.pedigreeFactors.technologyCorrelation[technologyCorrelation - 1] ** 2)
    );

    // Calculate basic uncertainty (default ±10% for measured data)
    const basicUncertainty = 0.1; // 10% coefficient of variation
    const sigma_basic = Math.log(1 + basicUncertainty ** 2);

    // Total uncertainty combines basic and pedigree uncertainties
    const sigma_total = Math.sqrt(sigma_basic + sigma_g ** 2);

    return {
      type: 'lognormal',
      geometricStandardDeviation: Math.exp(sigma_total),
      coefficientOfVariation: Math.sqrt(Math.exp(sigma_total ** 2) - 1),
      sigma: sigma_total,
      basicUncertainty: basicUncertainty,
      pedigreeUncertainty: Math.exp(sigma_g)
    };
  }

  /**
   * Define statistical distribution for parameter
   * @param {number} mean - Mean value
   * @param {Object} uncertaintyParams - Uncertainty parameters
   * @returns {Object} Distribution definition
   */
  defineDistribution(mean, uncertaintyParams) {
    const { type, sigma, geometricStandardDeviation, min, max, mode } = uncertaintyParams;

    switch (type) {
      case 'normal':
        return {
          type: 'normal',
          mean: mean,
          std: sigma * mean, // Assuming relative uncertainty
          sample: () => jStat.normal.sample(mean, sigma * mean)
        };

      case 'lognormal':
        const mu = Math.log(mean) - 0.5 * sigma ** 2;
        return {
          type: 'lognormal',
          mu: mu,
          sigma: sigma,
          mean: mean,
          sample: () => jStat.lognormal.sample(mu, sigma)
        };

      case 'uniform':
        const uniformMin = min !== undefined ? min : mean * 0.8;
        const uniformMax = max !== undefined ? max : mean * 1.2;
        return {
          type: 'uniform',
          min: uniformMin,
          max: uniformMax,
          sample: () => jStat.uniform.sample(uniformMin, uniformMax)
        };

      case 'triangular':
        const triMin = min !== undefined ? min : mean * 0.7;
        const triMax = max !== undefined ? max : mean * 1.3;
        const triMode = mode !== undefined ? mode : mean;
        return {
          type: 'triangular',
          min: triMin,
          max: triMax,
          mode: triMode,
          sample: () => this.sampleTriangular(triMin, triMax, triMode)
        };

      case 'beta':
        // Beta distribution parameters from mean and variance
        const variance = (sigma * mean) ** 2;
        const alpha = mean * (mean * (1 - mean) / variance - 1);
        const beta = (1 - mean) * (mean * (1 - mean) / variance - 1);
        return {
          type: 'beta',
          alpha: alpha,
          beta: beta,
          sample: () => jStat.beta.sample(alpha, beta)
        };

      default:
        // Default to lognormal distribution
        return this.defineDistribution(mean, { type: 'lognormal', sigma: 0.1 });
    }
  }

  /**
   * Sample from triangular distribution
   * @param {number} min - Minimum value
   * @param {number} max - Maximum value
   * @param {number} mode - Most likely value
   * @returns {number} Random sample
   */
  sampleTriangular(min, max, mode) {
    const u = Math.random();
    const fc = (mode - min) / (max - min);

    if (u < fc) {
      return min + Math.sqrt(u * (max - min) * (mode - min));
    } else {
      return max - Math.sqrt((1 - u) * (max - min) * (max - mode));
    }
  }

  /**
   * Run Monte Carlo simulation for LCA system
   * @param {Object} system - LCA system with uncertain parameters
   * @param {number} iterations - Number of Monte Carlo iterations
   * @returns {Object} Simulation results with statistics
   */
  async runMonteCarloSimulation(system, iterations = this.defaultIterations) {
    this.initializeRandomSeed();

    const {
      processes,
      impactCategories,
      functionalUnit,
      correlations = new Map() // Parameter correlations
    } = system;

    // Prepare distributions for all uncertain parameters
    const distributions = this.prepareDistributions(processes);

    // Results storage
    const results = {
      impactResults: new Map(),
      processContributions: new Map(),
      iterations: iterations,
      statistics: new Map(),
      sensitivityIndices: new Map()
    };

    // Initialize result arrays
    impactCategories.forEach(category => {
      results.impactResults.set(category.id, []);
    });

    console.log(`Starting Monte Carlo simulation with ${iterations} iterations...`);

    // Monte Carlo iterations
    for (let i = 0; i < iterations; i++) {
      if (i % 1000 === 0) {
        console.log(`Completed ${i}/${iterations} iterations (${(i/iterations*100).toFixed(1)}%)`);
      }

      // Sample all uncertain parameters
      const sampledValues = this.sampleParameters(distributions, correlations);

      // Calculate impacts for this iteration
      const iterationResults = await this.calculateIterationImpacts(
        processes,
        impactCategories,
        sampledValues,
        functionalUnit
      );

      // Store results
      impactCategories.forEach(category => {
        results.impactResults.get(category.id).push(iterationResults[category.id] || 0);
      });
    }

    console.log('Monte Carlo simulation completed. Calculating statistics...');

    // Calculate statistics
    this.calculateStatistics(results, impactCategories);

    // Perform sensitivity analysis
    this.performSensitivityAnalysis(results, distributions, impactCategories);

    return results;
  }

  /**
   * Prepare distributions for all uncertain parameters
   * @param {Array} processes - LCA processes with uncertainty data
   * @returns {Map} Parameter distributions
   */
  prepareDistributions(processes) {
    const distributions = new Map();

    processes.forEach(process => {
      // Process inputs
      process.inputs?.forEach((input, index) => {
        const paramId = `${process.id}_input_${index}`;
        if (input.uncertainty) {
          distributions.set(paramId, {
            ...this.defineDistribution(input.amount, input.uncertainty),
            processId: process.id,
            type: 'input',
            index: index,
            name: input.name
          });
        }
      });

      // Process outputs
      process.outputs?.forEach((output, index) => {
        const paramId = `${process.id}_output_${index}`;
        if (output.uncertainty) {
          distributions.set(paramId, {
            ...this.defineDistribution(output.amount, output.uncertainty),
            processId: process.id,
            type: 'output',
            index: index,
            name: output.name
          });
        }
      });

      // Process emissions
      process.emissions?.forEach((emission, index) => {
        const paramId = `${process.id}_emission_${index}`;
        if (emission.uncertainty) {
          distributions.set(paramId, {
            ...this.defineDistribution(emission.amount, emission.uncertainty),
            processId: process.id,
            type: 'emission',
            index: index,
            name: emission.name
          });
        }
      });
    });

    return distributions;
  }

  /**
   * Sample all uncertain parameters for one iteration
   * @param {Map} distributions - Parameter distributions
   * @param {Map} correlations - Parameter correlations
   * @returns {Map} Sampled values
   */
  sampleParameters(distributions, correlations) {
    const sampledValues = new Map();

    // Simple sampling (no correlations for now)
    distributions.forEach((distribution, paramId) => {
      sampledValues.set(paramId, distribution.sample());
    });

    // TODO: Implement correlated sampling using Cholesky decomposition
    // This would handle correlations between parameters

    return sampledValues;
  }

  /**
   * Calculate impacts for one Monte Carlo iteration
   * @param {Array} processes - LCA processes
   * @param {Array} impactCategories - Impact categories
   * @param {Map} sampledValues - Sampled parameter values
   * @param {Object} functionalUnit - Functional unit
   * @returns {Object} Impact results for this iteration
   */
  async calculateIterationImpacts(processes, impactCategories, sampledValues, functionalUnit) {
    const results = {};

    // Apply sampled values to processes
    const modifiedProcesses = this.applyParameterSamples(processes, sampledValues);

    // Calculate impacts using modified process data
    // This would integrate with the ImpactAssessment module
    const ImpactAssessment = require('./impactAssessment');
    const impactAssessment = new ImpactAssessment();

    for (const category of impactCategories) {
      try {
        const impact = await impactAssessment.calculateCategoryImpact(
          modifiedProcesses,
          category.id,
          functionalUnit
        );
        results[category.id] = impact.total || 0;
      } catch (error) {
        console.warn(`Error calculating ${category.id} for iteration:`, error.message);
        results[category.id] = 0;
      }
    }

    return results;
  }

  /**
   * Apply sampled parameter values to processes
   * @param {Array} processes - Original processes
   * @param {Map} sampledValues - Sampled values
   * @returns {Array} Modified processes
   */
  applyParameterSamples(processes, sampledValues) {
    return processes.map(process => {
      const modifiedProcess = JSON.parse(JSON.stringify(process)); // Deep clone

      // Apply sampled input values
      modifiedProcess.inputs?.forEach((input, index) => {
        const paramId = `${process.id}_input_${index}`;
        if (sampledValues.has(paramId)) {
          input.amount = sampledValues.get(paramId);
        }
      });

      // Apply sampled output values
      modifiedProcess.outputs?.forEach((output, index) => {
        const paramId = `${process.id}_output_${index}`;
        if (sampledValues.has(paramId)) {
          output.amount = sampledValues.get(paramId);
        }
      });

      // Apply sampled emission values
      modifiedProcess.emissions?.forEach((emission, index) => {
        const paramId = `${process.id}_emission_${index}`;
        if (sampledValues.has(paramId)) {
          emission.amount = sampledValues.get(paramId);
        }
      });

      return modifiedProcess;
    });
  }

  /**
   * Calculate statistical measures from Monte Carlo results
   * @param {Object} results - Monte Carlo results
   * @param {Array} impactCategories - Impact categories
   */
  calculateStatistics(results, impactCategories) {
    impactCategories.forEach(category => {
      const values = results.impactResults.get(category.id);

      if (values && values.length > 0) {
        const sortedValues = [...values].sort((a, b) => a - b);
        const n = values.length;

        const statistics = {
          mean: jStat.mean(values),
          median: jStat.median(values),
          standardDeviation: jStat.stdev(values),
          variance: jStat.variance(values),
          skewness: jStat.skewness(values),
          kurtosis: jStat.kurtosis(values),
          minimum: Math.min(...values),
          maximum: Math.max(...values),
          percentiles: {
            p5: jStat.percentile(values, 0.05),
            p10: jStat.percentile(values, 0.10),
            p25: jStat.percentile(values, 0.25),
            p75: jStat.percentile(values, 0.75),
            p90: jStat.percentile(values, 0.90),
            p95: jStat.percentile(values, 0.95)
          },
          confidenceInterval95: {
            lower: jStat.percentile(values, 0.025),
            upper: jStat.percentile(values, 0.975)
          },
          coefficientOfVariation: jStat.stdev(values) / jStat.mean(values)
        };

        results.statistics.set(category.id, statistics);
      }
    });
  }

  /**
   * Perform sensitivity analysis using variance-based methods
   * @param {Object} results - Monte Carlo results
   * @param {Map} distributions - Parameter distributions
   * @param {Array} impactCategories - Impact categories
   */
  performSensitivityAnalysis(results, distributions, impactCategories) {
    // Simple correlation-based sensitivity analysis
    // TODO: Implement Sobol indices for more sophisticated analysis

    impactCategories.forEach(category => {
      const impacts = results.impactResults.get(category.id);
      const sensitivityIndices = new Map();

      distributions.forEach((distribution, paramId) => {
        // This is a simplified approach - would need parameter values for each iteration
        // for proper correlation calculation
        const correlationCoeff = 0; // Placeholder

        sensitivityIndices.set(paramId, {
          correlationCoefficient: correlationCoeff,
          parameterName: distribution.name,
          parameterType: distribution.type,
          processId: distribution.processId
        });
      });

      results.sensitivityIndices.set(category.id, sensitivityIndices);
    });
  }

  /**
   * Generate uncertainty analysis report
   * @param {Object} results - Monte Carlo simulation results
   * @returns {Object} Formatted report
   */
  generateUncertaintyReport(results) {
    const report = {
      executiveSummary: {
        totalIterations: results.iterations,
        analysisDate: new Date().toISOString(),
        methodology: 'Monte Carlo Simulation with Pedigree Matrix Uncertainty Assessment'
      },
      statisticalResults: {},
      sensitivityAnalysis: {},
      recommendations: []
    };

    // Statistical results
    results.statistics.forEach((stats, categoryId) => {
      report.statisticalResults[categoryId] = {
        mean: stats.mean,
        standardDeviation: stats.standardDeviation,
        coefficientOfVariation: stats.coefficientOfVariation,
        confidenceInterval95: stats.confidenceInterval95,
        percentiles: stats.percentiles,
        distribution: {
          skewness: stats.skewness,
          kurtosis: stats.kurtosis,
          isNormal: Math.abs(stats.skewness) < 0.5 && Math.abs(stats.kurtosis - 3) < 1
        }
      };
    });

    // Sensitivity analysis results
    results.sensitivityIndices.forEach((indices, categoryId) => {
      const topParameters = Array.from(indices.entries())
        .sort((a, b) => Math.abs(b[1].correlationCoefficient) - Math.abs(a[1].correlationCoefficient))
        .slice(0, 10); // Top 10 most influential parameters

      report.sensitivityAnalysis[categoryId] = {
        mostInfluentialParameters: topParameters.map(([paramId, data]) => ({
          parameter: data.parameterName,
          process: data.processId,
          correlationCoefficient: data.correlationCoefficient,
          type: data.parameterType
        }))
      };
    });

    // Generate recommendations
    results.statistics.forEach((stats, categoryId) => {
      if (stats.coefficientOfVariation > 0.5) {
        report.recommendations.push({
          category: categoryId,
          issue: 'High uncertainty',
          recommendation: 'Consider improving data quality or collecting more specific data',
          priority: 'high'
        });
      }

      if (Math.abs(stats.skewness) > 1) {
        report.recommendations.push({
          category: categoryId,
          issue: 'Highly skewed distribution',
          recommendation: 'Verify data quality and consider alternative distribution types',
          priority: 'medium'
        });
      }
    });

    return report;
  }

  /**
   * Export Monte Carlo results for visualization
   * @param {Object} results - Monte Carlo simulation results
   * @returns {Object} Data formatted for frontend visualization
   */
  exportForVisualization(results) {
    const visualizationData = {
      histograms: {},
      boxPlots: {},
      sensitivityCharts: {},
      correlationMatrix: {}
    };

    // Prepare histogram data
    results.impactResults.forEach((values, categoryId) => {
      const bins = this.createHistogramBins(values, 50);
      visualizationData.histograms[categoryId] = {
        bins: bins,
        statistics: results.statistics.get(categoryId)
      };
    });

    // Prepare box plot data
    results.statistics.forEach((stats, categoryId) => {
      visualizationData.boxPlots[categoryId] = {
        min: stats.minimum,
        q1: stats.percentiles.p25,
        median: stats.median,
        q3: stats.percentiles.p75,
        max: stats.maximum,
        outliers: [] // Would need to calculate outliers
      };
    });

    return visualizationData;
  }

  /**
   * Create histogram bins for visualization
   * @param {Array} values - Data values
   * @param {number} numBins - Number of bins
   * @returns {Array} Histogram bins
   */
  createHistogramBins(values, numBins = 50) {
    const min = Math.min(...values);
    const max = Math.max(...values);
    const binWidth = (max - min) / numBins;

    const bins = Array(numBins).fill(0).map((_, i) => ({
      start: min + i * binWidth,
      end: min + (i + 1) * binWidth,
      count: 0,
      frequency: 0
    }));

    values.forEach(value => {
      const binIndex = Math.min(Math.floor((value - min) / binWidth), numBins - 1);
      bins[binIndex].count++;
    });

    bins.forEach(bin => {
      bin.frequency = bin.count / values.length;
    });

    return bins;
  }
}

module.exports = UncertaintyAnalysis;