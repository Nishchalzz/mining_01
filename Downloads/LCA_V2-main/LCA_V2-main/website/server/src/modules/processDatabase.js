/**
 * Process Database Integration Module
 * ISO 14040/44 Compliant LCA Process Database Interface
 * Supports ecoinvent, GaBi, IDEMAT, and other standard databases
 */

const fs = require('fs').promises;
const path = require('path');
const xml2js = require('xml2js');

class ProcessDatabase {
  constructor() {
    this.databases = new Map();
    this.processCache = new Map();
    this.supportedFormats = ['spold', 'ilcd', 'gabi', 'json'];
    this.ecoinventVersion = '3.9.1';
    this.initializeStandardDatabases();
  }

  /**
   * Initialize connections to standard LCA databases
   */
  async initializeStandardDatabases() {
    // ecoinvent database configuration
    this.databases.set('ecoinvent', {
      name: 'ecoinvent',
      version: this.ecoinventVersion,
      url: process.env.ECOINVENT_API_URL || 'https://v39.ecoquery.ecoinvent.org',
      apiKey: process.env.ECOINVENT_API_KEY,
      format: 'spold',
      geography: ['GLO', 'RoW', 'US', 'EU', 'IN', 'CN'],
      categories: [
        'agriculture',
        'energy',
        'materials',
        'transport',
        'waste treatment',
        'chemicals',
        'construction',
        'electronics'
      ]
    });

    // GaBi database configuration
    this.databases.set('gabi', {
      name: 'GaBi Professional',
      version: '2023.1',
      url: process.env.GABI_API_URL,
      apiKey: process.env.GABI_API_KEY,
      format: 'ilcd',
      geography: ['GLO', 'US', 'EU', 'DE', 'IN'],
      categories: [
        'materials',
        'energy',
        'transportation',
        'manufacturing',
        'end-of-life'
      ]
    });

    // IDEMAT database configuration
    this.databases.set('idemat', {
      name: 'IDEMAT',
      version: '2023',
      url: process.env.IDEMAT_API_URL,
      format: 'json',
      geography: ['EU', 'NL', 'GLO'],
      categories: ['materials', 'processes']
    });

    console.log(`Initialized ${this.databases.size} LCA databases`);
  }

  /**
   * Search for processes in connected databases
   * @param {Object} searchParams - Search parameters
   * @returns {Array} Array of matching processes
   */
  async searchProcesses(searchParams) {
    const {
      name,
      category,
      geography = 'GLO',
      database = 'ecoinvent',
      unit,
      includeInputs = true,
      includeOutputs = true
    } = searchParams;

    const dbConfig = this.databases.get(database);
    if (!dbConfig) {
      throw new Error(`Database ${database} not configured`);
    }

    try {
      // For ecoinvent database
      if (database === 'ecoinvent') {
        return await this.searchEcoinvent({
          name,
          category,
          geography,
          unit,
          includeInputs,
          includeOutputs
        });
      }

      // For GaBi database
      if (database === 'gabi') {
        return await this.searchGaBi({
          name,
          category,
          geography,
          unit
        });
      }

      // For IDEMAT database
      if (database === 'idemat') {
        return await this.searchIDEMAT({
          name,
          category,
          geography
        });
      }

    } catch (error) {
      console.error(`Error searching ${database}:`, error.message);
      throw new Error(`Failed to search ${database}: ${error.message}`);
    }
  }

  /**
   * Search ecoinvent database using REST API
   */
  async searchEcoinvent(params) {
    const { name, category, geography, unit } = params;
    const dbConfig = this.databases.get('ecoinvent');

    // Construct API query
    const queryParams = new URLSearchParams({
      format: 'json',
      limit: 100,
      ...(name && { name: name }),
      ...(category && { classification: category }),
      ...(geography && { geography: geography }),
      ...(unit && { unit: unit })
    });

    const apiUrl = `${dbConfig.url}/v1/activities?${queryParams}`;

    try {
      const response = await fetch(apiUrl, {
        headers: {
          'Authorization': `Bearer ${dbConfig.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`ecoinvent API error: ${response.statusText}`);
      }

      const data = await response.json();
      return this.parseEcoinventResponse(data);

    } catch (error) {
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        // Fallback to local ecoinvent data if API is unavailable
        console.warn('ecoinvent API unavailable, using local database subset');
        return await this.searchLocalEcoinvent(params);
      }
      throw error;
    }
  }

  /**
   * Parse ecoinvent API response into standardized format
   */
  parseEcoinventResponse(data) {
    return data.activities?.map(activity => ({
      id: activity.id,
      name: activity.name,
      database: 'ecoinvent',
      version: this.ecoinventVersion,
      geography: activity.geography?.shortName || 'GLO',
      category: activity.classification?.system || 'unspecified',
      unit: activity.unit?.name || 'kg',
      description: activity.comment,
      inputs: activity.exchanges?.filter(ex => ex.type === 'technosphere') || [],
      outputs: activity.exchanges?.filter(ex => ex.type === 'production') || [],
      emissions: activity.exchanges?.filter(ex => ex.type === 'biosphere') || [],
      dataQuality: {
        reliability: activity.dataQualityIndicator?.reliability || 3,
        completeness: activity.dataQualityIndicator?.completeness || 3,
        temporalCorrelation: activity.dataQualityIndicator?.temporalCorrelation || 3,
        geographicalCorrelation: activity.dataQualityIndicator?.geographicalCorrelation || 3,
        technologyCorrelation: activity.dataQualityIndicator?.technologyCorrelation || 3
      },
      uncertainty: {
        type: activity.uncertainty?.type || 'lognormal',
        parameters: activity.uncertainty?.parameters || { mean: 1.0, sigma: 0.1 }
      }
    })) || [];
  }

  /**
   * Search local ecoinvent database subset (fallback)
   */
  async searchLocalEcoinvent(params) {
    // This would load from a local ecoinvent extract
    // For now, return basic steel processes as example
    const localProcesses = [
      {
        id: 'steel-primary-production-GLO',
        name: 'Steel, low-alloyed {GLO}| steel production, converter, low-alloyed | Cut-off, U',
        database: 'ecoinvent',
        version: '3.9.1',
        geography: 'GLO',
        category: 'materials/metals',
        unit: 'kg',
        description: 'Production of low-alloyed steel in converter, global average',
        inputs: [
          { name: 'Pig iron {GLO}', amount: 0.914, unit: 'kg' },
          { name: 'Steel scrap {GLO}', amount: 0.086, unit: 'kg' },
          { name: 'Electricity, medium voltage {GLO}', amount: 0.45, unit: 'kWh' }
        ],
        outputs: [
          { name: 'Steel, low-alloyed {GLO}', amount: 1.0, unit: 'kg' }
        ],
        emissions: [
          { name: 'Carbon dioxide, fossil', amount: 2.1, unit: 'kg', compartment: 'air' },
          { name: 'Sulfur dioxide', amount: 0.0021, unit: 'kg', compartment: 'air' }
        ],
        dataQuality: {
          reliability: 2,
          completeness: 2,
          temporalCorrelation: 2,
          geographicalCorrelation: 2,
          technologyCorrelation: 2
        }
      }
    ];

    // Filter based on search parameters
    return localProcesses.filter(process => {
      return (!params.name || process.name.toLowerCase().includes(params.name.toLowerCase())) &&
             (!params.category || process.category.includes(params.category)) &&
             (!params.geography || process.geography === params.geography);
    });
  }

  /**
   * Get detailed process information by ID
   */
  async getProcess(processId, database = 'ecoinvent') {
    const cacheKey = `${database}_${processId}`;

    if (this.processCache.has(cacheKey)) {
      return this.processCache.get(cacheKey);
    }

    const dbConfig = this.databases.get(database);
    if (!dbConfig) {
      throw new Error(`Database ${database} not configured`);
    }

    try {
      let process;

      if (database === 'ecoinvent') {
        process = await this.getEcoinventProcess(processId);
      } else if (database === 'gabi') {
        process = await this.getGaBiProcess(processId);
      } else if (database === 'idemat') {
        process = await this.getIDEMATProcess(processId);
      }

      if (process) {
        this.processCache.set(cacheKey, process);
      }

      return process;

    } catch (error) {
      console.error(`Error retrieving process ${processId} from ${database}:`, error.message);
      throw error;
    }
  }

  /**
   * Get process from ecoinvent database
   */
  async getEcoinventProcess(processId) {
    const dbConfig = this.databases.get('ecoinvent');
    const apiUrl = `${dbConfig.url}/v1/activities/${processId}`;

    try {
      const response = await fetch(apiUrl, {
        headers: {
          'Authorization': `Bearer ${dbConfig.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`ecoinvent API error: ${response.statusText}`);
      }

      const data = await response.json();
      return this.parseEcoinventResponse([data])[0];

    } catch (error) {
      // Fallback to local data
      const localProcesses = await this.searchLocalEcoinvent({ name: processId });
      return localProcesses.find(p => p.id === processId);
    }
  }

  /**
   * Map process flows to system inputs/outputs
   */
  mapProcessFlows(processes, functionalUnit) {
    const systemFlows = {
      inputs: new Map(),
      outputs: new Map(),
      emissions: new Map()
    };

    processes.forEach(process => {
      const scalingFactor = functionalUnit.amount || 1.0;

      // Map inputs
      process.inputs?.forEach(input => {
        const key = `${input.name}_${input.unit}`;
        const currentAmount = systemFlows.inputs.get(key) || 0;
        systemFlows.inputs.set(key, currentAmount + (input.amount * scalingFactor));
      });

      // Map outputs
      process.outputs?.forEach(output => {
        const key = `${output.name}_${output.unit}`;
        const currentAmount = systemFlows.outputs.get(key) || 0;
        systemFlows.outputs.set(key, currentAmount + (output.amount * scalingFactor));
      });

      // Map emissions
      process.emissions?.forEach(emission => {
        const key = `${emission.name}_${emission.compartment}`;
        const currentAmount = systemFlows.emissions.get(key) || 0;
        systemFlows.emissions.set(key, currentAmount + (emission.amount * scalingFactor));
      });
    });

    return systemFlows;
  }

  /**
   * Validate database connection
   */
  async validateConnection(database) {
    const dbConfig = this.databases.get(database);
    if (!dbConfig) {
      return { valid: false, error: 'Database not configured' };
    }

    try {
      // Test connection with simple query
      const testResults = await this.searchProcesses({
        name: 'steel',
        database: database,
        limit: 1
      });

      return {
        valid: true,
        database: dbConfig.name,
        version: dbConfig.version,
        processCount: testResults.length
      };

    } catch (error) {
      return {
        valid: false,
        database: dbConfig.name,
        error: error.message
      };
    }
  }

  /**
   * Get available databases
   */
  getAvailableDatabases() {
    return Array.from(this.databases.entries()).map(([key, config]) => ({
      id: key,
      name: config.name,
      version: config.version,
      categories: config.categories,
      geographies: config.geography
    }));
  }
}

module.exports = ProcessDatabase;