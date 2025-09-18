import React, { useState } from 'react'
import axios from 'axios'

const BatchProcessor = () => {
  const [file, setFile] = useState(null)
  const [batchData, setBatchData] = useState([])
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleFileUpload = (event) => {
    const selectedFile = event.target.files[0]
    if (selectedFile) {
      setFile(selectedFile)
      if (selectedFile.type === 'application/json') {
        parseJSONFile(selectedFile)
      } else if (selectedFile.type === 'text/csv' || selectedFile.name.endsWith('.csv')) {
        parseCSVFile(selectedFile)
      } else {
        setError('Please upload a JSON or CSV file')
      }
    }
  }

  const parseJSONFile = (file) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result)
        if (Array.isArray(data)) {
          setBatchData(data)
          setError(null)
        } else {
          setError('JSON file must contain an array of LCA data objects')
        }
      } catch (err) {
        setError('Invalid JSON format')
      }
    }
    reader.readAsText(file)
  }

  const parseCSVFile = (file) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const csv = e.target.result
        const lines = csv.split('\n')
        const headers = lines[0].split(',').map(h => h.trim())

        const data = lines.slice(1)
          .filter(line => line.trim())
          .map((line, index) => {
            const values = line.split(',').map(v => v.trim())
            const item = {
              id: `csv_${index}`,
              input: {}
            }

            headers.forEach((header, i) => {
              if (header === 'material') {
                item.input[header] = values[i] || 'steel'
              } else {
                item.input[header] = parseFloat(values[i]) || 0
              }
            })

            return item
          })

        setBatchData(data)
        setError(null)
      } catch (err) {
        setError('Error parsing CSV file')
      }
    }
    reader.readAsText(file)
  }

  const addManualEntry = () => {
    const newEntry = {
      id: `manual_${Date.now()}`,
      input: {
        material: 'steel',
        quantity: 1000,
        energy: 50,
        transportation: 100
      }
    }
    setBatchData([...batchData, newEntry])
  }

  const updateBatchItem = (index, field, value) => {
    const updated = [...batchData]
    if (field === 'material') {
      updated[index].input[field] = value
    } else {
      updated[index].input[field] = parseFloat(value) || 0
    }
    setBatchData(updated)
  }

  const removeBatchItem = (index) => {
    setBatchData(batchData.filter((_, i) => i !== index))
  }

  const processBatch = async () => {
    if (batchData.length === 0) {
      setError('No data to process')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await axios.post('/api/lca/batch', {
        batchData: batchData
      })

      setResults(response.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Batch processing failed')
    } finally {
      setLoading(false)
    }
  }

  const downloadResults = () => {
    if (!results) return

    const dataStr = JSON.stringify(results, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `lca_batch_results_${results.batchId}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const downloadTemplate = () => {
    const template = [
      {
        id: 'example_1',
        input: {
          material: 'steel',
          quantity: 1000,
          energy: 50,
          transportation: 100,
          processType: 'manufacturing'
        }
      },
      {
        id: 'example_2',
        input: {
          material: 'aluminum',
          quantity: 500,
          energy: 200,
          transportation: 150,
          processType: 'manufacturing'
        }
      }
    ]

    const dataStr = JSON.stringify(template, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'lca_batch_template.json'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="batch-processor">
      <h2>Batch LCA Processing</h2>

      {/* File Upload Section */}
      <div className="upload-section">
        <h3>Upload Data File</h3>
        <div className="upload-controls">
          <input
            type="file"
            accept=".json,.csv"
            onChange={handleFileUpload}
            style={{ marginBottom: '10px' }}
          />
          <button onClick={downloadTemplate} className="btn-secondary">
            Download Template
          </button>
        </div>
        {file && (
          <div className="file-info">
            <p>✅ File loaded: {file.name} ({batchData.length} items)</p>
          </div>
        )}
      </div>

      {/* Manual Entry Section */}
      <div className="manual-section">
        <h3>Manual Data Entry</h3>
        <button onClick={addManualEntry} className="btn-secondary">
          Add New Entry
        </button>
      </div>

      {/* Data Table */}
      {batchData.length > 0 && (
        <div className="data-table-section">
          <h3>Batch Data ({batchData.length} items)</h3>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Material</th>
                  <th>Quantity (kg)</th>
                  <th>Energy (kWh)</th>
                  <th>Transportation (km)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {batchData.map((item, index) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>
                      <select
                        value={item.input.material}
                        onChange={(e) => updateBatchItem(index, 'material', e.target.value)}
                      >
                        <option value="steel">Steel</option>
                        <option value="aluminum">Aluminum</option>
                        <option value="plastic">Plastic</option>
                        <option value="wood">Wood</option>
                      </select>
                    </td>
                    <td>
                      <input
                        type="number"
                        value={item.input.quantity}
                        onChange={(e) => updateBatchItem(index, 'quantity', e.target.value)}
                        min="1"
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={item.input.energy}
                        onChange={(e) => updateBatchItem(index, 'energy', e.target.value)}
                        min="0"
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={item.input.transportation}
                        onChange={(e) => updateBatchItem(index, 'transportation', e.target.value)}
                        min="0"
                      />
                    </td>
                    <td>
                      <button
                        onClick={() => removeBatchItem(index)}
                        className="btn-danger-small"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Process Button */}
      {batchData.length > 0 && (
        <div className="process-section">
          <button
            onClick={processBatch}
            disabled={loading}
            className="btn-primary"
          >
            {loading ? 'Processing...' : `Process ${batchData.length} Items`}
          </button>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="error-message">
          ❌ {error}
        </div>
      )}

      {/* Results Section */}
      {results && (
        <div className="results-section">
          <h3>Batch Processing Results</h3>
          <div className="results-summary">
            <div className="summary-item">
              <span className="label">Total Processed:</span>
              <span className="value">{results.totalProcessed}</span>
            </div>
            <div className="summary-item">
              <span className="label">Successful:</span>
              <span className="value success">{results.successful}</span>
            </div>
            <div className="summary-item">
              <span className="label">Failed:</span>
              <span className="value error">{results.failed}</span>
            </div>
            <div className="summary-item">
              <span className="label">Batch ID:</span>
              <span className="value">{results.batchId}</span>
            </div>
          </div>

          <div className="results-actions">
            <button onClick={downloadResults} className="btn-primary">
              Download Results
            </button>
          </div>

          {/* Results Preview */}
          <div className="results-preview">
            <h4>Results Preview (First 5 items)</h4>
            <div className="preview-grid">
              {results.results.slice(0, 5).map((result, index) => (
                <div key={index} className="result-card">
                  <div className="result-header">
                    <span className="result-id">{result.id}</span>
                    <span className={`result-status ${result.status}`}>
                      {result.status}
                    </span>
                  </div>
                  {result.status === 'success' && result.result.predictions && (
                    <div className="result-metrics">
                      <div className="metric">
                        <span>Carbon:</span>
                        <span>{result.result.predictions.carbonFootprint} kg CO₂</span>
                      </div>
                      <div className="metric">
                        <span>Energy:</span>
                        <span>{result.result.predictions.energyUsage} kWh</span>
                      </div>
                      <div className="metric">
                        <span>Water:</span>
                        <span>{result.result.predictions.waterUsage} L</span>
                      </div>
                    </div>
                  )}
                  {result.status === 'error' && (
                    <div className="error-details">
                      Error: {result.error}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .batch-processor {
          padding: 20px;
          max-width: 1200px;
          margin: 0 auto;
        }

        .batch-processor h2 {
          color: #333;
          margin-bottom: 30px;
          text-align: center;
        }

        .batch-processor h3 {
          color: #555;
          margin: 20px 0 15px 0;
          font-size: 1.25rem;
        }

        .upload-section, .manual-section, .data-table-section, .process-section, .results-section {
          background: white;
          padding: 20px;
          border-radius: 8px;
          margin-bottom: 20px;
          border: 1px solid #e5e7eb;
        }

        .upload-controls {
          display: flex;
          gap: 15px;
          align-items: center;
          flex-wrap: wrap;
        }

        .file-info {
          margin-top: 10px;
          padding: 10px;
          background: #f0fdf4;
          border-radius: 6px;
          color: #166534;
        }

        .table-container {
          overflow-x: auto;
        }

        .data-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 15px;
        }

        .data-table th,
        .data-table td {
          padding: 12px;
          border: 1px solid #e5e7eb;
          text-align: left;
        }

        .data-table th {
          background: #f9fafb;
          font-weight: 600;
          color: #374151;
        }

        .data-table input,
        .data-table select {
          width: 100%;
          padding: 6px;
          border: 1px solid #d1d5db;
          border-radius: 4px;
        }

        .btn-primary {
          background: #2563eb;
          color: white;
          padding: 12px 24px;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 500;
        }

        .btn-primary:hover {
          background: #1d4ed8;
        }

        .btn-primary:disabled {
          background: #9ca3af;
          cursor: not-allowed;
        }

        .btn-secondary {
          background: #6b7280;
          color: white;
          padding: 8px 16px;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
        }

        .btn-secondary:hover {
          background: #4b5563;
        }

        .btn-danger-small {
          background: #dc2626;
          color: white;
          padding: 4px 8px;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 12px;
        }

        .btn-danger-small:hover {
          background: #b91c1c;
        }

        .error-message {
          background: #fee2e2;
          color: #991b1b;
          padding: 12px;
          border-radius: 6px;
          margin: 15px 0;
        }

        .results-summary {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
          margin-bottom: 20px;
        }

        .summary-item {
          display: flex;
          justify-content: space-between;
          padding: 12px;
          background: #f9fafb;
          border-radius: 6px;
          border: 1px solid #e5e7eb;
        }

        .summary-item .label {
          font-weight: 500;
          color: #374151;
        }

        .summary-item .value {
          font-weight: 600;
        }

        .summary-item .value.success {
          color: #059669;
        }

        .summary-item .value.error {
          color: #dc2626;
        }

        .results-actions {
          margin: 20px 0;
        }

        .preview-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 15px;
          margin-top: 15px;
        }

        .result-card {
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 6px;
          padding: 15px;
        }

        .result-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }

        .result-id {
          font-weight: 500;
          color: #374151;
        }

        .result-status {
          padding: 3px 8px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 500;
        }

        .result-status.success {
          background: #dcfce7;
          color: #166534;
        }

        .result-status.error {
          background: #fee2e2;
          color: #991b1b;
        }

        .result-metrics {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .metric {
          display: flex;
          justify-content: space-between;
          font-size: 14px;
        }

        .metric span:first-child {
          color: #6b7280;
        }

        .metric span:last-child {
          font-weight: 500;
          color: #374151;
        }

        .error-details {
          color: #dc2626;
          font-size: 14px;
          font-style: italic;
        }

        @media (max-width: 768px) {
          .batch-processor {
            padding: 15px;
          }

          .upload-controls {
            flex-direction: column;
            align-items: stretch;
          }

          .results-summary {
            grid-template-columns: 1fr;
          }

          .preview-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  )
}

export default BatchProcessor