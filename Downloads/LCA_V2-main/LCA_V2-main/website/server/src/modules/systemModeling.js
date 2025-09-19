/**
 * System Modeling Framework
 * ISO 14040/44 Compliant System Modeling and Allocation
 * Handles multifunctionality, allocation methods, and system expansion
 */

class SystemModelingFramework {
  constructor() {
    this.allocationMethods = new Map();
    this.systemBoundaries = new Map();
    this.multifunctionalProcesses = new Map();
    this.initializeAllocationMethods();
  }

  /**
   * Initialize ISO 14044 compliant allocation methods
   */
  initializeAllocationMethods() {
    // Economic allocation according to ISO 14044
    this.allocationMethods.set('economic', {
      name: 'Economic Allocation',
      description: 'Allocation based on economic value of co-products',
      standard: 'ISO 14044:2006',
      applicability: 'When co-products have market value',
      calculation: this.calculateEconomicAllocation.bind(this)
    });

    // Mass allocation according to ISO 14044
    this.allocationMethods.set('mass', {
      name: 'Mass Allocation',
      description: 'Allocation based on mass of co-products',
      standard: 'ISO 14044:2006',
      applicability: 'When products have similar properties',
      calculation: this.calculateMassAllocation.bind(this)
    });

    // Energy allocation
    this.allocationMethods.set('energy', {
      name: 'Energy Allocation',
      description: 'Allocation based on energy content of co-products',
      standard: 'ISO 14044:2006',
      applicability: 'For energy-related products',
      calculation: this.calculateEnergyAllocation.bind(this)
    });

    // Exergy allocation
    this.allocationMethods.set('exergy', {
      name: 'Exergy Allocation',
      description: 'Allocation based on exergy content',
      standard: 'Extended ISO approach',
      applicability: 'Thermodynamically consistent allocation',
      calculation: this.calculateExergyAllocation.bind(this)
    });

    // System expansion (avoided burden)
    this.allocationMethods.set('system_expansion', {
      name: 'System Expansion',
      description: 'Avoided allocation through system expansion',
      standard: 'ISO 14044:2006 preferred method',
      applicability: 'When substitute products can be identified',
      calculation: this.calculateSystemExpansion.bind(this)
    });

    console.log(`Initialized ${this.allocationMethods.size} allocation methods`);
  }

  /**
   * Model product system with proper allocation handling
   * @param {Object} systemDefinition - Complete system definition
   * @param {String} allocationMethod - Selected allocation method
   * @returns {Object} Modeled system with allocated flows
   */
  modelProductSystem(systemDefinition, allocationMethod = 'economic') {
    const {
      functionalUnit,
      processes,
      productFlows,
      systemBoundary,
      cutoffCriteria
    } = systemDefinition;

    // Validate system definition
    this.validateSystemDefinition(systemDefinition);

    // Apply cut-off criteria
    const significantProcesses = this.applyCutoffCriteria(processes, cutoffCriteria);

    // Identify multifunctional processes
    const multifunctionalProcs = this.identifyMultifunctionalProcesses(significantProcesses);

    // Apply allocation or system expansion
    const allocatedSystem = this.handleMultifunctionality(
      multifunctionalProcs,
      allocationMethod,
      functionalUnit
    );

    // Build technology matrix
    const technologyMatrix = this.buildTechnologyMatrix(allocatedSystem);

    // Build intervention matrix
    const interventionMatrix = this.buildInterventionMatrix(allocatedSystem);

    // Calculate scaling vector
    const scalingVector = this.calculateScalingVector(technologyMatrix, functionalUnit);

    // Calculate environmental inventory
    const inventory = this.calculateInventory(interventionMatrix, scalingVector);

    return {
      functionalUnit,
      allocationMethod,
      systemBoundary,
      processes: allocatedSystem,
      matrices: {
        technology: technologyMatrix,
        intervention: interventionMatrix,
        scaling: scalingVector
      },
      inventory,
      metadata: {
        modeledAt: new Date().toISOString(),
        processCount: allocatedSystem.length,
        flowCount: inventory.size,
        cutoffApplied: cutoffCriteria
      }
    };
  }

  /**
   * Economic allocation calculation (ISO 14044)
   */
  calculateEconomicAllocation(process, functionalUnit) {
    if (!process.outputs || process.outputs.length <= 1) {
      return process; // No allocation needed
    }

    const totalEconomicValue = process.outputs.reduce((sum, output) => {
      return sum + (output.amount * (output.price || output.economicValue || 0));
    }, 0);

    if (totalEconomicValue === 0) {
      throw new Error(`Economic allocation requires price data for process: ${process.name}`);
    }

    // Find reference product
    const referenceProduct = process.outputs.find(output =>
      output.name === functionalUnit.product || output.isReference
    );

    if (!referenceProduct) {
      throw new Error(`Reference product not found for process: ${process.name}`);
    }

    const referenceValue = referenceProduct.amount * (referenceProduct.price || referenceProduct.economicValue);
    const allocationFactor = referenceValue / totalEconomicValue;

    // Apply allocation to inputs and emissions
    const allocatedProcess = {
      ...process,
      allocationMethod: 'economic',
      allocationFactor,
      inputs: process.inputs?.map(input => ({
        ...input,
        amount: input.amount * allocationFactor
      })) || [],
      emissions: process.emissions?.map(emission => ({
        ...emission,
        amount: emission.amount * allocationFactor
      })) || [],
      outputs: [referenceProduct], // Keep only reference product
      allocationDetails: {
        totalEconomicValue,
        referenceValue,
        allocationFactor,
        coProducts: process.outputs.filter(output => output !== referenceProduct)
      }
    };

    return allocatedProcess;
  }

  /**
   * Mass allocation calculation (ISO 14044)
   */
  calculateMassAllocation(process, functionalUnit) {
    if (!process.outputs || process.outputs.length <= 1) {
      return process;
    }

    const totalMass = process.outputs.reduce((sum, output) => {
      return sum + (output.amount * (output.massPerUnit || 1));
    }, 0);

    const referenceProduct = process.outputs.find(output =>
      output.name === functionalUnit.product || output.isReference
    );

    if (!referenceProduct) {
      throw new Error(`Reference product not found for process: ${process.name}`);
    }

    const referenceMass = referenceProduct.amount * (referenceProduct.massPerUnit || 1);
    const allocationFactor = referenceMass / totalMass;

    return {
      ...process,
      allocationMethod: 'mass',
      allocationFactor,
      inputs: process.inputs?.map(input => ({
        ...input,
        amount: input.amount * allocationFactor
      })) || [],
      emissions: process.emissions?.map(emission => ({
        ...emission,
        amount: emission.amount * allocationFactor
      })) || [],
      outputs: [referenceProduct],
      allocationDetails: {
        totalMass,
        referenceMass,
        allocationFactor
      }
    };
  }

  /**
   * Energy allocation calculation
   */
  calculateEnergyAllocation(process, functionalUnit) {
    if (!process.outputs || process.outputs.length <= 1) {
      return process;
    }

    const totalEnergy = process.outputs.reduce((sum, output) => {
      return sum + (output.amount * (output.energyContent || output.lowerHeatingValue || 0));
    }, 0);

    if (totalEnergy === 0) {
      throw new Error(`Energy allocation requires energy content data for process: ${process.name}`);
    }

    const referenceProduct = process.outputs.find(output =>
      output.name === functionalUnit.product || output.isReference
    );

    const referenceEnergy = referenceProduct.amount * (referenceProduct.energyContent || referenceProduct.lowerHeatingValue);
    const allocationFactor = referenceEnergy / totalEnergy;

    return {
      ...process,
      allocationMethod: 'energy',
      allocationFactor,
      inputs: process.inputs?.map(input => ({
        ...input,
        amount: input.amount * allocationFactor
      })) || [],
      emissions: process.emissions?.map(emission => ({
        ...emission,
        amount: emission.amount * allocationFactor
      })) || [],
      outputs: [referenceProduct],
      allocationDetails: {
        totalEnergy,
        referenceEnergy,
        allocationFactor
      }
    };
  }

  /**
   * Exergy allocation calculation
   */
  calculateExergyAllocation(process, functionalUnit) {
    if (!process.outputs || process.outputs.length <= 1) {
      return process;
    }

    const totalExergy = process.outputs.reduce((sum, output) => {
      return sum + (output.amount * (output.exergyContent || this.calculateExergy(output)));
    }, 0);

    const referenceProduct = process.outputs.find(output =>
      output.name === functionalUnit.product || output.isReference
    );

    const referenceExergy = referenceProduct.amount * (referenceProduct.exergyContent || this.calculateExergy(referenceProduct));
    const allocationFactor = referenceExergy / totalExergy;

    return {
      ...process,
      allocationMethod: 'exergy',
      allocationFactor,
      inputs: process.inputs?.map(input => ({
        ...input,
        amount: input.amount * allocationFactor
      })) || [],
      emissions: process.emissions?.map(emission => ({
        ...emission,
        amount: emission.amount * allocationFactor
      })) || [],
      outputs: [referenceProduct],
      allocationDetails: {
        totalExergy,
        referenceExergy,
        allocationFactor
      }
    };
  }

  /**
   * System expansion calculation (ISO 14044 preferred method)
   */
  calculateSystemExpansion(process, functionalUnit) {
    if (!process.outputs || process.outputs.length <= 1) {
      return process;
    }

    const referenceProduct = process.outputs.find(output =>
      output.name === functionalUnit.product || output.isReference
    );

    const coProducts = process.outputs.filter(output => output !== referenceProduct);

    // Find substitute processes for co-products
    const substituteProcesses = coProducts.map(coProduct => {
      const substitute = this.findSubstituteProcess(coProduct);
      if (!substitute) {
        throw new Error(`No substitute process found for co-product: ${coProduct.name}`);
      }
      return {
        coProduct,
        substitute,
        avoidedAmount: coProduct.amount
      };
    });

    // Calculate avoided burdens
    const avoidedBurdens = {
      inputs: new Map(),
      emissions: new Map()
    };

    substituteProcesses.forEach(({ substitute, avoidedAmount }) => {
      // Scale substitute process to co-product amount
      const scalingFactor = avoidedAmount / (substitute.outputs?.[0]?.amount || 1);

      // Add avoided inputs (negative values)
      substitute.inputs?.forEach(input => {
        const key = `${input.name}_${input.unit}`;
        const current = avoidedBurdens.inputs.get(key) || 0;
        avoidedBurdens.inputs.set(key, current - (input.amount * scalingFactor));
      });

      // Add avoided emissions (negative values)
      substitute.emissions?.forEach(emission => {
        const key = `${emission.name}_${emission.compartment}`;
        const current = avoidedBurdens.emissions.get(key) || 0;
        avoidedBurdens.emissions.set(key, current - (emission.amount * scalingFactor));
      });
    });

    // Combine original process with avoided burdens
    const expandedInputs = [...(process.inputs || [])];
    const expandedEmissions = [...(process.emissions || [])];

    avoidedBurdens.inputs.forEach((amount, key) => {
      const [name, unit] = key.split('_');
      expandedInputs.push({
        name,
        amount,
        unit,
        type: 'avoided_burden'
      });
    });

    avoidedBurdens.emissions.forEach((amount, key) => {
      const [name, compartment] = key.split('_');
      expandedEmissions.push({
        name,
        amount,
        compartment,
        type: 'avoided_burden'
      });
    });

    return {
      ...process,
      allocationMethod: 'system_expansion',
      inputs: expandedInputs,
      emissions: expandedEmissions,
      outputs: [referenceProduct],
      systemExpansionDetails: {
        coProducts,
        substituteProcesses,
        avoidedBurdens: {
          inputs: Array.from(avoidedBurdens.inputs.entries()),
          emissions: Array.from(avoidedBurdens.emissions.entries())
        }
      }
    };
  }

  /**
   * Calculate exergy content for substances
   */
  calculateExergy(substance) {
    // Standard chemical exergy values (MJ/kg) from Szargut et al.
    const standardExergies = new Map([
      ['steel', 6.15],
      ['aluminum', 31.6],
      ['copper', 4.14],
      ['zinc', 3.08],
      ['lead', 0.75],
      ['nickel', 17.6],
      ['iron', 1.39],
      ['methane', 51.8],
      ['ethylene', 50.3],
      ['propylene', 48.9],
      ['benzene', 40.2],
      ['diesel', 45.2],
      ['gasoline', 47.1],
      ['natural_gas', 49.5],
      ['coal', 27.3],
      ['electricity', 3.6] // MJ/kWh
    ]);

    const substanceName = substance.name?.toLowerCase() || '';
    return standardExergies.get(substanceName) || substance.lowerHeatingValue || 0;
  }

  /**
   * Find substitute process for co-product
   */
  findSubstituteProcess(coProduct) {
    // This would typically query the process database
    // For now, return a basic substitute mapping
    const substitutes = new Map([
      ['electricity', {
        name: 'Electricity, grid mix',
        outputs: [{ name: 'Electricity', amount: 1, unit: 'kWh' }],
        inputs: [
          { name: 'Coal', amount: 0.3, unit: 'kg' },
          { name: 'Natural gas', amount: 0.2, unit: 'm3' }
        ],
        emissions: [
          { name: 'Carbon dioxide, fossil', amount: 0.45, compartment: 'air' }
        ]
      }],
      ['heat', {
        name: 'Heat, natural gas boiler',
        outputs: [{ name: 'Heat', amount: 1, unit: 'MJ' }],
        inputs: [
          { name: 'Natural gas', amount: 0.028, unit: 'm3' }
        ],
        emissions: [
          { name: 'Carbon dioxide, fossil', amount: 0.056, compartment: 'air' }
        ]
      }]
    ]);

    return substitutes.get(coProduct.name?.toLowerCase());
  }

  /**
   * Identify multifunctional processes
   */
  identifyMultifunctionalProcesses(processes) {
    return processes.filter(process =>
      process.outputs && process.outputs.length > 1
    );
  }

  /**
   * Handle multifunctionality through allocation or system expansion
   */
  handleMultifunctionality(processes, allocationMethod, functionalUnit) {
    const allocationFunc = this.allocationMethods.get(allocationMethod);
    if (!allocationFunc) {
      throw new Error(`Unknown allocation method: ${allocationMethod}`);
    }

    return processes.map(process => {
      if (process.outputs && process.outputs.length > 1) {
        return allocationFunc.calculation(process, functionalUnit);
      }
      return process;
    });
  }

  /**
   * Apply cut-off criteria according to ISO 14044
   */
  applyCutoffCriteria(processes, cutoffCriteria) {
    if (!cutoffCriteria) {
      return processes;
    }

    const {
      massThreshold = 0.01,    // 1% of total mass
      energyThreshold = 0.01,  // 1% of total energy
      environmentalThreshold = 0.01  // 1% of environmental impact
    } = cutoffCriteria;

    // Calculate totals
    const totalMass = processes.reduce((sum, proc) => sum + (proc.mass || 0), 0);
    const totalEnergy = processes.reduce((sum, proc) => sum + (proc.energy || 0), 0);

    return processes.filter(process => {
      const massRatio = (process.mass || 0) / totalMass;
      const energyRatio = (process.energy || 0) / totalEnergy;

      // Include if any threshold is exceeded
      return massRatio >= massThreshold ||
             energyRatio >= energyThreshold ||
             process.environmentallySignificant;
    });
  }

  /**
   * Build technology matrix (A matrix)
   */
  buildTechnologyMatrix(processes) {
    const products = new Set();
    processes.forEach(process => {
      process.outputs?.forEach(output => products.add(output.name));
    });

    const productArray = Array.from(products);
    const processArray = processes;

    const matrix = processArray.map(process => {
      return productArray.map(product => {
        const output = process.outputs?.find(out => out.name === product);
        return output ? output.amount : 0;
      });
    });

    return {
      matrix,
      products: productArray,
      processes: processArray.map(p => p.name)
    };
  }

  /**
   * Build intervention matrix (B matrix)
   */
  buildInterventionMatrix(processes) {
    const interventions = new Set();
    processes.forEach(process => {
      process.inputs?.forEach(input => interventions.add(`${input.name}_input`));
      process.emissions?.forEach(emission => interventions.add(`${emission.name}_${emission.compartment}`));
    });

    const interventionArray = Array.from(interventions);
    const processArray = processes;

    const matrix = interventionArray.map(intervention => {
      return processArray.map(process => {
        if (intervention.endsWith('_input')) {
          const inputName = intervention.replace('_input', '');
          const input = process.inputs?.find(inp => inp.name === inputName);
          return input ? input.amount : 0;
        } else {
          const [name, compartment] = intervention.split('_');
          const emission = process.emissions?.find(em => em.name === name && em.compartment === compartment);
          return emission ? emission.amount : 0;
        }
      });
    });

    return {
      matrix,
      interventions: interventionArray,
      processes: processArray.map(p => p.name)
    };
  }

  /**
   * Calculate scaling vector
   */
  calculateScalingVector(technologyMatrix, functionalUnit) {
    // For simplified calculation, assume functional unit is first product
    const demandVector = new Array(technologyMatrix.products.length).fill(0);
    const productIndex = technologyMatrix.products.indexOf(functionalUnit.product);

    if (productIndex >= 0) {
      demandVector[productIndex] = functionalUnit.amount;
    } else {
      demandVector[0] = functionalUnit.amount; // Default to first product
    }

    // In a full implementation, this would use matrix inversion: s = A^(-1) * f
    // For now, use simplified scaling
    return technologyMatrix.processes.map((process, index) => {
      const productOutput = technologyMatrix.matrix[index][productIndex >= 0 ? productIndex : 0];
      return productOutput > 0 ? functionalUnit.amount / productOutput : 0;
    });
  }

  /**
   * Calculate environmental inventory
   */
  calculateInventory(interventionMatrix, scalingVector) {
    const inventory = new Map();

    interventionMatrix.interventions.forEach((intervention, interventionIndex) => {
      let totalFlow = 0;
      interventionMatrix.matrix[interventionIndex].forEach((flow, processIndex) => {
        totalFlow += flow * scalingVector[processIndex];
      });

      if (totalFlow !== 0) {
        inventory.set(intervention, totalFlow);
      }
    });

    return inventory;
  }

  /**
   * Validate system definition according to ISO 14044
   */
  validateSystemDefinition(systemDefinition) {
    const required = ['functionalUnit', 'processes', 'systemBoundary'];
    const missing = required.filter(field => !systemDefinition[field]);

    if (missing.length > 0) {
      throw new Error(`Missing required fields: ${missing.join(', ')}`);
    }

    if (!systemDefinition.functionalUnit.product || !systemDefinition.functionalUnit.amount) {
      throw new Error('Functional unit must specify product and amount');
    }

    if (!Array.isArray(systemDefinition.processes) || systemDefinition.processes.length === 0) {
      throw new Error('At least one process must be defined');
    }
  }

  /**
   * Get available allocation methods
   */
  getAvailableAllocationMethods() {
    return Array.from(this.allocationMethods.entries()).map(([key, method]) => ({
      id: key,
      name: method.name,
      description: method.description,
      standard: method.standard,
      applicability: method.applicability
    }));
  }
}

module.exports = SystemModelingFramework;