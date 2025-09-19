import React, { useState } from 'react'

const EnhancedInputForm = ({ onFormSubmit, loading = false }) => {
  const [formData, setFormData] = useState({
    // Core ML Features (Required for AI Predictions)
    metal_type: '',
    company_type: '',
    state: '',
    renewable_share: 0.1,
    recycled_content_percent: 5.0,

    // Additional Form Fields
    production_route: 'Primary (Virgin Materials)',
    energy_source: '',
    energy_input_mj_kg: '',
    electricity_kwh_kg: '',
    transport_mode: '',
    transport_distance: '',
    end_of_life_option: '',
    end_of_life_recycling_rate: 70.0,
    location: '',
    company_size: '',
    water_usage_l_kg: '',
    co2_emissions_kg_kg: '',
    resource_efficiency: 0.8,
    reuse_potential: 0.6
  })

  const [completionPercentage, setCompletionPercentage] = useState(0)
  const [currentStep, setCurrentStep] = useState(1)
  const [showHelp, setShowHelp] = useState({})
  const [fieldErrors, setFieldErrors] = useState({})
  const [isFormValid, setIsFormValid] = useState(false)

  const handleInputChange = (e) => {
    const { name, value, type } = e.target
    const processedValue = type === 'number' || type === 'range' ? parseFloat(value) || 0 : value

    // Validate field
    validateField(name, processedValue)

    const updatedFormData = {
      ...formData,
      [name]: processedValue
    }

    setFormData(updatedFormData)
    updateCompletionPercentage(updatedFormData)
  }

  const updateCompletionPercentage = (data) => {
    const requiredFields = ['metal_type', 'company_type', 'state']
    const totalFields = Object.keys(data).length
    const filledFields = Object.values(data).filter(value =>
      value !== '' && value !== null && value !== undefined
    ).length
    const requiredFilled = requiredFields.filter(field => data[field] !== '').length

    const percentage = (filledFields / totalFields) * 100
    const requiredPercentage = (requiredFilled / requiredFields.length) * 100

    setCompletionPercentage(percentage)
    setIsFormValid(requiredPercentage === 100)
  }

  const validateField = (name, value) => {
    const errors = { ...fieldErrors }

    if (['metal_type', 'company_type', 'state'].includes(name) && !value) {
      errors[name] = 'This field is required'
    } else if (name === 'energy_input_mj_kg' && value && (isNaN(value) || value < 0 || value > 200)) {
      errors[name] = 'Energy input must be between 0-200 MJ/kg'
    } else if (name === 'electricity_kwh_kg' && value && (isNaN(value) || value < 0 || value > 50)) {
      errors[name] = 'Electricity input must be between 0-50 kWh/kg'
    } else if (name === 'transport_distance' && value && (isNaN(value) || value < 0 || value > 2000)) {
      errors[name] = 'Transport distance must be between 0-2000 km'
    } else {
      delete errors[name]
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const toggleHelp = (fieldName) => {
    setShowHelp(prev => ({
      ...prev,
      [fieldName]: !prev[fieldName]
    }))
  }

  const getFieldHelp = (fieldName) => {
    const helpTexts = {
      metal_type: 'Select the primary metal in your production process. This affects environmental impact calculations significantly.',
      company_type: 'Choose your organization type. PSU data helps provide more accurate predictions for Indian companies.',
      state: 'Select your production state. Regional factors like electricity grid mix affect carbon footprint.',
      renewable_share: 'Percentage of renewable energy in your process. Higher values reduce carbon footprint.',
      recycled_content_percent: 'Amount of recycled material used. Increases circularity score and reduces environmental impact.',
      production_route: 'Primary uses virgin materials, Secondary uses recycled, Mixed combines both approaches.',
      energy_source: 'Your primary energy source affects carbon intensity. Grid mix uses regional average.',
      energy_input_mj_kg: 'Total energy required per kg of metal. Typical ranges: Aluminum 50-180 MJ/kg, Steel 20-30 MJ/kg.',
      electricity_kwh_kg: 'Electrical energy per kg. Aluminum smelting typically requires 13-15 kWh/kg.',
      transport_mode: 'Primary transportation method. Rail and ship have lower carbon footprints than trucks.',
      transport_distance: 'Average distance for raw materials and finished products. Shorter distances reduce impact.',
      end_of_life_option: 'How the metal is handled at end-of-life. Recycling has the lowest environmental impact.',
      end_of_life_recycling_rate: 'Percentage recycled at end-of-life. Higher rates improve circularity metrics.',
      location: 'Production country affects environmental factors and grid emission factors.',
      company_size: 'Larger companies often have better resource efficiency and environmental controls.',
      water_usage_l_kg: 'Water consumption per kg of metal. Typical ranges vary widely by process and metal type.',
      co2_emissions_kg_kg: 'Direct CO2 emissions from the process (excluding electricity). Usually 0.5-3 kg CO2/kg metal.',
      resource_efficiency: 'How efficiently you use raw materials (0=wasteful, 1=perfect efficiency).',
      reuse_potential: 'How easily the metal can be reused without reprocessing (0=low, 1=high).'
    }
    return helpTexts[fieldName] || 'No help available for this field.'
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    // Process form data: convert empty strings to null for numeric fields and handle required fields
    const processedData = {}

    // Copy all form data, converting empty strings to null for numeric fields
    Object.entries(formData).forEach(([key, value]) => {
      if (typeof value === 'string' && value === '') {
        // Convert empty strings to null for numeric fields
        const numericFields = ['energy_input_mj_kg', 'electricity_kwh_kg', 'transport_distance',
                              'water_usage_l_kg', 'co2_emissions_kg_kg']
        processedData[key] = numericFields.includes(key) ? null : value
      } else {
        processedData[key] = value
      }
    })

    // Ensure proper data types for key fields
    processedData.renewable_share = formData.renewable_share
    processedData.recycled_content_percent = formData.recycled_content_percent
    processedData.end_of_life_recycling_rate = formData.end_of_life_recycling_rate / 100
    processedData.timestamp = new Date().toISOString()

    onFormSubmit(processedData)
  }

  const getCompletionColor = () => {
    if (completionPercentage >= 80) return '#059669'
    if (completionPercentage >= 60) return '#d97706'
    return '#dc2626'
  }

  return (
    <div style={{ padding: '2rem', backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#1f2937', margin: 0, marginBottom: '0.5rem' }}>
            🏭 Smart LCA Data Input
          </h2>
          <p style={{ fontSize: '1rem', color: '#6b7280', margin: 0 }}>
            Fill what you know, AI will predict the rest
          </p>
        </div>
        <div style={{ textAlign: 'right', minWidth: '220px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>Form Completion:</span>
            <span style={{ fontSize: '0.875rem', fontWeight: '600', color: getCompletionColor() }}>
              {completionPercentage.toFixed(1)}%
            </span>
          </div>
          <div style={{
            width: '200px',
            height: '8px',
            backgroundColor: '#e5e7eb',
            borderRadius: '4px',
            overflow: 'hidden',
            marginBottom: '0.5rem'
          }}>
            <div style={{
              width: `${completionPercentage}%`,
              height: '100%',
              backgroundColor: getCompletionColor(),
              transition: 'width 0.3s ease'
            }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: isFormValid ? '#059669' : '#dc2626'
            }} />
            <span style={{ fontSize: '0.75rem', color: isFormValid ? '#059669' : '#dc2626', fontWeight: '500' }}>
              {isFormValid ? 'Ready to proceed' : 'Required fields missing'}
            </span>
          </div>
        </div>
      </div>

      <div style={{
        backgroundColor: '#f0f9ff',
        border: '1px solid #0ea5e9',
        borderRadius: '0.75rem',
        padding: '1rem',
        marginBottom: '2rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem'
      }}>
        <div style={{ fontSize: '1.5rem' }}>💡</div>
        <div>
          <div style={{ fontWeight: '600', color: '#0c4a6e', marginBottom: '0.25rem' }}>Smart Input System</div>
          <div style={{ color: '#075985', fontSize: '0.875rem', lineHeight: '1.4' }}>
            <strong>Required:</strong> Metal Type, Company, State (marked with *) •
            <strong>Optional:</strong> Process details for higher accuracy •
            <strong>AI-Powered:</strong> Missing values automatically predicted
          </div>
        </div>
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'center',
        marginBottom: '2rem',
        borderBottom: '1px solid #e5e7eb'
      }}>
        {[1, 2, 3].map((step) => (
          <div key={step} style={{
            display: 'flex',
            alignItems: 'center',
            padding: '0.75rem 1.5rem',
            cursor: 'pointer',
            borderBottom: currentStep === step ? '3px solid #059669' : '3px solid transparent',
            color: currentStep === step ? '#059669' : '#6b7280',
            fontWeight: currentStep === step ? '600' : '500',
            transition: 'all 0.2s'
          }}
          onClick={() => setCurrentStep(step)}
          onMouseOver={(e) => {
            if (currentStep !== step) {
              e.target.style.color = '#374151'
              e.target.style.backgroundColor = '#f9fafb'
            }
          }}
          onMouseOut={(e) => {
            if (currentStep !== step) {
              e.target.style.color = '#6b7280'
              e.target.style.backgroundColor = 'transparent'
            }
          }}>
            <span style={{
              width: '1.5rem',
              height: '1.5rem',
              borderRadius: '50%',
              backgroundColor: currentStep === step ? '#059669' : '#d1d5db',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.75rem',
              fontWeight: 'bold',
              marginRight: '0.5rem'
            }}>{step}</span>
            {step === 1 && 'Basic Info'}
            {step === 2 && 'Process Details'}
            {step === 3 && 'Advanced'}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
          {/* Left Column */}
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1f2937', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              Process Details
            </h3>

            <div style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>
                  Metal Type *
                </label>
                <button
                  type="button"
                  onClick={() => toggleHelp('metal_type')}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    color: '#6b7280',
                    padding: '0.25rem'
                  }}
                >
                  ❓
                </button>
              </div>
              {showHelp.metal_type && (
                <div style={{
                  backgroundColor: '#f0f9ff',
                  border: '1px solid #0ea5e9',
                  borderRadius: '0.375rem',
                  padding: '0.75rem',
                  fontSize: '0.75rem',
                  color: '#075985',
                  marginBottom: '0.5rem',
                  lineHeight: '1.4'
                }}>
                  {getFieldHelp('metal_type')}
                </div>
              )}
              <select
                name="metal_type"
                value={formData.metal_type}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: fieldErrors.metal_type ? '2px solid #dc2626' : '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                  backgroundColor: 'white',
                  boxShadow: fieldErrors.metal_type ? '0 0 0 3px rgba(220, 38, 38, 0.1)' : 'none'
                }}
              >
                <option value="">Select Metal Type</option>
                <option value="aluminum">Aluminum</option>
                <option value="copper">Copper</option>
                <option value="steel">Steel</option>
                <option value="iron_ore">Iron Ore</option>
                <option value="zinc">Zinc</option>
                <option value="lead">Lead</option>
              </select>
              {fieldErrors.metal_type && (
                <div style={{ color: '#dc2626', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                  {fieldErrors.metal_type}
                </div>
              )}
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
                Production Route
              </label>
              <div>
                {['Primary (Virgin Materials)', 'Secondary (Recycled)', 'Mixed Route'].map((route) => (
                  <label key={route} style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="production_route"
                      value={route}
                      checked={formData.production_route === route}
                      onChange={handleInputChange}
                      style={{ marginRight: '0.5rem' }}
                    />
                    <span style={{ fontSize: '0.875rem' }}>{route}</span>
                  </label>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>
                  Company/PSU *
                </label>
                <button
                  type="button"
                  onClick={() => toggleHelp('company_type')}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    color: '#6b7280',
                    padding: '0.25rem'
                  }}
                >
                  ❓
                </button>
              </div>
              {showHelp.company_type && (
                <div style={{
                  backgroundColor: '#f0f9ff',
                  border: '1px solid #0ea5e9',
                  borderRadius: '0.375rem',
                  padding: '0.75rem',
                  fontSize: '0.75rem',
                  color: '#075985',
                  marginBottom: '0.5rem',
                  lineHeight: '1.4'
                }}>
                  {getFieldHelp('company_type')}
                </div>
              )}
              <select
                name="company_type"
                value={formData.company_type}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: fieldErrors.company_type ? '2px solid #dc2626' : '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                  backgroundColor: 'white',
                  boxShadow: fieldErrors.company_type ? '0 0 0 3px rgba(220, 38, 38, 0.1)' : 'none'
                }}
              >
                <option value="">Select Company</option>
                <option value="NMDC">NMDC</option>
                <option value="SAIL">SAIL</option>
                <option value="Tata_Steel">Tata Steel</option>
                <option value="Coal_India">Coal India</option>
                <option value="NALCO">NALCO</option>
                <option value="HCL">HCL</option>
                <option value="HZL">HZL</option>
              </select>
              {fieldErrors.company_type && (
                <div style={{ color: '#dc2626', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                  {fieldErrors.company_type}
                </div>
              )}
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>
                  State/Location *
                </label>
                <button
                  type="button"
                  onClick={() => toggleHelp('state')}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    color: '#6b7280',
                    padding: '0.25rem'
                  }}
                >
                  ❓
                </button>
              </div>
              {showHelp.state && (
                <div style={{
                  backgroundColor: '#f0f9ff',
                  border: '1px solid #0ea5e9',
                  borderRadius: '0.375rem',
                  padding: '0.75rem',
                  fontSize: '0.75rem',
                  color: '#075985',
                  marginBottom: '0.5rem',
                  lineHeight: '1.4'
                }}>
                  {getFieldHelp('state')}
                </div>
              )}
              <select
                name="state"
                value={formData.state}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: fieldErrors.state ? '2px solid #dc2626' : '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                  backgroundColor: 'white',
                  boxShadow: fieldErrors.state ? '0 0 0 3px rgba(220, 38, 38, 0.1)' : 'none'
                }}
              >
                <option value="">Select State</option>
                <option value="Odisha">Odisha</option>
                <option value="Jharkhand">Jharkhand</option>
                <option value="Chhattisgarh">Chhattisgarh</option>
                <option value="Goa">Goa</option>
                <option value="Karnataka">Karnataka</option>
                <option value="Rajasthan">Rajasthan</option>
                <option value="Gujarat">Gujarat</option>
                <option value="Maharashtra">Maharashtra</option>
                <option value="Andhra Pradesh">Andhra Pradesh</option>
                <option value="Tamil Nadu">Tamil Nadu</option>
              </select>
              {fieldErrors.state && (
                <div style={{ color: '#dc2626', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                  {fieldErrors.state}
                </div>
              )}
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
                Renewable Energy Share (%): {(formData.renewable_share * 100).toFixed(1)}
              </label>
              <input
                type="range"
                name="renewable_share"
                min="0"
                max="1"
                step="0.01"
                value={formData.renewable_share}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  height: '6px',
                  backgroundColor: '#e5e7eb',
                  borderRadius: '3px',
                  outline: 'none'
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>
                <span>0%</span>
                <span>100%</span>
              </div>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
                Recycled Content (%): {formData.recycled_content_percent.toFixed(1)}
              </label>
              <input
                type="range"
                name="recycled_content_percent"
                min="0"
                max="100"
                step="0.1"
                value={formData.recycled_content_percent}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  height: '6px',
                  backgroundColor: '#e5e7eb',
                  borderRadius: '3px',
                  outline: 'none'
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>
                <span>0%</span>
                <span>100%</span>
              </div>
            </div>

            <h4 style={{ fontSize: '1rem', fontWeight: '600', color: '#1f2937', marginBottom: '1rem', marginTop: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              Energy Parameters
            </h4>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
                Primary Energy Source
              </label>
              <select
                name="energy_source"
                value={formData.energy_source}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                  backgroundColor: 'white'
                }}
              >
                <option value="">Select Energy Source</option>
                <option value="Grid Mix">Grid Mix</option>
                <option value="Renewable">Renewable</option>
                <option value="Coal">Coal</option>
                <option value="Natural Gas">Natural Gas</option>
                <option value="Nuclear">Nuclear</option>
                <option value="Hydroelectric">Hydroelectric</option>
              </select>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
                Energy Input (MJ/kg)
              </label>
              <input
                type="number"
                name="energy_input_mj_kg"
                value={formData.energy_input_mj_kg}
                onChange={handleInputChange}
                min="0"
                max="200"
                step="0.1"
                placeholder="Leave blank for AI prediction"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '1rem'
                }}
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
                Electricity Input (kWh/kg)
              </label>
              <input
                type="number"
                name="electricity_kwh_kg"
                value={formData.electricity_kwh_kg}
                onChange={handleInputChange}
                min="0"
                max="50"
                step="0.1"
                placeholder="Leave blank for AI prediction"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '1rem'
                }}
              />
            </div>
          </div>

          {/* Right Column */}
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1f2937', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              Transportation
            </h3>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
                Primary Transport Mode
              </label>
              <select
                name="transport_mode"
                value={formData.transport_mode}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                  backgroundColor: 'white'
                }}
              >
                <option value="">Select Transport Mode</option>
                <option value="Truck">Truck</option>
                <option value="Rail">Rail</option>
                <option value="Ship">Ship</option>
                <option value="Pipeline">Pipeline</option>
                <option value="Mixed">Mixed</option>
              </select>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
                Average Transport Distance (km)
              </label>
              <input
                type="number"
                name="transport_distance"
                value={formData.transport_distance}
                onChange={handleInputChange}
                min="0"
                max="2000"
                step="10"
                placeholder="Leave blank for AI prediction"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '1rem'
                }}
              />
            </div>

            <h4 style={{ fontSize: '1rem', fontWeight: '600', color: '#1f2937', marginBottom: '1rem', marginTop: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              End-of-Life Management
            </h4>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
                Primary End-of-Life Option
              </label>
              <select
                name="end_of_life_option"
                value={formData.end_of_life_option}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                  backgroundColor: 'white'
                }}
              >
                <option value="">Select End-of-Life Option</option>
                <option value="Recycling">Recycling</option>
                <option value="Reuse">Reuse</option>
                <option value="Landfill">Landfill</option>
                <option value="Incineration">Incineration</option>
                <option value="Mixed">Mixed</option>
              </select>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
                End-of-Life Recycling Rate (%): {formData.end_of_life_recycling_rate.toFixed(1)}
              </label>
              <input
                type="range"
                name="end_of_life_recycling_rate"
                min="0"
                max="100"
                step="1"
                value={formData.end_of_life_recycling_rate}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  height: '6px',
                  backgroundColor: '#e5e7eb',
                  borderRadius: '3px',
                  outline: 'none'
                }}
              />
            </div>

            <h4 style={{ fontSize: '1rem', fontWeight: '600', color: '#1f2937', marginBottom: '1rem', marginTop: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              🌍 Context
            </h4>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
                Production Location
              </label>
              <select
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                  backgroundColor: 'white'
                }}
              >
                <option value="">Select Location</option>
                <option value="India">India</option>
                <option value="China">China</option>
                <option value="USA">USA</option>
                <option value="Germany">Germany</option>
                <option value="Japan">Japan</option>
                <option value="Brazil">Brazil</option>
                <option value="Australia">Australia</option>
              </select>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
                Company Size
              </label>
              <select
                name="company_size"
                value={formData.company_size}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                  backgroundColor: 'white'
                }}
              >
                <option value="">Select Company Size</option>
                <option value="Small">Small</option>
                <option value="Medium">Medium</option>
                <option value="Large">Large</option>
                <option value="Multi-national">Multi-national</option>
              </select>
            </div>
          </div>
        </div>

        {/* Advanced Parameters (Collapsible) */}
        <details style={{ marginBottom: '2rem' }}>
          <summary style={{ fontSize: '1.125rem', fontWeight: '600', color: '#1f2937', cursor: 'pointer', padding: '1rem', backgroundColor: '#f9fafb', borderRadius: '0.5rem', border: '1px solid #e5e7eb' }}>
            Advanced Parameters (Optional)
          </summary>
          <div style={{ padding: '1rem', border: '1px solid #e5e7eb', borderTop: 'none', borderRadius: '0 0 0.5rem 0.5rem', backgroundColor: '#fafafa' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
                  Water Usage (L/kg)
                </label>
                <input
                  type="number"
                  name="water_usage_l_kg"
                  value={formData.water_usage_l_kg}
                  onChange={handleInputChange}
                  min="0"
                  max="500"
                  step="1"
                  placeholder="Leave blank for AI prediction"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.5rem',
                    fontSize: '1rem'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
                  Direct CO₂ Emissions (kg CO₂/kg)
                </label>
                <input
                  type="number"
                  name="co2_emissions_kg_kg"
                  value={formData.co2_emissions_kg_kg}
                  onChange={handleInputChange}
                  min="0"
                  max="50"
                  step="0.1"
                  placeholder="Leave blank for AI prediction"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.5rem',
                    fontSize: '1rem'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
                  Resource Efficiency (0-1): {formData.resource_efficiency.toFixed(2)}
                </label>
                <input
                  type="range"
                  name="resource_efficiency"
                  min="0"
                  max="1"
                  step="0.01"
                  value={formData.resource_efficiency}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    height: '6px',
                    backgroundColor: '#e5e7eb',
                    borderRadius: '3px',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
                  Reuse Potential (0-1): {formData.reuse_potential.toFixed(2)}
                </label>
                <input
                  type="range"
                  name="reuse_potential"
                  min="0"
                  max="1"
                  step="0.01"
                  value={formData.reuse_potential}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    height: '6px',
                    backgroundColor: '#e5e7eb',
                    borderRadius: '3px',
                    outline: 'none'
                  }}
                />
              </div>
            </div>
          </div>
        </details>

        {/* Submit Button */}
        <div style={{ textAlign: 'center' }}>
          <button
            type="submit"
            disabled={loading || !isFormValid}
            style={{
              backgroundColor: loading ? '#9ca3af' : (isFormValid ? '#059669' : '#dc2626'),
              color: 'white',
              padding: '1rem 2rem',
              fontSize: '1rem',
              fontWeight: '600',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: loading || !isFormValid ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              margin: '0 auto',
              transform: isFormValid ? 'scale(1.05)' : 'scale(1)',
              boxShadow: isFormValid ? '0 4px 12px rgba(0, 0, 0, 0.15)' : '0 2px 4px rgba(0, 0, 0, 0.1)',
              opacity: isFormValid ? 1 : 0.7
            }}
            onMouseOver={(e) => {
              if (!loading) e.target.style.backgroundColor = '#047857'
            }}
            onMouseOut={(e) => {
              if (!loading) e.target.style.backgroundColor = '#059669'
            }}
          >
            {loading ? (
              <>
                <div style={{
                  width: '1rem',
                  height: '1rem',
                  border: '2px solid #ffffff',
                  borderTop: '2px solid transparent',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite'
                }} />
                Processing...
              </>
            ) : (
              <>
                {isFormValid ? '🚀 Start AI Analysis' : '⚠️ Complete Required Fields'}
              </>
            )}
          </button>

          {!isFormValid && (
            <div style={{
              marginTop: '1rem',
              fontSize: '0.875rem',
              color: '#dc2626',
              textAlign: 'center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem'
            }}>
              ⚠️ Please fill all required fields (marked with *) to proceed
            </div>
          )}
        </div>
      </form>

      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        input[type="range"] {
          -webkit-appearance: none;
          appearance: none;
        }

        input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #059669;
          cursor: pointer;
        }

        input[type="range"]::-moz-range-thumb {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #059669;
          cursor: pointer;
          border: none;
        }

        details summary::-webkit-details-marker {
          display: none;
        }

        details summary::before {
          content: "▶";
          margin-right: 0.5rem;
          transition: transform 0.2s;
        }

        details[open] summary::before {
          transform: rotate(90deg);
        }
      `}</style>
    </div>
  )
}

export default EnhancedInputForm