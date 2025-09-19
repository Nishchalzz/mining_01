import React, { useState, useEffect } from 'react'
import axios from 'axios'

const AIPredictionPanel = ({ formData, onPredictionComplete }) => {
  const [predictions, setPredictions] = useState(null)
  const [confidences, setConfidences] = useState(null)
  const [loading, setLoading] = useState(false)
  const [modelInfo, setModelInfo] = useState({
    version: '2.0',
    accuracy: '87%',
    trainingData: '13,000+ records',
    processingTime: '< 1s'
  })

  const runAIPrediction = async () => {
    if (!formData || Object.keys(formData).length === 0) {
      alert('Please fill the input form first!')
      return
    }

    setLoading(true)
    try {
      // Try to call the backend first
      const response = await axios.post('/api/lca/predict', formData)

      if (response.data.predictions && response.data.confidence_scores) {
        setPredictions(response.data.predictions)
        setConfidences(response.data.confidence_scores)
        onPredictionComplete(response.data.predictions, response.data.confidence_scores)
      } else {
        throw new Error('Invalid response structure')
      }
    } catch (error) {
      console.error('Backend prediction failed:', error)
      alert('Backend connection failed. Please ensure FastAPI server is running on port 8001.')
      setPredictions(null)
      setConfidences(null)
    } finally {
      setLoading(false)
    }
  }


  const getConfidenceColor = (confidence) => {
    if (confidence > 0.85) return '#059669'
    if (confidence > 0.65) return '#d97706'
    return '#dc2626'
  }

  const getConfidenceText = (confidence) => {
    if (confidence > 0.85) return 'Excellent'
    if (confidence > 0.65) return 'Good'
    return 'Fair'
  }

  const MetricCard = ({ title, value, unit, confidence, icon }) => (
    <div style={{
      backgroundColor: 'white',
      padding: '1.5rem',
      borderRadius: '0.75rem',
      border: '1px solid #e5e7eb',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
      transition: 'transform 0.2s, box-shadow 0.2s'
    }}
    onMouseOver={(e) => {
      e.currentTarget.style.transform = 'translateY(-2px)'
      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)'
    }}
    onMouseOut={(e) => {
      e.currentTarget.style.transform = 'translateY(0px)'
      e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)'
    }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <div style={{ fontSize: '2rem' }}>{icon}</div>
        <div style={{
          backgroundColor: getConfidenceColor(confidence) + '20',
          color: getConfidenceColor(confidence),
          padding: '0.25rem 0.5rem',
          borderRadius: '0.5rem',
          fontSize: '0.75rem',
          fontWeight: '600'
        }}>
          {(confidence * 100).toFixed(0)}%
        </div>
      </div>
      <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '0.5rem' }}>
        {typeof value === 'number' ? value.toFixed(2) : value}
      </div>
      <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>
        {unit}
      </div>
      <div style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
        {title}
      </div>
      <div style={{ width: '100%', height: '4px', backgroundColor: '#e5e7eb', borderRadius: '2px', overflow: 'hidden' }}>
        <div style={{
          width: `${confidence * 100}%`,
          height: '100%',
          backgroundColor: getConfidenceColor(confidence),
          transition: 'width 0.3s ease'
        }} />
      </div>
    </div>
  )

  if (!formData || Object.keys(formData).length === 0) {
    return (
      <div style={{
        padding: '3rem',
        textAlign: 'center',
        backgroundColor: '#fef3c7',
        borderRadius: '0.75rem',
        border: '1px solid #f59e0b'
      }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
        <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#92400e', marginBottom: '0.5rem' }}>
          No Input Data Available
        </h3>
        <p style={{ color: '#92400e' }}>
          Please fill the input form first to run AI predictions.
        </p>
      </div>
    )
  }

  return (
    <div style={{ padding: '2rem', backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>
          🤖 AI-Powered Data Prediction
        </h2>
        <button
          onClick={runAIPrediction}
          disabled={loading}
          style={{
            backgroundColor: loading ? '#9ca3af' : '#059669',
            color: 'white',
            padding: '1rem 1.5rem',
            fontSize: '1rem',
            fontWeight: '600',
            border: 'none',
            borderRadius: '0.5rem',
            cursor: loading ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            transition: 'background-color 0.2s'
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
              Predicting...
            </>
          ) : (
            <>
              🔮 Predict Missing Values
            </>
          )}
        </button>
      </div>

      {!predictions && !loading && (
        <div style={{
          textAlign: 'center',
          padding: '3rem',
          backgroundColor: '#f9fafb',
          borderRadius: '0.75rem',
          border: '2px dashed #d1d5db'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎯</div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
            Ready for AI Prediction
          </h3>
          <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>
            Click "Predict Missing Values" to generate AI-powered estimates for your process parameters.
          </p>
          <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
            <strong>Current Input Summary:</strong><br />
            Metal: {formData.metal_type || 'Not specified'} |
            Company: {formData.company_type || 'Not specified'} |
            State: {formData.state || 'Not specified'} |
            Recycled Content: {formData.recycled_content_percent}% |
            Renewable Share: {(formData.renewable_share * 100).toFixed(1)}%
          </div>
        </div>
      )}

      {predictions && confidences && (
        <>
          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1f2937', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              🌍 Environmental Indicators
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
              <MetricCard
                title="CO₂ Emissions"
                value={predictions.co2_emissions_kg_kg}
                unit="kg CO₂/kg"
                confidence={confidences.co2_emissions_kg_kg}
                icon="🌡️"
              />
              <MetricCard
                title="Energy Input"
                value={predictions.energy_input_mj_kg}
                unit="MJ/kg"
                confidence={confidences.energy_input_mj_kg}
                icon="⚡"
              />
              <MetricCard
                title="Water Usage"
                value={predictions.water_usage_l_kg}
                unit="L/kg"
                confidence={confidences.water_usage_l_kg}
                icon="💧"
              />
              <MetricCard
                title="Cost"
                value={predictions.cost_inr_kg}
                unit="₹/kg"
                confidence={confidences.cost_inr_kg}
                icon="💰"
              />
            </div>
          </div>

          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1f2937', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              ♻️ Circularity Indicators
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
              <MetricCard
                title="Recycled Content"
                value={predictions.recycled_content_percent}
                unit="%"
                confidence={confidences.recycled_content_percent}
                icon="♻️"
              />
              <MetricCard
                title="Resource Efficiency"
                value={predictions.resource_efficiency}
                unit="ratio"
                confidence={confidences.resource_efficiency}
                icon="🔄"
              />
              <MetricCard
                title="Reuse Potential"
                value={predictions.reuse_potential}
                unit="ratio"
                confidence={confidences.reuse_potential}
                icon="🔃"
              />
              <MetricCard
                title="End-of-Life Recycling"
                value={(predictions.end_of_life_recycling_rate * 100)}
                unit="%"
                confidence={confidences.end_of_life_recycling_rate}
                icon="🏭"
              />
            </div>
          </div>

          {/* Overall Confidence Score */}
          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1f2937', marginBottom: '1rem' }}>
              📊 Overall Prediction Quality
            </h3>
            {(() => {
              const avgConfidence = Object.values(confidences).reduce((a, b) => a + b, 0) / Object.values(confidences).length
              return (
                <div style={{
                  textAlign: 'center',
                  padding: '2rem',
                  borderRadius: '0.75rem',
                  backgroundColor: getConfidenceColor(avgConfidence) + '20',
                  border: `2px solid ${getConfidenceColor(avgConfidence)}40`
                }}>
                  <div style={{
                    fontSize: '3rem',
                    fontWeight: 'bold',
                    color: getConfidenceColor(avgConfidence),
                    marginBottom: '0.5rem'
                  }}>
                    {(avgConfidence * 100).toFixed(1)}%
                  </div>
                  <div style={{
                    fontSize: '1.125rem',
                    fontWeight: '600',
                    color: getConfidenceColor(avgConfidence),
                    marginBottom: '0.5rem'
                  }}>
                    {getConfidenceText(avgConfidence)} Prediction Quality
                  </div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                    Based on {modelInfo.trainingData} from Indian PSU data
                  </div>
                </div>
              )
            })()}
          </div>

          {/* Model Information */}
          <details style={{ marginBottom: '2rem' }}>
            <summary style={{
              fontSize: '1.125rem',
              fontWeight: '600',
              color: '#1f2937',
              cursor: 'pointer',
              padding: '1rem',
              backgroundColor: '#f9fafb',
              borderRadius: '0.5rem',
              border: '1px solid #e5e7eb'
            }}>
              🔬 Prediction Methodology & Model Info
            </summary>
            <div style={{
              padding: '1.5rem',
              border: '1px solid #e5e7eb',
              borderTop: 'none',
              borderRadius: '0 0 0.5rem 0.5rem',
              backgroundColor: 'white'
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#f3f4f6', borderRadius: '0.5rem' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#059669' }}>{modelInfo.version}</div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Model Version</div>
                </div>
                <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#f3f4f6', borderRadius: '0.5rem' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#059669' }}>{modelInfo.accuracy}</div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>R² Score</div>
                </div>
                <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#f3f4f6', borderRadius: '0.5rem' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#059669' }}>{modelInfo.trainingData}</div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Training Data</div>
                </div>
                <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#f3f4f6', borderRadius: '0.5rem' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#059669' }}>{modelInfo.processingTime}</div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Processing Time</div>
                </div>
              </div>

              <div style={{ fontSize: '0.875rem', color: '#374151', lineHeight: '1.6' }}>
                <h4 style={{ fontWeight: '600', marginBottom: '0.75rem' }}>Model Architecture:</h4>
                <ul style={{ marginBottom: '1rem', paddingLeft: '1.5rem' }}>
                  <li>Primary Model: XGBoost Regressor with 100 estimators</li>
                  <li>Confidence Model: Random Forest for uncertainty estimation</li>
                  <li>Feature Engineering: Advanced categorical encoding and scaling</li>
                  <li>Training Data: Real industry records from Indian PSUs</li>
                </ul>

                <h4 style={{ fontWeight: '600', marginBottom: '0.75rem' }}>Confidence Calculation:</h4>
                <ul style={{ marginBottom: '1rem', paddingLeft: '1.5rem' }}>
                  <li>Ensemble variance analysis between multiple models</li>
                  <li>Cross-validation performance metrics</li>
                  <li>Feature importance weighting</li>
                  <li>Domain knowledge constraints</li>
                </ul>

                <h4 style={{ fontWeight: '600', marginBottom: '0.75rem' }}>Prediction Reliability:</h4>
                <ul style={{ paddingLeft: '1.5rem' }}>
                  <li><strong>High (&gt;80%):</strong> Use predictions confidently</li>
                  <li><strong>Medium (60-80%):</strong> Verify with domain experts</li>
                  <li><strong>Low (&lt;60%):</strong> Collect additional data or use conservative estimates</li>
                </ul>
              </div>
            </div>
          </details>
        </>
      )}

      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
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

export default AIPredictionPanel