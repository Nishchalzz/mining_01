/**
 * Standard Impact Assessment Methods Module
 * ISO 14040/44 Compliant LCIA Implementation
 * Supports IPCC, ReCiPe, CML, TRACI, ILCD methodologies
 */

class ImpactAssessmentMethods {
  constructor() {
    this.methods = new Map();
    this.characterizationFactors = new Map();
    this.initializeStandardMethods();
  }

  /**
   * Initialize all standard LCIA methods with real characterization factors
   */
  async initializeStandardMethods() {
    // IPCC AR6 GWP 100-year (2021)
    this.methods.set('IPCC_AR6_GWP100', {
      name: 'IPCC AR6 GWP 100',
      version: '2021',
      description: 'IPCC Sixth Assessment Report Global Warming Potential (100-year)',
      indicator: 'Climate Change',
      unit: 'kg CO2-eq',
      timeHorizon: 100,
      reference: 'IPCC AR6 WG1 Chapter 7 (2021)',
      factors: new Map([
        ['Carbon dioxide, fossil', 1.0],
        ['Carbon dioxide, land transformation', 1.0],
        ['Carbon dioxide, biogenic', 0.0], // Assumed climate neutral
        ['Methane, fossil', 30.0],
        ['Methane, biogenic', 27.0],
        ['Nitrous oxide', 273.0],
        ['Sulfur hexafluoride', 25200.0],
        ['Nitrogen trifluoride', 17400.0],
        ['Perfluoromethane', 7380.0],
        ['Perfluoroethane', 12400.0],
        ['Perfluoropropane', 10300.0],
        ['Perfluorobutane', 10000.0],
        ['Perfluorocyclobutane', 10200.0],
        ['Perfluoropentane', 13300.0],
        ['Perfluorohexane', 12400.0],
        ['Hydrofluorocarbon-23', 14700.0],
        ['Hydrofluorocarbon-32', 771.0],
        ['Hydrofluorocarbon-125', 3740.0],
        ['Hydrofluorocarbon-134a', 1530.0],
        ['Hydrofluorocarbon-143a', 5810.0],
        ['Hydrofluorocarbon-152a', 164.0],
        ['Hydrofluorocarbon-227ea', 3350.0],
        ['Hydrofluorocarbon-236fa', 8690.0],
        ['Hydrofluorocarbon-245fa', 962.0],
        ['Hydrofluorocarbon-365mfc', 804.0]
      ])
    });

    // ReCiPe 2016 v1.1 Midpoint (H)
    this.methods.set('ReCiPe2016_Midpoint_H', {
      name: 'ReCiPe 2016 Midpoint (H)',
      version: '1.1',
      description: 'ReCiPe 2016 midpoint impact categories, hierarchist perspective',
      categories: [
        {
          name: 'Climate Change',
          indicator: 'Global Warming Potential',
          unit: 'kg CO2-eq',
          factors: this.methods.get('IPCC_AR6_GWP100').factors
        },
        {
          name: 'Ozone Depletion',
          indicator: 'Ozone Depletion Potential',
          unit: 'kg CFC-11-eq',
          factors: new Map([
            ['CFC-11', 1.0],
            ['CFC-12', 0.82],
            ['CFC-113', 0.85],
            ['CFC-114', 0.58],
            ['CFC-115', 0.26],
            ['Halon-1211', 4.0],
            ['Halon-1301', 16.0],
            ['Halon-2402', 7.0],
            ['Carbon tetrachloride', 0.82],
            ['Methyl chloroform', 0.11],
            ['HCFC-22', 0.04],
            ['HCFC-123', 0.01],
            ['HCFC-124', 0.02],
            ['HCFC-141b', 0.08],
            ['HCFC-142b', 0.04],
            ['HCFC-225ca', 0.02],
            ['HCFC-225cb', 0.03]
          ])
        },
        {
          name: 'Terrestrial Acidification',
          indicator: 'Accumulated Exceedance',
          unit: 'kg SO2-eq',
          factors: new Map([
            ['Sulfur dioxide', 1.0],
            ['Ammonia', 1.88],
            ['Nitrogen oxides', 0.70],
            ['Nitrogen dioxide', 0.70],
            ['Nitric acid', 0.51]
          ])
        },
        {
          name: 'Freshwater Eutrophication',
          indicator: 'Phosphorus equivalents',
          unit: 'kg P-eq',
          factors: new Map([
            ['Phosphate', 0.33],
            ['Phosphorus', 1.0],
            ['Phosphoric acid', 0.32]
          ])
        },
        {
          name: 'Marine Eutrophication',
          indicator: 'Nitrogen equivalents',
          unit: 'kg N-eq',
          factors: new Map([
            ['Nitrogen', 1.0],
            ['Ammonia', 0.82],
            ['Ammonium', 0.78],
            ['Nitrate', 0.23],
            ['Nitrite', 0.30],
            ['Nitrogen oxides', 0.47],
            ['Nitric acid', 0.22]
          ])
        },
        {
          name: 'Fossil Resource Scarcity',
          indicator: 'Marginal Increase in Extraction Cost',
          unit: 'kg oil-eq',
          factors: new Map([
            ['Coal, hard', 0.67],
            ['Coal, brown', 0.67],
            ['Oil, crude', 1.0],
            ['Gas, natural', 0.89],
            ['Peat', 0.67],
            ['Uranium', 9.1]
          ])
        }
      ]
    });

    // CML-IA 2001
    this.methods.set('CML_2001', {
      name: 'CML-IA 2001',
      version: '2001',
      description: 'Centre of Environmental Science (CML) impact assessment method',
      categories: [
        {
          name: 'Abiotic Depletion (ADP elements)',
          unit: 'kg Sb-eq',
          factors: new Map([
            ['Antimony', 1.0],
            ['Silver', 1.24],
            ['Tin', 0.0085],
            ['Zinc', 0.0014],
            ['Lead', 0.0016],
            ['Copper', 0.0054],
            ['Nickel', 0.0048],
            ['Chromium', 0.00014],
            ['Iron', 0.0000014],
            ['Aluminum', 0.0000011],
            ['Gold', 49.7],
            ['Platinum', 49.7],
            ['Palladium', 32.4]
          ])
        },
        {
          name: 'Abiotic Depletion (ADP fossil)',
          unit: 'MJ',
          factors: new Map([
            ['Coal, hard', 20.1],
            ['Coal, brown', 10.2],
            ['Oil, crude', 42.3],
            ['Gas, natural', 38.3],
            ['Uranium', 560000.0]
          ])
        }
      ]
    });

    // TRACI 2.1 (US EPA)
    this.methods.set('TRACI_2.1', {
      name: 'TRACI 2.1',
      version: '2.1',
      description: 'Tool for the Reduction and Assessment of Chemical Impacts (US EPA)',
      region: 'North America',
      categories: [
        {
          name: 'Acidification',
          unit: 'kg SO2-eq',
          factors: new Map([
            ['Sulfur dioxide', 1.0],
            ['Sulfur trioxide', 0.80],
            ['Ammonia', 1.88],
            ['Nitrogen dioxide', 0.70],
            ['Nitrogen oxides', 0.70],
            ['Hydrogen sulfide', 1.88]
          ])
        },
        {
          name: 'Eutrophication',
          unit: 'kg N-eq',
          factors: new Map([
            ['Nitrogen', 1.0],
            ['Ammonia', 0.82],
            ['Nitrogen dioxide', 0.30],
            ['Nitrogen oxides', 0.30],
            ['Nitrate', 0.23],
            ['Phosphate', 3.06],
            ['Phosphorus', 3.06]
          ])
        },
        {
          name: 'Smog Formation (Photochemical Oxidation)',
          unit: 'kg NOx-eq',
          factors: new Map([
            ['Nitrogen oxides', 1.0],
            ['Methane, fossil', 0.028],
            ['Methane, biogenic', 0.028],
            ['Ethane', 0.51],
            ['Propane', 0.42],
            ['Butane', 1.15],
            ['Pentane', 1.31],
            ['Hexane', 1.24],
            ['Benzene', 0.72],
            ['Toluene', 4.0],
            ['Xylene', 7.8]
          ])
        }
      ]
    });

    // ILCD 2011 Midpoint+
    this.methods.set('ILCD_2011', {
      name: 'ILCD 2011 Midpoint+',
      version: '2011',
      description: 'International Life Cycle Data System recommended methods',
      categories: [
        {
          name: 'Climate Change',
          unit: 'kg CO2-eq',
          factors: this.methods.get('IPCC_AR6_GWP100').factors
        },
        {
          name: 'Particulate Matter',
          unit: 'PM2.5-eq',
          factors: new Map([
            ['Particulates, < 2.5 um', 1.0],
            ['Particulates, > 2.5 um, and < 10um', 0.1],
            ['Particulates, > 10 um', 0.0],
            ['Sulfur dioxide', 0.54],
            ['Nitrogen oxides', 0.09],
            ['Ammonia', 0.33]
          ])
        },
        {
          name: 'Ionizing Radiation HH',
          unit: 'kBq U235-eq',
          factors: new Map([
            ['Radon-222', 9.4e-6],
            ['Carbon-14', 1.4e-12],
            ['Iodine-129', 7.9e-8],
            ['Cesium-137', 2.8e-11],
            ['Strontium-90', 6.1e-12]
          ])
        }
      ]
    });

    console.log(`Initialized ${this.methods.size} standard LCIA methods`);
  }

  /**
   * Calculate impact assessment results
   * @param {Map} emissions - Emission inventory (substance -> amount)
   * @param {String} method - LCIA method identifier
   * @param {String} category - Impact category (optional, all if not specified)
   * @returns {Object} Impact assessment results
   */
  calculateImpacts(emissions, method, category = null) {
    const lciaMethod = this.methods.get(method);
    if (!lciaMethod) {
      throw new Error(`LCIA method ${method} not found`);
    }

    const results = {
      method: lciaMethod.name,
      version: lciaMethod.version,
      categories: []
    };

    const categoriesToCalculate = category ?
      lciaMethod.categories.filter(cat => cat.name === category) :
      lciaMethod.categories || [lciaMethod];

    categoriesToCalculate.forEach(impactCategory => {
      let totalImpact = 0;
      const contributions = [];

      emissions.forEach((amount, substance) => {
        const characterizationFactor = impactCategory.factors.get(substance);
        if (characterizationFactor !== undefined) {
          const impact = amount * characterizationFactor;
          totalImpact += impact;

          if (impact > 0) {
            contributions.push({
              substance,
              emission: amount,
              characterizationFactor,
              impact,
              contribution: 0 // Will be calculated after total
            });
          }
        }
      });

      // Calculate contribution percentages
      contributions.forEach(contrib => {
        contrib.contribution = totalImpact > 0 ? (contrib.impact / totalImpact) * 100 : 0;
      });

      // Sort by contribution (highest first)
      contributions.sort((a, b) => b.contribution - a.contribution);

      results.categories.push({
        name: impactCategory.name,
        indicator: impactCategory.indicator,
        unit: impactCategory.unit,
        totalImpact,
        contributions,
        coverage: this.calculateCoverage(emissions, impactCategory.factors)
      });
    });

    return results;
  }

  /**
   * Calculate coverage of emission inventory by characterization factors
   */
  calculateCoverage(emissions, characterizationFactors) {
    let coveredSubstances = 0;
    let totalSubstances = emissions.size;

    emissions.forEach((amount, substance) => {
      if (characterizationFactors.has(substance)) {
        coveredSubstances++;
      }
    });

    return {
      covered: coveredSubstances,
      total: totalSubstances,
      percentage: totalSubstances > 0 ? (coveredSubstances / totalSubstances) * 100 : 0
    };
  }

  /**
   * Normalize impact results using reference values
   */
  normalizeImpacts(impactResults, normalizationSet = 'EU27_2010') {
    const normalizationFactors = this.getNormalizationFactors(normalizationSet);

    const normalizedResults = {
      ...impactResults,
      normalizationSet,
      normalizedCategories: []
    };

    impactResults.categories.forEach(category => {
      const normFactor = normalizationFactors.get(category.name);
      if (normFactor) {
        normalizedResults.normalizedCategories.push({
          ...category,
          normalizedImpact: category.totalImpact / normFactor,
          normalizationFactor: normFactor
        });
      }
    });

    return normalizedResults;
  }

  /**
   * Get normalization factors for different reference sets
   */
  getNormalizationFactors(normalizationSet) {
    const factors = new Map();

    if (normalizationSet === 'EU27_2010') {
      // EU27 2010 normalization factors
      factors.set('Climate Change', 8.16e12); // kg CO2-eq/person/year
      factors.set('Ozone Depletion', 3.23e-2); // kg CFC-11-eq/person/year
      factors.set('Terrestrial Acidification', 5.98e1); // kg SO2-eq/person/year
      factors.set('Freshwater Eutrophication', 1.60e0); // kg P-eq/person/year
      factors.set('Marine Eutrophication', 2.31e1); // kg N-eq/person/year
      factors.set('Fossil Resource Scarcity', 6.85e3); // kg oil-eq/person/year
    } else if (normalizationSet === 'World_2010') {
      // World 2010 normalization factors
      factors.set('Climate Change', 7.45e12);
      factors.set('Ozone Depletion', 2.95e-2);
      factors.set('Terrestrial Acidification', 4.32e1);
      factors.set('Freshwater Eutrophication', 1.46e0);
      factors.set('Marine Eutrophication', 2.11e1);
      factors.set('Fossil Resource Scarcity', 6.24e3);
    }

    return factors;
  }

  /**
   * Apply weighting factors to normalized results
   */
  applyWeighting(normalizedResults, weightingSet = 'equal') {
    const weightingFactors = this.getWeightingFactors(weightingSet, normalizedResults.normalizedCategories.length);

    const weightedResults = {
      ...normalizedResults,
      weightingSet,
      singleScore: 0,
      weightedCategories: []
    };

    normalizedResults.normalizedCategories.forEach((category, index) => {
      const weight = weightingFactors[index] || 0;
      const weightedScore = category.normalizedImpact * weight;

      weightedResults.weightedCategories.push({
        ...category,
        weight,
        weightedScore
      });

      weightedResults.singleScore += weightedScore;
    });

    return weightedResults;
  }

  /**
   * Get weighting factors for different approaches
   */
  getWeightingFactors(weightingSet, categoryCount) {
    if (weightingSet === 'equal') {
      return Array(categoryCount).fill(1.0 / categoryCount);
    } else if (weightingSet === 'panel') {
      // Example expert panel weights (would be method-specific)
      return [0.25, 0.15, 0.10, 0.15, 0.10, 0.25]; // Climate, Ozone, Acid, Eutro, Marine, Resource
    } else if (weightingSet === 'distance_to_target') {
      // Distance-to-target weights (method-specific)
      return [0.30, 0.20, 0.10, 0.10, 0.10, 0.20];
    }

    return Array(categoryCount).fill(1.0);
  }

  /**
   * Get available LCIA methods
   */
  getAvailableMethods() {
    return Array.from(this.methods.entries()).map(([key, method]) => ({
      id: key,
      name: method.name,
      version: method.version,
      description: method.description,
      categories: method.categories?.map(cat => cat.name) || [method.indicator]
    }));
  }

  /**
   * Get characterization factors for a specific method and category
   */
  getCharacterizationFactors(method, category = null) {
    const lciaMethod = this.methods.get(method);
    if (!lciaMethod) {
      throw new Error(`Method ${method} not found`);
    }

    if (category) {
      const impactCategory = lciaMethod.categories?.find(cat => cat.name === category);
      return impactCategory ? Array.from(impactCategory.factors.entries()) : [];
    }

    return lciaMethod.factors ? Array.from(lciaMethod.factors.entries()) : [];
  }
}

module.exports = ImpactAssessmentMethods;