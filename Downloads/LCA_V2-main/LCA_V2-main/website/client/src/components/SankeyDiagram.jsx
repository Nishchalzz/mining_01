import React, { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { sankey, sankeyLinkHorizontal } from 'd3-sankey'

const SankeyDiagram = ({ data, width = 800, height = 400 }) => {
  const svgRef = useRef()

  useEffect(() => {
    if (!data || !data.nodes || !data.links) return

    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove()

    const margin = { top: 20, right: 20, bottom: 20, left: 20 }
    const innerWidth = width - margin.left - margin.right
    const innerHeight = height - margin.top - margin.bottom

    const sankeyGenerator = sankey()
      .nodeWidth(15)
      .nodePadding(10)
      .extent([[margin.left, margin.top], [innerWidth, innerHeight]])

    const { nodes, links } = sankeyGenerator(data)

    // Color scale for different node types
    const color = d3.scaleOrdinal()
      .domain(['input', 'process', 'output', 'impact'])
      .range(['#2563eb', '#7c3aed', '#dc2626', '#ea580c'])

    // Add links
    svg.append("g")
      .selectAll("path")
      .data(links)
      .join("path")
      .attr("d", sankeyLinkHorizontal())
      .attr("stroke", d => color(d.source.category || 'process'))
      .attr("stroke-width", d => Math.max(1, d.width))
      .attr("stroke-opacity", 0.5)
      .attr("fill", "none")
      .append("title")
      .text(d => `${d.source.name} → ${d.target.name}\n${d.value}`)

    // Add nodes
    const node = svg.append("g")
      .selectAll("rect")
      .data(nodes)
      .join("rect")
      .attr("x", d => d.x0)
      .attr("y", d => d.y0)
      .attr("height", d => d.y1 - d.y0)
      .attr("width", d => d.x1 - d.x0)
      .attr("fill", d => color(d.category || 'process'))
      .attr("stroke", "#fff")
      .attr("stroke-width", 2)
      .append("title")
      .text(d => `${d.name}\n${d.value}`)

    // Add node labels
    svg.append("g")
      .selectAll("text")
      .data(nodes)
      .join("text")
      .attr("x", d => d.x0 < innerWidth / 2 ? d.x1 + 6 : d.x0 - 6)
      .attr("y", d => (d.y1 + d.y0) / 2)
      .attr("dy", "0.35em")
      .attr("text-anchor", d => d.x0 < innerWidth / 2 ? "start" : "end")
      .attr("font-family", "sans-serif")
      .attr("font-size", 12)
      .attr("fill", "#333")
      .text(d => d.name)
      .filter(d => d.x1 - d.x0 > 20)
      .append("tspan")
      .attr("x", d => d.x0 < innerWidth / 2 ? d.x1 + 6 : d.x0 - 6)
      .attr("dy", "1.2em")
      .attr("font-size", 10)
      .attr("fill", "#666")
      .text(d => `${d.value.toFixed(1)}`)

  }, [data, width, height])

  if (!data || !data.nodes || !data.links) {
    return (
      <div className="sankey-placeholder">
        <p>No data available for Sankey diagram</p>
      </div>
    )
  }

  return (
    <div className="sankey-container">
      <h4>LCA Process Flow</h4>
      <svg ref={svgRef} width={width} height={height}></svg>
      <div className="sankey-legend">
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#2563eb' }}></div>
          <span>Inputs</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#7c3aed' }}></div>
          <span>Processes</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#dc2626' }}></div>
          <span>Outputs</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#ea580c' }}></div>
          <span>Impacts</span>
        </div>
      </div>

      <style jsx>{`
        .sankey-container {
          background: white;
          border-radius: 8px;
          padding: 20px;
          margin: 20px 0;
          border: 1px solid #e5e7eb;
        }

        .sankey-container h4 {
          margin: 0 0 15px 0;
          color: #333;
          text-align: center;
        }

        .sankey-placeholder {
          padding: 40px;
          text-align: center;
          color: #6b7280;
          background: #f9fafb;
          border-radius: 8px;
        }

        .sankey-legend {
          display: flex;
          justify-content: center;
          gap: 20px;
          margin-top: 15px;
          flex-wrap: wrap;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .legend-color {
          width: 16px;
          height: 16px;
          border-radius: 2px;
        }

        .legend-item span {
          font-size: 14px;
          color: #374151;
        }

        @media (max-width: 768px) {
          .sankey-container {
            padding: 15px;
          }

          .sankey-legend {
            gap: 15px;
          }
        }
      `}</style>
    </div>
  )
}

// Helper function to generate Sankey data from LCA results
export const generateSankeyData = (results, inputData) => {
  if (!results || !inputData) return null

  const nodes = [
    // Inputs
    { name: inputData.material || 'Material', category: 'input', value: inputData.quantity || 0 },
    { name: 'Energy', category: 'input', value: inputData.energy || 0 },
    { name: 'Transportation', category: 'input', value: inputData.transportation || 0 },

    // Processes
    { name: 'Manufacturing', category: 'process', value: 0 },
    { name: 'Processing', category: 'process', value: 0 },

    // Outputs
    { name: 'Product', category: 'output', value: inputData.quantity || 0 },
    { name: 'Waste', category: 'output', value: results.wasteGenerated || 0 },

    // Impacts
    { name: 'CO₂ Emissions', category: 'impact', value: results.carbonFootprint || 0 },
    { name: 'Water Usage', category: 'impact', value: results.waterUsage || 0 },
    { name: 'Energy Consumption', category: 'impact', value: results.energyUsage || 0 }
  ]

  const links = [
    // Input to Process
    { source: 0, target: 3, value: inputData.quantity || 0 }, // Material to Manufacturing
    { source: 1, target: 4, value: inputData.energy || 0 }, // Energy to Processing
    { source: 2, target: 3, value: inputData.transportation || 0 }, // Transportation to Manufacturing

    // Process to Output
    { source: 3, target: 5, value: inputData.quantity || 0 }, // Manufacturing to Product
    { source: 3, target: 6, value: results.wasteGenerated || 0 }, // Manufacturing to Waste

    // Process to Impact
    { source: 3, target: 7, value: (results.breakdown?.material || 0) + (results.breakdown?.transportation || 0) }, // Manufacturing to CO₂
    { source: 4, target: 7, value: results.breakdown?.energy || 0 }, // Processing to CO₂
    { source: 3, target: 8, value: results.waterUsage || 0 }, // Manufacturing to Water
    { source: 4, target: 9, value: results.energyUsage || 0 } // Processing to Energy Consumption
  ]

  return { nodes, links }
}

export default SankeyDiagram