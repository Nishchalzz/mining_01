import React from 'react'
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
} from 'chart.js'
import { Bar, Pie, Line } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
)

const LCACharts = ({ results, impactCategories }) => {
  if (!results) {
    return (
      <div className="charts-container">
        <p>No data available for visualization</p>
      </div>
    )
  }

  // Environmental Impact Bar Chart
  const impactData = {
    labels: ['Carbon Footprint', 'Energy Usage', 'Water Usage'],
    datasets: [
      {
        label: 'Environmental Impact',
        data: [
          results.carbonFootprint || 0,
          results.energyUsage || 0,
          results.waterUsage || 0
        ],
        backgroundColor: [
          'rgba(255, 99, 132, 0.6)',
          'rgba(54, 162, 235, 0.6)',
          'rgba(75, 192, 192, 0.6)'
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(75, 192, 192, 1)'
        ],
        borderWidth: 1
      }
    ]
  }

  // Carbon Footprint Breakdown Pie Chart
  const breakdownData = results.breakdown ? {
    labels: ['Material', 'Energy', 'Transportation'],
    datasets: [
      {
        data: [
          results.breakdown.material || 0,
          results.breakdown.energy || 0,
          results.breakdown.transportation || 0
        ],
        backgroundColor: [
          'rgba(255, 206, 86, 0.6)',
          'rgba(75, 192, 192, 0.6)',
          'rgba(153, 102, 255, 0.6)'
        ],
        borderColor: [
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)'
        ],
        borderWidth: 1
      }
    ]
  } : null

  // Circularity Score Gauge (simulated with pie chart)
  const circularityScore = results.circularityScore || 0
  const circularityData = {
    labels: ['Achieved', 'Remaining'],
    datasets: [
      {
        data: [circularityScore, 100 - circularityScore],
        backgroundColor: [
          circularityScore > 70 ? 'rgba(34, 197, 94, 0.6)' :
          circularityScore > 40 ? 'rgba(234, 179, 8, 0.6)' :
          'rgba(239, 68, 68, 0.6)',
          'rgba(229, 231, 235, 0.6)'
        ],
        borderColor: [
          circularityScore > 70 ? 'rgba(34, 197, 94, 1)' :
          circularityScore > 40 ? 'rgba(234, 179, 8, 1)' :
          'rgba(239, 68, 68, 1)',
          'rgba(229, 231, 235, 1)'
        ],
        borderWidth: 1
      }
    ]
  }

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
    },
  }

  const pieOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
      },
    },
  }

  return (
    <div className="charts-container">
      <h3>Environmental Impact Analysis</h3>

      <div className="charts-grid">
        {/* Main Impact Chart */}
        <div className="chart-item">
          <h4>Environmental Impacts</h4>
          <Bar data={impactData} options={chartOptions} />
        </div>

        {/* Carbon Breakdown */}
        {breakdownData && (
          <div className="chart-item">
            <h4>Carbon Footprint Breakdown</h4>
            <Pie data={breakdownData} options={pieOptions} />
          </div>
        )}

        {/* Circularity Score */}
        <div className="chart-item">
          <h4>Circularity Score: {circularityScore}%</h4>
          <Pie data={circularityData} options={pieOptions} />
          <div className="score-indicator">
            <span className={`score-text ${
              circularityScore > 70 ? 'excellent' :
              circularityScore > 40 ? 'good' : 'needs-improvement'
            }`}>
              {circularityScore > 70 ? 'Excellent' :
               circularityScore > 40 ? 'Good' : 'Needs Improvement'}
            </span>
          </div>
        </div>

        {/* Impact Categories */}
        {impactCategories && (
          <div className="chart-item impact-categories">
            <h4>Impact Category Assessment</h4>
            <div className="category-grid">
              <div className="category-item">
                <span className="category-name">Climate Change</span>
                <span className={`category-value ${impactCategories.climateChange?.category?.toLowerCase()}`}>
                  {impactCategories.climateChange?.category || 'N/A'}
                </span>
                <span className="category-unit">
                  {impactCategories.climateChange?.value || 0} {impactCategories.climateChange?.unit || ''}
                </span>
              </div>
              <div className="category-item">
                <span className="category-name">Energy Depletion</span>
                <span className={`category-value ${impactCategories.energyDepletion?.category?.toLowerCase()}`}>
                  {impactCategories.energyDepletion?.category || 'N/A'}
                </span>
                <span className="category-unit">
                  {impactCategories.energyDepletion?.value || 0} {impactCategories.energyDepletion?.unit || ''}
                </span>
              </div>
              <div className="category-item">
                <span className="category-name">Water Depletion</span>
                <span className={`category-value ${impactCategories.waterDepletion?.category?.toLowerCase()}`}>
                  {impactCategories.waterDepletion?.category || 'N/A'}
                </span>
                <span className="category-unit">
                  {impactCategories.waterDepletion?.value || 0} {impactCategories.waterDepletion?.unit || ''}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .charts-container {
          padding: 20px;
          background: white;
          border-radius: 8px;
          margin: 20px 0;
        }

        .charts-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
          gap: 20px;
          margin-top: 20px;
        }

        .chart-item {
          background: #f8f9fa;
          padding: 20px;
          border-radius: 8px;
          border: 1px solid #e9ecef;
        }

        .chart-item h4 {
          margin: 0 0 15px 0;
          color: #333;
          text-align: center;
        }

        .score-indicator {
          text-align: center;
          margin-top: 10px;
        }

        .score-text {
          font-weight: bold;
          padding: 5px 10px;
          border-radius: 4px;
        }

        .score-text.excellent {
          background: #dcfce7;
          color: #166534;
        }

        .score-text.good {
          background: #fef3c7;
          color: #92400e;
        }

        .score-text.needs-improvement {
          background: #fee2e2;
          color: #991b1b;
        }

        .impact-categories {
          min-height: 250px;
        }

        .category-grid {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        .category-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px;
          background: white;
          border-radius: 6px;
          border: 1px solid #e5e7eb;
        }

        .category-name {
          font-weight: 500;
          color: #374151;
        }

        .category-value {
          padding: 3px 8px;
          border-radius: 4px;
          font-size: 0.875rem;
          font-weight: 500;
        }

        .category-value.high {
          background: #fee2e2;
          color: #991b1b;
        }

        .category-value.medium {
          background: #fef3c7;
          color: #92400e;
        }

        .category-value.low {
          background: #dcfce7;
          color: #166534;
        }

        .category-unit {
          font-size: 0.875rem;
          color: #6b7280;
        }

        @media (max-width: 768px) {
          .charts-grid {
            grid-template-columns: 1fr;
          }

          .chart-item {
            padding: 15px;
          }
        }
      `}</style>
    </div>
  )
}

export default LCACharts