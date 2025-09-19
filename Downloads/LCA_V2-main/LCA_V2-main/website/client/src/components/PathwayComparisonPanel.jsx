import React, { useState, useEffect } from 'react'
import Plot from 'react-plotly.js'

const PathwayComparisonPanel = ({ originalPredictions, formData, onSaveOptimizedScenario }) => {
  const [whatIfParams, setWhatIfParams] = useState({
    recycled_content: formData?.recycled_content || 20,
    energy_efficiency_factor: 1.0,
    transport_efficiency: 1.0,
    renewable_energy: 20,
    recycling_rate: 70,
    process_efficiency: 1.0
  })

  const [modifiedPredictions, setModifiedPredictions] = useState(null)

  useEffect(() => {
    if (originalPredictions) {
      calculateModifiedPredictions()
    }
  }, [whatIfParams, originalPredictions])

  const calculateModifiedPredictions = () => {
    if (!originalPredictions) return

    const modified = { ...originalPredictions }

    // Recycled content effect
    const recycledFactor = whatIfParams.recycled_content / Math.max(1, formData?.recycled_content || 20)
    modified.co2_emissions_kg_kg = originalPredictions.co2_emissions_kg_kg * (1.2 - 0.2 * recycledFactor)
    modified.energy_input_mj_kg = originalPredictions.energy_input_mj_kg * (1.1 - 0.1 * recycledFactor)

    // Energy efficiency effect
    modified.energy_input_mj_kg *= whatIfParams.energy_efficiency_factor
    modified.electricity_kwh_kg *= whatIfParams.energy_efficiency_factor
    modified.co2_emissions_kg_kg *= whatIfParams.energy_efficiency_factor

    // Renewable energy effect
    const renewableFactor = 1 - (whatIfParams.renewable_energy / 100) * 0.8
    modified.co2_emissions_kg_kg *= renewableFactor

    // Transport efficiency effect
    modified.co2_emissions_kg_kg *= (0.9 + 0.1 * whatIfParams.transport_efficiency)

    // Process efficiency effect
    const processEfficiencyFactor = (2 - whatIfParams.process_efficiency)
    modified.energy_input_mj_kg *= processEfficiencyFactor
    modified.water_usage_l_kg *= processEfficiencyFactor
    modified.cost_inr_kg *= processEfficiencyFactor

    // Update circularity indicators
    modified.recycled_content_percent = whatIfParams.recycled_content
    modified.end_of_life_recycling_rate = whatIfParams.recycling_rate / 100

    setModifiedPredictions(modified)
  }

  const handleParamChange = (param, value) => {
    setWhatIfParams(prev => ({
      ...prev,
      [param]: parseFloat(value)
    }))
  }

  const createPathwayComparison = () => {
    if (!originalPredictions || !modifiedPredictions) return null

    const categories = ['CO₂ Emissions', 'Energy Use', 'Water Usage', 'Cost', 'Recycling Rate']
    const originalValues = [
      originalPredictions.co2_emissions_kg_kg,
      originalPredictions.energy_input_mj_kg,
      originalPredictions.water_usage_l_kg,
      originalPredictions.cost_inr_kg,
      (originalPredictions.end_of_life_recycling_rate || 0.3) * 100
    ]
    const modifiedValues = [
      modifiedPredictions.co2_emissions_kg_kg,
      modifiedPredictions.energy_input_mj_kg,
      modifiedPredictions.water_usage_l_kg,
      modifiedPredictions.cost_inr_kg,
      (modifiedPredictions.end_of_life_recycling_rate || 0.3) * 100
    ]

    const data = [
      {
        x: categories,
        y: originalValues,
        name: 'Current Scenario',
        type: 'bar',
        marker: { color: '#FF6B6B' }
      },
      {
        x: categories,
        y: modifiedValues,
        name: 'Optimized Scenario',
        type: 'bar',
        marker: { color: '#4ECDC4' }
      }
    ]

    const layout = {
      barmode: 'group',
      title: { text: 'Current vs Optimized Pathway Comparison', font: { size: 18 } },
      xaxis: { title: 'Impact Categories' },
      yaxis: { title: 'Impact Values' },
      height: 400,
      margin: { l: 60, r: 60, b: 80, t: 80 }
    }

    return <Plot data={data} layout={layout} style={{ width: '100%', height: '400px' }} />
  }

  const getChangePercentage = (original, modified) => {
    if (!original || original === 0) return 0
    return ((modified - original) / original) * 100
  }

  const getChangeColor = (change) => {
    if (change < -10) return '#059669' // Green for significant improvement
    if (change < 0) return '#10b981' // Light green for improvement
    if (change > 10) return '#dc2626' // Red for significant increase
    return '#6b7280' // Gray for minimal change
  }

  const generateRecommendations = () => {
    const recommendations = []

    if (!modifiedPredictions || !originalPredictions) return recommendations

    const co2Change = getChangePercentage(originalPredictions.co2_emissions_kg_kg, modifiedPredictions.co2_emissions_kg_kg)
    const energyChange = getChangePercentage(originalPredictions.energy_input_mj_kg, modifiedPredictions.energy_input_mj_kg)

    if (co2Change < -10) {
      recommendations.push({ type: 'success', text: 'Excellent CO₂ reduction achieved!' })
    } else if (co2Change > 10) {
      recommendations.push({ type: 'warning', text: 'Consider reducing energy intensity or increasing renewable energy' })
    }

    if (energyChange < -15) {
      recommendations.push({ type: 'success', text: 'Significant energy savings identified!' })
    } else if (energyChange > 15) {
      recommendations.push({ type: 'warning', text: 'Review process efficiency parameters' })
    }

    if (whatIfParams.recycled_content > 70) {
      recommendations.push({ type: 'success', text: 'High recycled content promotes circular economy' })
    } else {
      recommendations.push({ type: 'info', text: 'Consider increasing recycled content for better sustainability' })
    }

    if (whatIfParams.renewable_energy > 50) {
      recommendations.push({ type: 'success', text: 'Good renewable energy integration' })
    } else {
      recommendations.push({ type: 'info', text: 'Increase renewable energy share for lower carbon footprint' })
    }

    return recommendations
  }

  const WhatIfSlider = ({ label, param, min, max, step = 1, unit = '', help = '' }) => (
    <div style={{ marginBottom: '1.5rem' }}>
      <label style={{
        display: 'block',
        fontSize: '0.875rem',
        fontWeight: '500',
        color: '#374151',
        marginBottom: '0.5rem'
      }}>
        {label}: {whatIfParams[param]}{unit}
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={whatIfParams[param]}
        onChange={(e) => handleParamChange(param, e.target.value)}
        style={{
          width: '100%',
          height: '6px',
          backgroundColor: '#e5e7eb',
          borderRadius: '3px',
          outline: 'none',
          cursor: 'pointer'
        }}
      />
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '0.75rem',
        color: '#6b7280',
        marginTop: '0.25rem'
      }}>
        <span>{min}{unit}</span>
        <span>{max}{unit}</span>
      </div>
      {help && (
        <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem', margin: 0 }}>
          {help}
        </p>
      )}
    </div>
  )

  if (!originalPredictions) {
    return (
      <div style={{
        padding: '3rem',
        textAlign: 'center',
        backgroundColor: '#fef3c7',
        borderRadius: '0.75rem',
        border: '1px solid #f59e0b'
      }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}></div>
        <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#92400e' }}>
          No Prediction Data Available
        </h3>
        <p style={{ color: '#92400e' }}>
          Please run AI prediction first to use pathway comparison.
        </p>
      </div>
    )
  }

  return (
    <div style={{ padding: '2rem', backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '0.5rem' }}>
          ⚖️ Pathway Optimization & Scenario Comparison
        </h2>
        <p style={{ fontSize: '1rem', color: '#6b7280', marginBottom: '1rem' }}>
          Explore different scenarios by adjusting parameters below. See how changes impact your environmental footprint in real-time.
        </p>

        {/* Quick Action Buttons */}
        <div style={{
          display: 'flex',
          gap: '0.75rem',
          marginBottom: '1.5rem',
          flexWrap: 'wrap'
        }}>
          <button
            onClick={() => setWhatIfParams({
              recycled_content: 80,
              energy_efficiency_factor: 0.8,
              transport_efficiency: 1.2,
              renewable_energy: 90,
              recycling_rate: 90,
              process_efficiency: 1.3
            })}
            style={{
              backgroundColor: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              padding: '0.5rem 1rem',
              fontSize: '0.875rem',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#059669'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#10b981'}
          >
            🌱 Best Practice Scenario
          </button>
          <button
            onClick={() => setWhatIfParams({
              recycled_content: formData?.recycled_content || 20,
              energy_efficiency_factor: 1.0,
              transport_efficiency: 1.0,
              renewable_energy: 20,
              recycling_rate: 70,
              process_efficiency: 1.0
            })}
            style={{
              backgroundColor: '#6b7280',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              padding: '0.5rem 1rem',
              fontSize: '0.875rem',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#4b5563'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#6b7280'}
          >
            🔄 Reset to Current
          </button>
        </div>
      </div>

      {/* What-If Controls */}
      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1f2937', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          🎛️ Optimization Controls
        </h3>
        <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>
          Use the sliders below to explore different scenarios and see real-time impact on your environmental footprint:
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          <div>
            <WhatIfSlider
              label="Recycled Content"
              param="recycled_content"
              min={0}
              max={100}
              step={1}
              unit="%"
              help="Percentage of recycled materials in input"
            />
            <WhatIfSlider
              label="Energy Efficiency Factor"
              param="energy_efficiency_factor"
              min={0.5}
              max={1.5}
              step={0.1}
              help="1.0 = baseline, <1.0 = more efficient, >1.0 = less efficient"
            />
            <WhatIfSlider
              label="Transport Efficiency"
              param="transport_efficiency"
              min={0.7}
              max={1.3}
              step={0.1}
              help="1.0 = baseline efficiency"
            />
          </div>

          <div>
            <WhatIfSlider
              label="Renewable Energy"
              param="renewable_energy"
              min={0}
              max={100}
              step={5}
              unit="%"
              help="Percentage of energy from renewable sources"
            />
            <WhatIfSlider
              label="End-of-Life Recycling"
              param="recycling_rate"
              min={30}
              max={95}
              step={5}
              unit="%"
              help="Expected recycling rate at product end-of-life"
            />
            <WhatIfSlider
              label="Process Efficiency"
              param="process_efficiency"
              min={0.8}
              max={1.2}
              step={0.05}
              help="1.0 = baseline, >1.0 = more efficient"
            />
          </div>
        </div>
      </div>

      {/* Real-time Comparison Chart */}
      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1f2937', marginBottom: '1rem' }}>
          Real-Time Comparison
        </h3>
        <div style={{
          border: '1px solid #e5e7eb',
          borderRadius: '0.75rem',
          padding: '1rem',
          backgroundColor: '#fafafa'
        }}>
          {createPathwayComparison()}
        </div>
      </div>

      {/* Impact Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
        <div>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#1f2937', marginBottom: '1rem' }}>
            📉 Current Scenario
          </h3>
          <div style={{ space: '0.75rem' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '0.75rem',
              backgroundColor: '#f3f4f6',
              borderRadius: '0.5rem',
              marginBottom: '0.5rem'
            }}>
              <span style={{ fontWeight: '500' }}>CO₂ Emissions:</span>
              <span>{(originalPredictions.co2_emissions_kg_kg || 0).toFixed(2)} kg CO₂/kg</span>
            </div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '0.75rem',
              backgroundColor: '#f3f4f6',
              borderRadius: '0.5rem',
              marginBottom: '0.5rem'
            }}>
              <span style={{ fontWeight: '500' }}>Energy Input:</span>
              <span>{(originalPredictions.energy_input_mj_kg || 0).toFixed(2)} MJ/kg</span>
            </div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '0.75rem',
              backgroundColor: '#f3f4f6',
              borderRadius: '0.5rem'
            }}>
              <span style={{ fontWeight: '500' }}>Cost:</span>
              <span>₹{(originalPredictions.cost_inr_kg || 0).toFixed(2)}/kg</span>
            </div>
          </div>
        </div>

        <div>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#1f2937', marginBottom: '1rem' }}>
            Modified Scenario
          </h3>
          {modifiedPredictions && (
            <div style={{ space: '0.75rem' }}>
              {[
                {
                  label: 'CO₂ Emissions',
                  value: modifiedPredictions.co2_emissions_kg_kg,
                  unit: 'kg CO₂/kg',
                  original: originalPredictions.co2_emissions_kg_kg
                },
                {
                  label: 'Energy Input',
                  value: modifiedPredictions.energy_input_mj_kg,
                  unit: 'MJ/kg',
                  original: originalPredictions.energy_input_mj_kg
                },
                {
                  label: 'Cost',
                  value: modifiedPredictions.cost_inr_kg,
                  unit: '₹/kg',
                  original: originalPredictions.cost_inr_kg
                }
              ].map((item, index) => {
                const change = getChangePercentage(item.original, item.value)
                return (
                  <div key={index} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.75rem',
                    backgroundColor: '#f3f4f6',
                    borderRadius: '0.5rem',
                    marginBottom: '0.5rem'
                  }}>
                    <span style={{ fontWeight: '500' }}>{item.label}:</span>
                    <div style={{ textAlign: 'right' }}>
                      <div>{item.value.toFixed(2)} {item.unit}</div>
                      <div style={{
                        fontSize: '0.75rem',
                        color: getChangeColor(change),
                        fontWeight: '600'
                      }}>
                        {change > 0 ? '+' : ''}{change.toFixed(1)}%
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recommendations */}
      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1f2937', marginBottom: '1rem' }}>
          Optimization Recommendations
        </h3>
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          {generateRecommendations().map((rec, index) => (
            <div key={index} style={{
              padding: '1rem',
              borderRadius: '0.5rem',
              border: '1px solid',
              backgroundColor:
                rec.type === 'success' ? '#dcfce7' :
                rec.type === 'warning' ? '#fed7aa' :
                '#e0f2fe',
              borderColor:
                rec.type === 'success' ? '#16a34a' :
                rec.type === 'warning' ? '#ea580c' :
                '#0284c7',
              color:
                rec.type === 'success' ? '#166534' :
                rec.type === 'warning' ? '#9a3412' :
                '#0c4a6e'
            }}>
              {rec.text}
            </div>
          ))}
        </div>
      </div>

      {/* Save Optimized Scenario */}
      <div style={{ textAlign: 'center' }}>
        <button
          onClick={() => {
            if (modifiedPredictions) {
              const optimizedData = {
                predictions: modifiedPredictions,
                parameters: whatIfParams,
                timestamp: new Date().toISOString()
              }
              onSaveOptimizedScenario(optimizedData)
            }
          }}
          style={{
            backgroundColor: '#059669',
            color: 'white',
            padding: '1rem 2rem',
            fontSize: '1rem',
            fontWeight: '600',
            border: 'none',
            borderRadius: '0.5rem',
            cursor: 'pointer',
            transition: 'background-color 0.2s',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            margin: '0 auto'
          }}
          onMouseOver={(e) => e.target.style.backgroundColor = '#047857'}
          onMouseOut={(e) => e.target.style.backgroundColor = '#059669'}
        >
          💾 Save Optimized Scenario
        </button>
      </div>

      <style jsx>{`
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
      `}</style>
    </div>
  )
}

export default PathwayComparisonPanel