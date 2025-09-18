import React, { useState } from 'react'
import Plot from 'react-plotly.js'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  RadialLinearScale,
} from 'chart.js'
import { Bar, Pie, Line, PolarArea } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  RadialLinearScale
)

const EnhancedVisualizationDashboard = ({ predictions, formData }) => {
  const [selectedViz, setSelectedViz] = useState('sankey')

  if (!predictions) {
    return (
      <div style={{
        padding: '3rem',
        textAlign: 'center',
        backgroundColor: '#fef3c7',
        borderRadius: '0.75rem',
        border: '1px solid #f59e0b'
      }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>!</div>
        <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#92400e' }}>
          No Prediction Data Available
        </h3>
        <p style={{ color: '#92400e' }}>
          Please run AI prediction first to view visualizations.
        </p>
      </div>
    )
  }

  const createSankeyDiagram = () => {
    try {
      const energyFlow = Math.max(1, predictions.energy_input_mj_kg || 50)
      const recycledContent = Math.min(0.95, Math.max(0, (predictions.recycled_content_percent || 20) / 100))
      const recyclingRate = Math.min(0.95, Math.max(0.1, predictions.end_of_life_recycling_rate || 0.7))

      const data = [{
        type: "sankey",
        node: {
          pad: 15,
          thickness: 20,
          line: { color: "black", width: 0.5 },
          label: [
            "Raw Materials", "Energy Input", "Processing", "Product Output",
            "End of Life", "Recycling", "Waste"
          ],
          color: ["#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4", "#FFEAA7", "#DDA0DD", "#FF9999"]
        },
        link: {
          source: [0, 1, 0, 2, 3, 4, 4],
          target: [2, 2, 2, 3, 4, 5, 6],
          value: [
            100 * (1 - recycledContent),
            energyFlow,
            100 * recycledContent,
            100,
            100,
            100 * recyclingRate,
            100 * (1 - recyclingRate)
          ],
          color: [
            "rgba(255,107,107,0.3)", "rgba(78,205,196,0.3)", "rgba(69,183,209,0.3)",
            "rgba(150,206,180,0.3)", "rgba(255,234,167,0.3)", "rgba(221,160,221,0.3)",
            "rgba(255,153,153,0.3)"
          ]
        }
      }]

      const layout = {
        title: { text: "Material Flow Sankey Diagram", font: { size: 18 } },
        font: { size: 12 },
        height: 500,
        margin: { l: 50, r: 50, b: 50, t: 80 }
      }

      return <Plot data={data} layout={layout} style={{ width: '100%', height: '500px' }} />
    } catch (error) {
      return (
        <div style={{ textAlign: 'center', padding: '2rem', backgroundColor: '#fee2e2', borderRadius: '0.5rem' }}>
          <p>Error creating Sankey diagram: {error.message}</p>
        </div>
      )
    }
  }

  const createEnvironmentalImpactChart = () => {
    try {
      const impacts = {
        'CO₂ Emissions': Math.max(0.1, predictions.co2_emissions_kg_kg || 5),
        'Energy Use': Math.max(0.1, (predictions.energy_input_mj_kg || 50) / 10),
        'Water Usage': Math.max(0.1, (predictions.water_usage_l_kg || 30) / 5),
        'Cost': Math.max(0.1, (predictions.cost_inr_kg || 100) / 20)
      }

      const data = [{
        x: Object.keys(impacts),
        y: Object.values(impacts),
        type: 'bar',
        marker: {
          color: Object.values(impacts),
          colorscale: 'RdYlGn',
          reversescale: true,
          showscale: true
        }
      }]

      const layout = {
        title: { text: 'Environmental Impact Assessment', font: { size: 18 } },
        xaxis: { title: 'Impact Category' },
        yaxis: { title: 'Normalized Impact Score' },
        height: 400,
        margin: { l: 60, r: 60, b: 80, t: 80 }
      }

      return <Plot data={data} layout={layout} style={{ width: '100%', height: '400px' }} />
    } catch (error) {
      return (
        <div style={{ textAlign: 'center', padding: '2rem', backgroundColor: '#fee2e2', borderRadius: '0.5rem' }}>
          <p>Error creating impact chart: {error.message}</p>
        </div>
      )
    }
  }

  const createCircularityRadarChart = () => {
    try {
      const categories = ['Recycled Content', 'Resource Efficiency', 'Reuse Potential', 'Recycling Rate']
      const values = [
        Math.min(100, Math.max(0, predictions.recycled_content_percent || 50)),
        Math.min(100, Math.max(0, (predictions.resource_efficiency || 0.8) * 100)),
        Math.min(100, Math.max(0, (predictions.reuse_potential || 0.6) * 100)),
        Math.min(100, Math.max(0, (predictions.end_of_life_recycling_rate || 0.7) * 100))
      ]

      const benchmarkValues = [
        Math.min(100, (predictions.recycled_content_percent || 50) * 1.6),
        Math.min(100, (predictions.resource_efficiency || 0.8) * 100 * 1.125),
        Math.min(100, (predictions.reuse_potential || 0.6) * 100 * 1.4),
        Math.min(100, (predictions.end_of_life_recycling_rate || 0.7) * 100 * 1.3)
      ]

      const data = [
        {
          type: 'scatterpolar',
          r: values,
          theta: categories,
          fill: 'toself',
          name: 'Current Pathway',
          line: { color: '#1f77b4' }
        },
        {
          type: 'scatterpolar',
          r: benchmarkValues,
          theta: categories,
          fill: 'toself',
          name: 'Circular Benchmark',
          line: { color: '#2ca02c' },
          opacity: 0.6
        }
      ]

      const layout = {
        polar: {
          radialaxis: {
            visible: true,
            range: [0, 100]
          }
        },
        showlegend: true,
        title: { text: 'Circularity Performance Radar', font: { size: 18 } },
        height: 500,
        margin: { l: 60, r: 60, b: 60, t: 80 }
      }

      return <Plot data={data} layout={layout} style={{ width: '100%', height: '500px' }} />
    } catch (error) {
      return (
        <div style={{ textAlign: 'center', padding: '2rem', backgroundColor: '#fee2e2', borderRadius: '0.5rem' }}>
          <p>Error creating radar chart: {error.message}</p>
        </div>
      )
    }
  }

  const createTrendAnalysis = () => {
    try {
      const years = Array.from({ length: 11 }, (_, i) => 2020 + i)
      const baseCo2 = predictions.co2_emissions_kg_kg || 5

      const conventionalTrend = years.map(year => baseCo2 * Math.pow(0.98, year - 2020))
      const circularTrend = years.map(year => baseCo2 * Math.pow(0.95, year - 2020))

      const data = [
        {
          x: years,
          y: conventionalTrend,
          mode: 'lines+markers',
          name: 'Conventional Pathway',
          line: { color: 'red', width: 3 }
        },
        {
          x: years,
          y: circularTrend,
          mode: 'lines+markers',
          name: 'Circular Pathway',
          line: { color: 'green', width: 3 }
        }
      ]

      const layout = {
        title: { text: 'CO₂ Emissions Projection (2020-2030)', font: { size: 18 } },
        xaxis: { title: 'Year' },
        yaxis: { title: 'CO₂ Emissions (kg CO₂/kg)' },
        height: 400,
        hovermode: 'x unified',
        margin: { l: 60, r: 60, b: 80, t: 80 }
      }

      return (
        <div>
          <Plot data={data} layout={layout} style={{ width: '100%', height: '400px' }} />
          <div style={{
            marginTop: '1rem',
            padding: '1rem',
            backgroundColor: '#dcfce7',
            borderRadius: '0.5rem',
            color: '#166534'
          }}>
            Potential CO₂ savings by 2030: {(conventionalTrend[conventionalTrend.length - 1] - circularTrend[circularTrend.length - 1]).toFixed(2)} kg CO₂/kg
            ({(((conventionalTrend[conventionalTrend.length - 1] - circularTrend[circularTrend.length - 1]) / conventionalTrend[conventionalTrend.length - 1]) * 100).toFixed(1)}%)
          </div>
        </div>
      )
    } catch (error) {
      return (
        <div style={{ textAlign: 'center', padding: '2rem', backgroundColor: '#fee2e2', borderRadius: '0.5rem' }}>
          <p>Error creating trend analysis: {error.message}</p>
        </div>
      )
    }
  }

  const createImpactHeatmap = () => {
    try {
      const impacts = ['CO₂ Emissions', 'Energy Use', 'Water Usage', 'Cost']
      const scenarios = ['Current', 'Optimized', 'Circular', 'Best Practice']

      const currentValues = [
        (predictions.co2_emissions_kg_kg || 5) / 10,
        (predictions.energy_input_mj_kg || 50) / 100,
        (predictions.water_usage_l_kg || 30) / 100,
        (predictions.cost_inr_kg || 100) / 200
      ]

      const heatmapData = [
        currentValues,
        currentValues.map(val => val * 0.8),
        currentValues.map(val => val * 0.6),
        currentValues.map(val => val * 0.5)
      ]

      const data = [{
        z: heatmapData,
        x: impacts,
        y: scenarios,
        type: 'heatmap',
        colorscale: 'RdYlGn',
        reversescale: true,
        showscale: true
      }]

      const layout = {
        title: { text: 'Multi-Impact Assessment Heatmap', font: { size: 18 } },
        xaxis: { title: 'Impact Category' },
        yaxis: { title: 'Scenario' },
        height: 400,
        margin: { l: 100, r: 60, b: 80, t: 80 }
      }

      return (
        <div>
          <Plot data={data} layout={layout} style={{ width: '100%', height: '400px' }} />
          <div style={{ marginTop: '1rem', fontSize: '0.875rem', color: '#6b7280', lineHeight: '1.6' }}>
            <p><strong>Color Scale:</strong> Red = High Impact, Yellow = Medium Impact, Green = Low Impact</p>
            <p><strong>Scenarios:</strong></p>
            <ul style={{ paddingLeft: '1.5rem' }}>
              <li><strong>Current:</strong> Based on your input parameters</li>
              <li><strong>Optimized:</strong> 20% improvement through process optimization</li>
              <li><strong>Circular:</strong> 40% improvement through circular economy practices</li>
              <li><strong>Best Practice:</strong> 60% improvement through best-in-class technologies</li>
            </ul>
          </div>
        </div>
      )
    } catch (error) {
      return (
        <div style={{ textAlign: 'center', padding: '2rem', backgroundColor: '#fee2e2', borderRadius: '0.5rem' }}>
          <p>Error creating heatmap: {error.message}</p>
        </div>
      )
    }
  }

  const getCircularityScore = () => {
    return (
      (predictions.recycled_content_percent || 0) * 0.3 +
      (predictions.resource_efficiency || 0) * 100 * 0.3 +
      (predictions.reuse_potential || 0) * 100 * 0.2 +
      (predictions.end_of_life_recycling_rate || 0) * 100 * 0.2
    )
  }

  const renderSelectedVisualization = () => {
    switch (selectedViz) {
      case 'sankey':
        return (
          <div>
            {createSankeyDiagram()}
            <div style={{ marginTop: '1rem', fontSize: '0.875rem', color: '#6b7280', lineHeight: '1.6' }}>
              <p><strong>Interpretation:</strong></p>
              <ul style={{ paddingLeft: '1.5rem' }}>
                <li>Flow thickness represents material quantities</li>
                <li>Colors indicate different process stages</li>
                <li>Recycling loops show circular economy integration</li>
              </ul>
            </div>
          </div>
        )
      case 'impact':
        return (
          <div>
            {createEnvironmentalImpactChart()}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
              <div>
                <h4 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.5rem' }}>Impact Breakdown</h4>
                <div style={{ fontSize: '0.875rem', color: '#374151' }}>
                  <p>Carbon Footprint: {(predictions.co2_emissions_kg_kg || 0).toFixed(2)} kg CO₂/kg</p>
                  <p>Energy Intensity: {(predictions.energy_input_mj_kg || 0).toFixed(2)} MJ/kg</p>
                </div>
              </div>
              <div>
                <h4 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.5rem' }}>Benchmarking</h4>
                {(() => {
                  const metalType = formData?.metal_type || 'steel'
                  const benchmarks = {
                    'steel': 6.0,
                    'aluminum': 8.2,
                    'copper': 4.5,
                    'zinc': 7.1,
                    'lead': 5.8
                  }
                  const co2Benchmark = benchmarks[metalType] || 6.0
                  const co2Actual = predictions.co2_emissions_kg_kg || 0
                  const improvement = ((co2Benchmark - co2Actual) / co2Benchmark) * 100
                  return improvement > 0 ? (
                    <div style={{ color: '#059669', fontSize: '0.875rem' }}>
                      {improvement.toFixed(1)}% better than {metalType} industry average
                    </div>
                  ) : (
                    <div style={{ color: '#dc2626', fontSize: '0.875rem' }}>
                      {Math.abs(improvement).toFixed(1)}% above {metalType} industry average
                    </div>
                  )
                })()}
              </div>
            </div>
          </div>
        )
      case 'radar':
        return (
          <div>
            {createCircularityRadarChart()}
            {(() => {
              const score = getCircularityScore()
              const scoreColor = score > 70 ? '#059669' : score > 50 ? '#d97706' : '#dc2626'
              return (
                <div style={{
                  textAlign: 'center',
                  padding: '1rem',
                  borderRadius: '0.75rem',
                  backgroundColor: scoreColor + '20',
                  color: scoreColor,
                  marginTop: '1rem'
                }}>
                  <h3>Circularity Score: {score.toFixed(1)}/100</h3>
                </div>
              )
            })()}
          </div>
        )
      case 'trends':
        return createTrendAnalysis()
      case 'heatmap':
        return createImpactHeatmap()
      default:
        return null
    }
  }

  const vizOptions = [
    { key: 'sankey', label: 'Sankey Flow Diagram' },
    { key: 'impact', label: 'Environmental Impact Chart' },
    { key: 'radar', label: 'Circularity Radar Chart' },
    { key: 'trends', label: 'Trend Analysis' },
    { key: 'heatmap', label: 'Impact Heatmap' }
  ]

  return (
    <div style={{ padding: '2rem', backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
      <h2 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '2rem' }}>
        Advanced Visualization Dashboard
      </h2>

      {/* Visualization Selector */}
      <div style={{ marginBottom: '2rem' }}>
        <label style={{ display: 'block', fontSize: '1rem', fontWeight: '500', color: '#374151', marginBottom: '0.75rem' }}>
          Select Visualization Type:
        </label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {vizOptions.map((option) => (
            <button
              key={option.key}
              onClick={() => setSelectedViz(option.key)}
              style={{
                padding: '0.75rem 1rem',
                border: selectedViz === option.key ? '2px solid #059669' : '2px solid #e5e7eb',
                backgroundColor: selectedViz === option.key ? '#059669' : 'white',
                color: selectedViz === option.key ? 'white' : '#374151',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
              onMouseOver={(e) => {
                if (selectedViz !== option.key) {
                  e.target.style.backgroundColor = '#f9fafb'
                  e.target.style.borderColor = '#059669'
                }
              }}
              onMouseOut={(e) => {
                if (selectedViz !== option.key) {
                  e.target.style.backgroundColor = 'white'
                  e.target.style.borderColor = '#e5e7eb'
                }
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Visualization Content */}
      <div style={{
        border: '1px solid #e5e7eb',
        borderRadius: '0.75rem',
        padding: '1.5rem',
        backgroundColor: '#fafafa',
        minHeight: '400px'
      }}>
        {renderSelectedVisualization()}
      </div>

      {/* Key Insights */}
      <div style={{ marginTop: '2rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1f2937', marginBottom: '1rem' }}>
          Key Insights
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
          <div style={{ padding: '1rem', backgroundColor: '#f0fdf4', borderRadius: '0.5rem', border: '1px solid #dcfce7' }}>
            <h4 style={{ fontWeight: '600', color: '#166534', marginBottom: '0.5rem' }}>Environmental Performance</h4>
            <p style={{ fontSize: '0.875rem', color: '#166534', margin: 0 }}>
              Current CO₂ emissions: {(predictions.co2_emissions_kg_kg || 0).toFixed(2)} kg CO₂/kg
              {(() => {
                const metalType = formData?.metal_type || 'steel'
                const thresholds = {
                  'steel': { excellent: 4.5, good: 6.5 },
                  'aluminum': { excellent: 6.0, good: 8.5 },
                  'copper': { excellent: 3.5, good: 5.0 },
                  'zinc': { excellent: 5.5, good: 7.5 },
                  'lead': { excellent: 4.0, good: 6.0 }
                }
                const threshold = thresholds[metalType] || thresholds['steel']
                const emissions = predictions.co2_emissions_kg_kg || 0
                return emissions < threshold.excellent ? ' - Excellent performance!' :
                       emissions < threshold.good ? ' - Good performance' :
                       ' - Room for improvement'
              })()}
            </p>
          </div>

          <div style={{ padding: '1rem', backgroundColor: '#eff6ff', borderRadius: '0.5rem', border: '1px solid #dbeafe' }}>
            <h4 style={{ fontWeight: '600', color: '#1e40af', marginBottom: '0.5rem' }}>Circularity Score</h4>
            <p style={{ fontSize: '0.875rem', color: '#1e40af', margin: 0 }}>
              Overall score: {getCircularityScore().toFixed(1)}/100
              {(() => {
                const score = getCircularityScore()
                const metalType = formData?.metal_type || 'steel'
                const targets = {
                  'steel': { excellent: 65, good: 45 },
                  'aluminum': { excellent: 75, good: 55 },
                  'copper': { excellent: 60, good: 40 },
                  'zinc': { excellent: 50, good: 30 },
                  'lead': { excellent: 45, good: 25 }
                }
                const target = targets[metalType] || targets['steel']
                return score > target.excellent ? ` - Leading ${metalType} circular practices!` :
                       score > target.good ? ` - Good ${metalType} circular integration` :
                       ` - Opportunity for ${metalType} circular improvements`
              })()}
            </p>
          </div>

          <div style={{ padding: '1rem', backgroundColor: '#fef3c7', borderRadius: '0.5rem', border: '1px solid #fed7aa' }}>
            <h4 style={{ fontWeight: '600', color: '#92400e', marginBottom: '0.5rem' }}>Resource Efficiency</h4>
            <p style={{ fontSize: '0.875rem', color: '#92400e', margin: 0 }}>
              Efficiency ratio: {(predictions.resource_efficiency || 0).toFixed(2)}
              {(() => {
                const efficiency = predictions.resource_efficiency || 0
                const metalType = formData?.metal_type || 'steel'
                const efficiencyTargets = {
                  'steel': { high: 0.80, good: 0.65 },
                  'aluminum': { high: 0.85, good: 0.70 },
                  'copper': { high: 0.75, good: 0.60 },
                  'zinc': { high: 0.70, good: 0.55 },
                  'lead': { high: 0.65, good: 0.50 }
                }
                const target = efficiencyTargets[metalType] || efficiencyTargets['steel']
                return efficiency > target.high ? ` - Highly efficient ${metalType} processing!` :
                       efficiency > target.good ? ` - Good ${metalType} efficiency` :
                       ` - ${metalType} efficiency improvements needed`
              })()}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EnhancedVisualizationDashboard