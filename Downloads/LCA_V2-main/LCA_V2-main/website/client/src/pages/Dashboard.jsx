import React, { useState, useEffect } from 'react'
import axios from 'axios'
import EnhancedInputForm from '../components/EnhancedInputForm'
import AIPredictionPanel from '../components/AIPredictionPanel'
import EnhancedVisualizationDashboard from '../components/EnhancedVisualizationDashboard'
import PathwayComparisonPanel from '../components/PathwayComparisonPanel'
import ReportGenerationPanel from '../components/ReportGenerationPanel'
import LCACharts from '../components/LCACharts'
import SankeyDiagram, { generateSankeyData } from '../components/SankeyDiagram'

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
    { key: 'input', label: '📝 Input Form', icon: '📝' },
    { key: 'prediction', label: '🤖 AI Prediction', icon: '🤖' },
    { key: 'visualizations', label: '📊 Visualizations', icon: '📊' },
    { key: 'comparison', label: '🔄 Pathway Comparison', icon: '🔄' },
    { key: 'reports', label: '📋 Reports', icon: '📋' }
  ]

  return (
    <div style={{ minHeight: '80vh', padding: '2rem 0' }}>
      <div className="container">
        <h1 className="text-4xl mb-8 text-center" style={{ fontWeight: 'bold' }}>
          🔄 Enhanced AI-LCA Platform
        </h1>
        <p className="text-xl mb-8 text-center" style={{ color: '#6b7280', maxWidth: '800px', margin: '0 auto 2rem auto' }}>
          Metallurgy & Mining - Production Ready System with Advanced AI/ML Features
        </p>

        {/* Tab Navigation */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          marginBottom: '2rem',
          borderBottom: '1px solid #e5e7eb',
          overflowX: 'auto'
        }}>
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: '1rem 1.5rem',
                border: 'none',
                backgroundColor: activeTab === tab.key ? '#059669' : 'transparent',
                color: activeTab === tab.key ? 'white' : '#6b7280',
                borderBottom: activeTab === tab.key ? '3px solid #059669' : '3px solid transparent',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '500',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                borderRadius: '0.5rem 0.5rem 0 0',
                whiteSpace: 'nowrap'
              }}
              onMouseOver={(e) => {
                if (activeTab !== tab.key) {
                  e.target.style.backgroundColor = '#f3f4f6'
                  e.target.style.color = '#374151'
                }
              }}
              onMouseOut={(e) => {
                if (activeTab !== tab.key) {
                  e.target.style.backgroundColor = 'transparent'
                  e.target.style.color = '#6b7280'
                }
              }}
            >
              <span style={{ fontSize: '1.25rem' }}>{tab.icon}</span>
              {tab.label.replace(/^📝|^🤖|^📊|^🔄|^📋/, '').trim()}
            </button>
          ))}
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
            <ReportGenerationPanel
              formData={formData}
              predictions={predictions}
              confidences={confidences}
              optimizedScenario={optimizedScenario}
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

        {/* Progress Indicator */}
        <div style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          backgroundColor: 'white',
          padding: '1rem',
          borderRadius: '0.75rem',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
          border: '1px solid #e5e7eb',
          minWidth: '200px'
        }}>
          <h4 style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
            Progress
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: Object.keys(formData).length > 0 ? '#059669' : '#d1d5db'
              }} />
              <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Input Form</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: predictions ? '#059669' : '#d1d5db'
              }} />
              <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>AI Prediction</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: predictions ? '#059669' : '#d1d5db'
              }} />
              <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Analysis Complete</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard