import React from 'react'
import BatchProcessor from '../components/BatchProcessor'

const BatchProcessing = () => {
  return (
    <div style={{ minHeight: '80vh', padding: '2rem 0' }}>
      <div className="container">
        <h1 className="text-4xl mb-8 text-center" style={{ fontWeight: 'bold' }}>
          Batch LCA Processing
        </h1>

        <div style={{ marginBottom: '2rem' }}>
          <p style={{ textAlign: 'center', color: '#6b7280', maxWidth: '800px', margin: '0 auto' }}>
            Upload CSV or JSON files to process multiple LCA calculations simultaneously.
            Perfect for analyzing large datasets, comparing different scenarios, or processing
            historical data with AI-powered predictions and confidence scores.
          </p>
        </div>

        <BatchProcessor />

        {/* Feature Highlights */}
        <div className="card" style={{ marginTop: '3rem' }}>
          <h2 className="text-2xl mb-6" style={{ fontWeight: '600' }}>
            Batch Processing Features
          </h2>

          <div className="grid grid-cols-3" style={{ gap: '2rem' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: '3rem',
                marginBottom: '1rem',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>
                📊
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                Multi-Format Support
              </h3>
              <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>
                Upload CSV or JSON files with automatic parsing and validation.
                Download templates to get started quickly.
              </p>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: '3rem',
                marginBottom: '1rem',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>
                🤖
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                AI-Powered Analysis
              </h3>
              <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>
                Each item processed with advanced ML models providing confidence scores
                and uncertainty analysis.
              </p>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: '3rem',
                marginBottom: '1rem',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>
                📈
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                Comprehensive Results
              </h3>
              <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>
                Download detailed results with predictions, recommendations,
                and performance metrics for further analysis.
              </p>
            </div>
          </div>
        </div>

        {/* Usage Guidelines */}
        <div className="card" style={{ marginTop: '2rem' }}>
          <h3 className="text-xl mb-4" style={{ fontWeight: '600' }}>
            Usage Guidelines
          </h3>

          <div style={{ display: 'grid', gap: '1rem' }}>
            <div style={{
              padding: '1rem',
              background: '#f0fdf4',
              borderRadius: '0.5rem',
              borderLeft: '4px solid #10b981'
            }}>
              <strong>✅ Best Practices:</strong>
              <ul style={{ margin: '0.5rem 0 0 1rem', color: '#059669' }}>
                <li>Use consistent units across all entries</li>
                <li>Validate data before uploading for better accuracy</li>
                <li>Process in batches of 100 items or less for optimal performance</li>
                <li>Download templates to ensure proper formatting</li>
              </ul>
            </div>

            <div style={{
              padding: '1rem',
              background: '#fef3c7',
              borderRadius: '0.5rem',
              borderLeft: '4px solid #f59e0b'
            }}>
              <strong>⚠️ File Format Requirements:</strong>
              <ul style={{ margin: '0.5rem 0 0 1rem', color: '#d97706' }}>
                <li>CSV: Headers must include material, quantity, energy, transportation</li>
                <li>JSON: Array of objects with id and input properties</li>
                <li>Material values: steel, aluminum, plastic, or wood</li>
                <li>Numeric values must be positive numbers</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BatchProcessing