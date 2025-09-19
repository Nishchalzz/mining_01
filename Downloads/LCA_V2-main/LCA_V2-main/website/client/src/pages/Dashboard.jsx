import React, { useState, useEffect } from 'react'
import axios from 'axios'
import EnhancedInputForm from '../components/EnhancedInputForm'
import AIPredictionPanel from '../components/AIPredictionPanel'
import EnhancedVisualizationDashboard from '../components/EnhancedVisualizationDashboard'
import PathwayComparisonPanel from '../components/PathwayComparisonPanel'
import LCAReportPanel from '../components/LCAReportPanel'
import LCACharts from '../components/LCACharts'
import SankeyDiagram, { generateSankeyData } from '../components/SankeyDiagram'
import BlockchainVerificationPanel from '../components/BlockchainVerificationPanel'

const Dashboard = () => {
  const [lcaData, setLcaData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({})
  const [predictions, setPredictions] = useState(null)
  const [confidences, setConfidences] = useState(null)
  const [optimizedScenario, setOptimizedScenario] = useState(null)
  const [activeTab, setActiveTab] = useState('input')

  const handleFormSubmit = (data) => {
    setFormData(data)
    setActiveTab('prediction')
  }

  const handlePredictionComplete = (predictionData, confidenceData) => {
    setPredictions(predictionData)
    setConfidences(confidenceData)
    // Stay on prediction tab to show results instead of auto-switching to visualizations
  }

  const handleSaveOptimizedScenario = (data) => {
    setOptimizedScenario(data)
    alert('Optimized scenario saved successfully!')
  }

  const runLCAAnalysis = async () => {
    setLoading(true)
    try {
      const response = await axios.post('/api/lca/predict', formData)
      setLcaData(response.data)
    } catch (error) {
      console.error('Error running LCA analysis:', error)
      // Demo data for when backend is not connected
      setLcaData({
        results: {
          carbonFootprint: Math.round(formData.quantity * 2.5 + formData.energy * 0.5 + formData.transportation * 0.1),
          energyUsage: Math.round(formData.quantity * 1.2 + formData.energy),
          waterUsage: Math.round(formData.quantity * 0.8),
          circularityScore: Math.round(40 + Math.random() * 40)
        },
        recommendations: [
          'Consider using recycled materials to reduce carbon footprint',
          'Implement renewable energy sources',
          'Optimize transportation routes',
          'Design for circularity and end-of-life recycling'
        ]
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // Auto-run analysis when component mounts
    runLCAAnalysis()
  }, [])

  const tabs = [
    { key: 'input', label: 'Input Form', icon: '📝', description: 'Enter process parameters' },
    { key: 'prediction', label: 'AI Prediction', icon: '🤖', description: 'AI-powered analysis' },
    { key: 'blockchain', label: 'Blockchain Verification', icon: '🔗', description: 'Verify on blockchain & issue credits' },
    { key: 'visualizations', label: 'Visualizations', icon: '📊', description: 'Data visualization' },
    { key: 'comparison', label: 'Pathway Comparison', icon: '⚖️', description: 'Compare scenarios' },
    { key: 'reports', label: 'Reports', icon: '📄', description: 'Generate reports' }
  ]

  return (
    <div style={{ minHeight: '80vh', padding: '2rem 0' }}>
      <div className="container">
        <h1 className="text-4xl mb-8 text-center" style={{ fontWeight: 'bold' }}>
          Enhanced AI-LCA Platform
        </h1>
        <p className="text-xl mb-8 text-center" style={{ color: '#6b7280', maxWidth: '800px', margin: '0 auto 2rem auto' }}>
          Metallurgy & Mining - Production Ready System with Advanced AI/ML Features
        </p>

        {/* Tab Navigation */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          marginBottom: '2rem',
          overflowX: 'auto',
          padding: '0 1rem'
        }}>
          <div style={{
            display: 'flex',
            backgroundColor: '#f8fafc',
            borderRadius: '1rem',
            padding: '0.5rem',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            border: '1px solid #e2e8f0'
          }}>
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                style={{
                  position: 'relative',
                  padding: '1rem 1.5rem',
                  border: 'none',
                  backgroundColor: activeTab === tab.key ? '#059669' : 'transparent',
                  color: activeTab === tab.key ? 'white' : '#64748b',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: activeTab === tab.key ? '600' : '500',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.25rem',
                  borderRadius: '0.75rem',
                  whiteSpace: 'nowrap',
                  minWidth: '120px',
                  textAlign: 'center',
                  boxShadow: activeTab === tab.key ? '0 4px 8px rgba(5, 150, 105, 0.3)' : 'none',
                  transform: activeTab === tab.key ? 'translateY(-2px)' : 'translateY(0)'
                }}
                onMouseOver={(e) => {
                  if (activeTab !== tab.key) {
                    e.currentTarget.style.backgroundColor = '#e2e8f0'
                    e.currentTarget.style.color = '#475569'
                    e.currentTarget.style.transform = 'translateY(-1px)'
                  }
                }}
                onMouseOut={(e) => {
                  if (activeTab !== tab.key) {
                    e.currentTarget.style.backgroundColor = 'transparent'
                    e.currentTarget.style.color = '#64748b'
                    e.currentTarget.style.transform = 'translateY(0)'
                  }
                }}
              >
                <span style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{tab.icon}</span>
                <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>{tab.label}</span>
                <span style={{
                  fontSize: '0.6rem',
                  opacity: 0.8,
                  color: activeTab === tab.key ? 'rgba(255,255,255,0.8)' : '#94a3b8'
                }}>
                  {tab.description}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div style={{ marginTop: '2rem' }}>
          {activeTab === 'input' && (
            <EnhancedInputForm
              onFormSubmit={handleFormSubmit}
              loading={loading}
            />
          )}

          {activeTab === 'prediction' && (
            <AIPredictionPanel
              formData={formData}
              onPredictionComplete={handlePredictionComplete}
            />
          )}

          {activeTab === 'blockchain' && (
            <BlockchainVerificationPanel
              formData={formData}
              predictions={predictions}
            />
          )}

          {activeTab === 'visualizations' && (
            <EnhancedVisualizationDashboard
              predictions={predictions}
              formData={formData}
            />
          )}

          {activeTab === 'comparison' && (
            <PathwayComparisonPanel
              originalPredictions={predictions}
              formData={formData}
              onSaveOptimizedScenario={handleSaveOptimizedScenario}
            />
          )}

          {activeTab === 'reports' && (
            <LCAReportPanel
              formData={formData}
              predictions={predictions}
              confidences={confidences}
            />
          )}
        </div>

        {/* Legacy visualization for backward compatibility */}
        {lcaData && activeTab === 'visualizations' && (
          <div style={{ marginTop: '2rem' }}>
            <LCACharts
              results={lcaData.predictions || lcaData.results}
              impactCategories={lcaData.impactCategories}
            />

            <SankeyDiagram
              data={generateSankeyData(lcaData.predictions || lcaData.results, formData)}
              width={800}
              height={400}
            />
          </div>
        )}

        {/* Enhanced Progress Indicator */}
        <div style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          backgroundColor: 'white',
          padding: '1.5rem',
          borderRadius: '1rem',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          border: '1px solid #e2e8f0',
          minWidth: '280px',
          maxWidth: '320px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <span style={{ fontSize: '1.25rem' }}>📊</span>
            <h4 style={{ fontSize: '1rem', fontWeight: '600', color: '#1e293b', margin: 0 }}>
              Analysis Progress
            </h4>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {/* Step 1 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                backgroundColor: Object.keys(formData).length > 0 ? '#059669' : '#e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '0.75rem',
                fontWeight: '600',
                flexShrink: 0
              }}>
                {Object.keys(formData).length > 0 ? '✓' : '1'}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{
                  fontSize: '0.875rem',
                  fontWeight: Object.keys(formData).length > 0 ? '600' : '500',
                  color: Object.keys(formData).length > 0 ? '#059669' : '#64748b',
                  marginBottom: '0.125rem'
                }}>
                  Input Data Collection
                </div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                  {Object.keys(formData).length > 0 ? 'Data entered successfully' : 'Fill process parameters'}
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                backgroundColor: predictions ? '#059669' : '#e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '0.75rem',
                fontWeight: '600',
                flexShrink: 0
              }}>
                {predictions ? '✓' : '2'}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{
                  fontSize: '0.875rem',
                  fontWeight: predictions ? '600' : '500',
                  color: predictions ? '#059669' : '#64748b',
                  marginBottom: '0.125rem'
                }}>
                  AI Prediction & LCA
                </div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                  {predictions ? 'Analysis completed' : 'Run AI analysis'}
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                backgroundColor: (predictions && activeTab !== 'input' && activeTab !== 'prediction') ? '#059669' : '#e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '0.75rem',
                fontWeight: '600',
                flexShrink: 0
              }}>
                {(predictions && activeTab !== 'input' && activeTab !== 'prediction') ? '✓' : '3'}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{
                  fontSize: '0.875rem',
                  fontWeight: (predictions && activeTab !== 'input' && activeTab !== 'prediction') ? '600' : '500',
                  color: (predictions && activeTab !== 'input' && activeTab !== 'prediction') ? '#059669' : '#64748b',
                  marginBottom: '0.125rem'
                }}>
                  Results & Reports
                </div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                  {(predictions && activeTab !== 'input' && activeTab !== 'prediction') ? 'Exploring results' : 'View visualizations & reports'}
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.5rem' }}>Quick Actions:</div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={() => setActiveTab('input')}
                style={{
                  backgroundColor: activeTab === 'input' ? '#0ea5e9' : '#f1f5f9',
                  color: activeTab === 'input' ? 'white' : '#64748b',
                  border: 'none',
                  borderRadius: '0.375rem',
                  padding: '0.25rem 0.5rem',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                📝
              </button>
              <button
                onClick={() => setActiveTab('prediction')}
                style={{
                  backgroundColor: activeTab === 'prediction' ? '#0ea5e9' : '#f1f5f9',
                  color: activeTab === 'prediction' ? 'white' : '#64748b',
                  border: 'none',
                  borderRadius: '0.375rem',
                  padding: '0.25rem 0.5rem',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                🤖
              </button>
              <button
                onClick={() => setActiveTab('visualizations')}
                style={{
                  backgroundColor: activeTab === 'visualizations' ? '#0ea5e9' : '#f1f5f9',
                  color: activeTab === 'visualizations' ? 'white' : '#64748b',
                  border: 'none',
                  borderRadius: '0.375rem',
                  padding: '0.25rem 0.5rem',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                📊
              </button>
              <button
                onClick={() => setActiveTab('reports')}
                style={{
                  backgroundColor: activeTab === 'reports' ? '#0ea5e9' : '#f1f5f9',
                  color: activeTab === 'reports' ? 'white' : '#64748b',
                  border: 'none',
                  borderRadius: '0.375rem',
                  padding: '0.25rem 0.5rem',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                📄
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard