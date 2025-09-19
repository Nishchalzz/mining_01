/**
 * ISO 14040/44 Compliance Documentation and Validation Module
 * Ensures LCA studies meet international standards for environmental management
 * Provides compliance checking, documentation generation, and audit trails
 */

class ISOCompliance {
  constructor() {
    this.iso14040Requirements = {
      goalAndScope: {
        functionalUnit: { required: true, description: 'Quantified performance of a product system' },
        systemBoundary: { required: true, description: 'Definition of unit processes included in LCA' },
        impactCategories: { required: true, description: 'Environmental impact categories to be assessed' },
        methodology: { required: true, description: 'LCIA methodology and characterization factors' },
        dataRequirements: { required: true, description: 'Data quality requirements and sources' },
        assumptions: { required: true, description: 'Assumptions and limitations of the study' },
        cutoffCriteria: { required: false, description: 'Criteria for excluding inputs/outputs' }
      },
      inventory: {
        unitProcesses: { required: true, description: 'Individual unit processes in the system' },
        dataCollection: { required: true, description: 'Primary and secondary data sources' },
        allocationProcedures: { required: true, description: 'Allocation methods for multi-output processes' },
        dataValidation: { required: true, description: 'Data validation and quality assessment' },
        uncertaintyAssessment: { required: false, description: 'Uncertainty characterization' }
      },
      impactAssessment: {
        classification: { required: true, description: 'Assignment of inventory results to impact categories' },
        characterization: { required: true, description: 'Calculation of category indicator results' },
        normalization: { required: false, description: 'Relating results to reference information' },
        grouping: { required: false, description: 'Sorting or ranking of indicators' },
        weighting: { required: false, description: 'Converting indicators using value-choices' }
      },
      interpretation: {
        significantIssues: { required: true, description: 'Identification of significant environmental issues' },
        completenessCheck: { required: true, description: 'Verification of study completeness' },
        consistencyCheck: { required: true, description: 'Assessment of methodology consistency' },
        sensitivityAnalysis: { required: true, description: 'Testing the influence of assumptions' },
        conclusions: { required: true, description: 'Conclusions and recommendations' },
        limitations: { required: true, description: 'Study limitations and uncertainties' }
      }
    };

    this.iso14044Requirements = {
      goalDefinition: {
        intendedApplication: { required: true, description: 'Intended use of LCA results' },
        reasonsForStudy: { required: true, description: 'Motivation and decision context' },
        intendedAudience: { required: true, description: 'Target audience for results' },
        comparativeAssertion: { required: false, description: 'Whether study supports public claims' }
      },
      scopeDefinition: {
        productSystem: { required: true, description: 'Collection of unit processes' },
        functions: { required: true, description: 'Characteristics of the product system' },
        functionalUnit: { required: true, description: 'Reference unit for comparison' },
        systemBoundary: { required: true, description: 'Unit processes included/excluded' },
        allocationProcedures: { required: true, description: 'Multi-output allocation approach' },
        impactCategories: { required: true, description: 'Selected environmental impact categories' },
        methodology: { required: true, description: 'LCIA methodology selection' },
        dataRequirements: { required: true, description: 'Data quality and type requirements' },
        assumptions: { required: true, description: 'Value choices and assumptions' },
        limitations: { required: true, description: 'Study limitations' },
        qualityRequirements: { required: true, description: 'Data quality requirements' },
        criticalReview: { required: false, description: 'Type of critical review if any' }
      },
      inventoryAnalysis: {
        dataCollection: { required: true, description: 'Collection of input/output data' },
        calculationProcedures: { required: true, description: 'Calculation methodology' },
        allocationProcedures: { required: true, description: 'Detailed allocation procedures' },
        dataValidation: { required: true, description: 'Data validation procedures' }
      },
      impactAssessmentMandatory: {
        classification: { required: true, description: 'Classification of inventory data' },
        characterization: { required: true, description: 'Characterization modeling' }
      },
      impactAssessmentOptional: {
        normalization: { required: false, description: 'Normalization procedures' },
        grouping: { required: false, description: 'Grouping procedures' },
        weighting: { required: false, description: 'Weighting procedures' }
      },
      interpretationRequirements: {
        identificationResults: { required: true, description: 'Identification of significant issues' },
        evaluationConsiderations: { required: true, description: 'Completeness, sensitivity, consistency' },
        conclusionsLimitations: { required: true, description: 'Conclusions and limitations' }
      }
    };

    this.dataQualityIndicators = {
      timeRelatedCoverage: { scale: 'age of data and minimum length of time', values: [1, 2, 3, 4, 5] },
      geographicalCoverage: { scale: 'geographical area from which data are collected', values: [1, 2, 3, 4, 5] },
      technologyCoverage: { scale: 'specific technology or technology mix', values: [1, 2, 3, 4, 5] },
      precision: { scale: 'measure of the variability of the data values', values: [1, 2, 3, 4, 5] },
      completeness: { scale: 'percentage of flow that is measured or estimated', values: [1, 2, 3, 4, 5] },
      representativeness: { scale: 'qualitative assessment of the degree to which the data set reflects the true population', values: [1, 2, 3, 4, 5] },
      consistency: { scale: 'qualitative assessment of whether the study methodology is applied uniformly', values: [1, 2, 3, 4, 5] },
      reproducibility: { scale: 'qualitative assessment of whether the information about the methodology would allow an independent practitioner to reproduce the results', values: [1, 2, 3, 4, 5] },
      sources: { scale: 'qualitative assessment of whether the sources used are appropriate', values: [1, 2, 3, 4, 5] },
      uncertainty: { scale: 'qualitative assessment of the uncertainty of the information', values: [1, 2, 3, 4, 5] }
    };
  }

  /**
   * Validate LCA study compliance with ISO 14040/44
   * @param {Object} study - LCA study data
   * @returns {Object} Compliance assessment results
   */
  validateCompliance(study) {
    const compliance = {
      overall: { compliant: true, score: 0, maxScore: 0 },
      iso14040: this.validateISO14040(study),
      iso14044: this.validateISO14044(study),
      dataQuality: this.validateDataQuality(study),
      recommendations: [],
      criticalIssues: [],
      warnings: []
    };

    // Calculate overall compliance score
    const sections = [compliance.iso14040, compliance.iso14044, compliance.dataQuality];
    compliance.overall.score = sections.reduce((sum, section) => sum + section.score, 0);
    compliance.overall.maxScore = sections.reduce((sum, section) => sum + section.maxScore, 0);
    compliance.overall.compliant = compliance.overall.score >= compliance.overall.maxScore * 0.8; // 80% threshold

    // Generate recommendations
    this.generateRecommendations(compliance);

    return compliance;
  }

  /**
   * Validate ISO 14040 requirements
   * @param {Object} study - LCA study data
   * @returns {Object} ISO 14040 compliance results
   */
  validateISO14040(study) {
    const validation = {
      compliant: true,
      score: 0,
      maxScore: 0,
      sections: {}
    };

    Object.entries(this.iso14040Requirements).forEach(([sectionName, requirements]) => {
      const sectionValidation = {
        compliant: true,
        score: 0,
        maxScore: 0,
        requirements: {}
      };

      Object.entries(requirements).forEach(([reqName, reqSpec]) => {
        const reqValidation = this.validateRequirement(study, sectionName, reqName, reqSpec);
        sectionValidation.requirements[reqName] = reqValidation;
        sectionValidation.score += reqValidation.score;
        sectionValidation.maxScore += reqValidation.maxScore;

        if (!reqValidation.met && reqSpec.required) {
          sectionValidation.compliant = false;
        }
      });

      validation.sections[sectionName] = sectionValidation;
      validation.score += sectionValidation.score;
      validation.maxScore += sectionValidation.maxScore;

      if (!sectionValidation.compliant) {
        validation.compliant = false;
      }
    });

    return validation;
  }

  /**
   * Validate ISO 14044 requirements
   * @param {Object} study - LCA study data
   * @returns {Object} ISO 14044 compliance results
   */
  validateISO14044(study) {
    const validation = {
      compliant: true,
      score: 0,
      maxScore: 0,
      sections: {}
    };

    Object.entries(this.iso14044Requirements).forEach(([sectionName, requirements]) => {
      const sectionValidation = {
        compliant: true,
        score: 0,
        maxScore: 0,
        requirements: {}
      };

      Object.entries(requirements).forEach(([reqName, reqSpec]) => {
        const reqValidation = this.validateRequirement(study, sectionName, reqName, reqSpec);
        sectionValidation.requirements[reqName] = reqValidation;
        sectionValidation.score += reqValidation.score;
        sectionValidation.maxScore += reqValidation.maxScore;

        if (!reqValidation.met && reqSpec.required) {
          sectionValidation.compliant = false;
        }
      });

      validation.sections[sectionName] = sectionValidation;
      validation.score += sectionValidation.score;
      validation.maxScore += sectionValidation.maxScore;

      if (!sectionValidation.compliant) {
        validation.compliant = false;
      }
    });

    return validation;
  }

  /**
   * Validate data quality according to ISO standards
   * @param {Object} study - LCA study data
   * @returns {Object} Data quality validation results
   */
  validateDataQuality(study) {
    const validation = {
      compliant: true,
      score: 0,
      maxScore: 0,
      indicators: {},
      overallQuality: 'unknown'
    };

    // Validate data quality indicators
    Object.entries(this.dataQualityIndicators).forEach(([indicator, spec]) => {
      const indicatorValidation = this.validateDataQualityIndicator(study, indicator, spec);
      validation.indicators[indicator] = indicatorValidation;
      validation.score += indicatorValidation.score;
      validation.maxScore += indicatorValidation.maxScore;
    });

    // Determine overall data quality level
    const qualityRatio = validation.score / validation.maxScore;
    if (qualityRatio >= 0.8) {
      validation.overallQuality = 'high';
    } else if (qualityRatio >= 0.6) {
      validation.overallQuality = 'medium';
    } else if (qualityRatio >= 0.4) {
      validation.overallQuality = 'low';
    } else {
      validation.overallQuality = 'very low';
      validation.compliant = false;
    }

    return validation;
  }

  /**
   * Validate individual requirement
   * @param {Object} study - LCA study data
   * @param {string} section - Section name
   * @param {string} requirement - Requirement name
   * @param {Object} spec - Requirement specification
   * @returns {Object} Requirement validation result
   */
  validateRequirement(study, section, requirement, spec) {
    const validation = {
      met: false,
      score: 0,
      maxScore: spec.required ? 2 : 1,
      evidence: [],
      issues: []
    };

    // Check if study has the required information
    const path = `${section}.${requirement}`;
    const value = this.getNestedValue(study, path);

    if (value !== undefined && value !== null && value !== '') {
      validation.met = true;
      validation.score = validation.maxScore;
      validation.evidence.push(`Found: ${requirement}`);

      // Additional validation based on requirement type
      if (requirement === 'functionalUnit' && typeof value === 'object') {
        if (!value.amount || !value.unit) {
          validation.issues.push('Functional unit missing amount or unit');
          validation.score *= 0.5;
        }
      }

      if (requirement === 'impactCategories' && Array.isArray(value)) {
        if (value.length === 0) {
          validation.issues.push('No impact categories defined');
          validation.score = 0;
        }
      }

    } else {
      validation.issues.push(`Missing: ${requirement}`);
      if (spec.required) {
        validation.issues.push(`Required field: ${spec.description}`);
      }
    }

    return validation;
  }

  /**
   * Validate data quality indicator
   * @param {Object} study - LCA study data
   * @param {string} indicator - Indicator name
   * @param {Object} spec - Indicator specification
   * @returns {Object} Indicator validation result
   */
  validateDataQualityIndicator(study, indicator, spec) {
    const validation = {
      score: 0,
      maxScore: 5,
      rating: 'not assessed',
      issues: []
    };

    // Check if study has data quality information
    const dataQuality = study.dataQuality || {};
    const indicatorValue = dataQuality[indicator];

    if (indicatorValue !== undefined && spec.values.includes(indicatorValue)) {
      validation.score = indicatorValue;
      validation.rating = this.getQualityRating(indicatorValue);
    } else {
      validation.issues.push(`${indicator} not assessed or invalid value`);
    }

    return validation;
  }

  /**
   * Get quality rating from numeric score
   * @param {number} score - Quality score (1-5)
   * @returns {string} Quality rating
   */
  getQualityRating(score) {
    const ratings = {
      5: 'excellent',
      4: 'good',
      3: 'fair',
      2: 'poor',
      1: 'very poor'
    };
    return ratings[score] || 'not assessed';
  }

  /**
   * Generate compliance recommendations
   * @param {Object} compliance - Compliance assessment results
   */
  generateRecommendations(compliance) {
    // Critical issues (mandatory requirements not met)
    this.findCriticalIssues(compliance);

    // Warnings (optional requirements or low scores)
    this.findWarnings(compliance);

    // Recommendations for improvement
    this.generateImprovementRecommendations(compliance);
  }

  /**
   * Find critical compliance issues
   * @param {Object} compliance - Compliance assessment results
   */
  findCriticalIssues(compliance) {
    const checkSection = (section, sectionName) => {
      Object.entries(section.sections || {}).forEach(([subsectionName, subsection]) => {
        Object.entries(subsection.requirements || {}).forEach(([reqName, req]) => {
          if (!req.met && req.maxScore === 2) { // Required fields have maxScore 2
            compliance.criticalIssues.push({
              section: `${sectionName}.${subsectionName}`,
              requirement: reqName,
              issue: req.issues.join('; '),
              priority: 'critical'
            });
          }
        });
      });
    };

    checkSection(compliance.iso14040, 'ISO 14040');
    checkSection(compliance.iso14044, 'ISO 14044');

    // Data quality critical issues
    if (compliance.dataQuality.overallQuality === 'very low') {
      compliance.criticalIssues.push({
        section: 'Data Quality',
        requirement: 'overall quality',
        issue: 'Data quality is very low and may compromise study validity',
        priority: 'critical'
      });
    }
  }

  /**
   * Find compliance warnings
   * @param {Object} compliance - Compliance assessment results
   */
  findWarnings(compliance) {
    const checkSection = (section, sectionName) => {
      Object.entries(section.sections || {}).forEach(([subsectionName, subsection]) => {
        Object.entries(subsection.requirements || {}).forEach(([reqName, req]) => {
          if (!req.met && req.maxScore === 1) { // Optional fields have maxScore 1
            compliance.warnings.push({
              section: `${sectionName}.${subsectionName}`,
              requirement: reqName,
              issue: 'Optional requirement not met',
              impact: 'May limit study completeness'
            });
          }
        });
      });
    };

    checkSection(compliance.iso14040, 'ISO 14040');
    checkSection(compliance.iso14044, 'ISO 14044');

    // Data quality warnings
    if (compliance.dataQuality.overallQuality === 'low') {
      compliance.warnings.push({
        section: 'Data Quality',
        requirement: 'overall quality',
        issue: 'Data quality is low',
        impact: 'Results may have significant uncertainty'
      });
    }
  }

  /**
   * Generate improvement recommendations
   * @param {Object} compliance - Compliance assessment results
   */
  generateImprovementRecommendations(compliance) {
    // Compliance score based recommendations
    if (compliance.overall.score / compliance.overall.maxScore < 0.9) {
      compliance.recommendations.push({
        category: 'compliance',
        recommendation: 'Improve documentation to meet all mandatory ISO requirements',
        priority: 'high',
        effort: 'medium'
      });
    }

    // Data quality based recommendations
    const dqScore = compliance.dataQuality.score / compliance.dataQuality.maxScore;
    if (dqScore < 0.7) {
      compliance.recommendations.push({
        category: 'data quality',
        recommendation: 'Enhance data collection procedures and documentation',
        priority: 'high',
        effort: 'high'
      });
    }

    // Specific technical recommendations
    if (compliance.criticalIssues.length > 0) {
      compliance.recommendations.push({
        category: 'critical',
        recommendation: 'Address all critical issues before proceeding with study',
        priority: 'critical',
        effort: 'varies'
      });
    }

    if (!compliance.iso14044.sections?.interpretationRequirements?.compliant) {
      compliance.recommendations.push({
        category: 'interpretation',
        recommendation: 'Strengthen interpretation section with sensitivity analysis and uncertainty assessment',
        priority: 'medium',
        effort: 'medium'
      });
    }
  }

  /**
   * Generate ISO compliance report
   * @param {Object} study - LCA study data
   * @returns {Object} Compliance report
   */
  generateComplianceReport(study) {
    const compliance = this.validateCompliance(study);

    const report = {
      executiveSummary: {
        studyTitle: study.title || 'Untitled LCA Study',
        assessmentDate: new Date().toISOString(),
        overallCompliance: compliance.overall.compliant,
        complianceScore: `${compliance.overall.score}/${compliance.overall.maxScore}`,
        compliancePercentage: Math.round((compliance.overall.score / compliance.overall.maxScore) * 100),
        dataQuality: compliance.dataQuality.overallQuality,
        criticalIssuesCount: compliance.criticalIssues.length,
        warningsCount: compliance.warnings.length
      },

      detailedAssessment: {
        iso14040Compliance: {
          compliant: compliance.iso14040.compliant,
          score: `${compliance.iso14040.score}/${compliance.iso14040.maxScore}`,
          sections: compliance.iso14040.sections
        },
        iso14044Compliance: {
          compliant: compliance.iso14044.compliant,
          score: `${compliance.iso14044.score}/${compliance.iso14044.maxScore}`,
          sections: compliance.iso14044.sections
        },
        dataQualityAssessment: compliance.dataQuality
      },

      issues: {
        critical: compliance.criticalIssues,
        warnings: compliance.warnings
      },

      recommendations: compliance.recommendations,

      auditTrail: {
        validationMethodology: 'ISO 14040/44 Compliance Checker v1.0',
        validationDate: new Date().toISOString(),
        validator: 'Automated ISO Compliance System',
        validationScope: 'Full LCA study compliance assessment'
      },

      nextSteps: this.generateNextSteps(compliance)
    };

    return report;
  }

  /**
   * Generate next steps based on compliance assessment
   * @param {Object} compliance - Compliance assessment results
   * @returns {Array} Next steps recommendations
   */
  generateNextSteps(compliance) {
    const steps = [];

    if (compliance.criticalIssues.length > 0) {
      steps.push({
        step: 1,
        action: 'Address critical compliance issues',
        description: 'Resolve all mandatory requirements that are not met',
        priority: 'immediate',
        estimatedEffort: 'high'
      });
    }

    if (compliance.dataQuality.overallQuality === 'low' || compliance.dataQuality.overallQuality === 'very low') {
      steps.push({
        step: steps.length + 1,
        action: 'Improve data quality',
        description: 'Enhance data collection and documentation procedures',
        priority: 'high',
        estimatedEffort: 'high'
      });
    }

    if (compliance.warnings.length > 5) {
      steps.push({
        step: steps.length + 1,
        action: 'Address optional requirements',
        description: 'Complete optional sections to improve study comprehensiveness',
        priority: 'medium',
        estimatedEffort: 'medium'
      });
    }

    if (compliance.overall.compliant) {
      steps.push({
        step: steps.length + 1,
        action: 'Prepare for critical review',
        description: 'Study meets ISO requirements and is ready for independent review',
        priority: 'low',
        estimatedEffort: 'low'
      });
    }

    return steps;
  }

  /**
   * Get nested value from object using dot notation
   * @param {Object} obj - Object to search
   * @param {string} path - Dot notation path
   * @returns {*} Value at path or undefined
   */
  getNestedValue(obj, path) {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : undefined;
    }, obj);
  }

  /**
   * Generate audit trail for compliance checking
   * @param {Object} study - LCA study data
   * @returns {Object} Audit trail information
   */
  generateAuditTrail(study) {
    return {
      studyId: study.id || 'unknown',
      complianceCheckDate: new Date().toISOString(),
      checkerVersion: '1.0.0',
      isoStandards: ['ISO 14040:2006', 'ISO 14044:2006'],
      checksPerformed: [
        'Goal and scope definition completeness',
        'Life cycle inventory analysis procedures',
        'Life cycle impact assessment methodology',
        'Life cycle interpretation requirements',
        'Data quality assessment',
        'Documentation requirements'
      ],
      validationMethod: 'Automated rule-based compliance checking',
      limitations: [
        'Automated checking cannot assess qualitative aspects',
        'Content quality requires expert review',
        'Methodological appropriateness needs domain expertise'
      ]
    };
  }
}

module.exports = ISOCompliance;