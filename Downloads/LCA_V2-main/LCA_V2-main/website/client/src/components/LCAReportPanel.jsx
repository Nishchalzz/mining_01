import React, { useState } from "react";
import axios from "axios";

const LCAReportPanel = ({ formData, predictions, confidences }) => {
  const [generating, setGenerating] = useState(false);
  const [reportData, setReportData] = useState(null);

  const generateDetailedReport = async () => {
    if (!formData || !predictions) {
      alert("Please run LCA analysis first!");
      return;
    }

    setGenerating(true);

    try {
      const response = await axios.post("http://localhost:8000/api/lca/detailed-report", formData);
      setReportData(response.data);
    } catch (error) {
      console.error("Report generation failed:", error);
      alert("Failed to generate detailed report. Please ensure the server is running.");
    } finally {
      setGenerating(false);
    }
  };

  const exportToPDF = async () => {
    try {
      const response = await axios.post("http://localhost:8000/api/lca/export/pdf", formData, {
        responseType: 'blob'
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `LCA_Report_${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("PDF export failed:", error);
      alert("Failed to export PDF report.");
    }
  };

  const exportToExcel = async () => {
    try {
      const response = await axios.post("http://localhost:8000/api/lca/export/excel", formData, {
        responseType: 'blob'
      });

      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `LCA_Report_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Excel export failed:", error);
      alert("Failed to export Excel report.");
    }
  };

  return (
    <div style={{
      padding: "2rem",
      backgroundColor: "white",
      borderRadius: "12px",
      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
      marginTop: "2rem"
    }}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "2rem"
      }}>
        <div>
          <h2 style={{
            fontSize: "1.875rem",
            fontWeight: "bold",
            color: "#1f2937",
            margin: 0,
            marginBottom: "0.5rem"
          }}>
            📊 Professional LCA Reporting
          </h2>
          <p style={{
            fontSize: "1rem",
            color: "#6b7280",
            margin: 0
          }}>
            Generate comprehensive reports in multiple formats for stakeholders, compliance, and decision-making
          </p>
        </div>

        <div style={{ display: "flex", gap: "1rem" }}>
          <button
            onClick={generateDetailedReport}
            disabled={generating || !formData}
            style={{
              backgroundColor: generating ? "#9ca3af" : "#3b82f6",
              color: "white",
              padding: "0.75rem 1.5rem",
              fontSize: "0.875rem",
              fontWeight: "600",
              border: "none",
              borderRadius: "0.5rem",
              cursor: generating ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem"
            }}
          >
            {generating ? "Generating..." : "📋 Generate Report"}
          </button>

          <button
            onClick={exportToPDF}
            disabled={!formData}
            style={{
              backgroundColor: "#dc2626",
              color: "white",
              padding: "0.75rem 1.5rem",
              fontSize: "0.875rem",
              fontWeight: "600",
              border: "none",
              borderRadius: "0.5rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem"
            }}
          >
            📄 Export PDF
          </button>

          <button
            onClick={exportToExcel}
            disabled={!formData}
            style={{
              backgroundColor: "#16a34a",
              color: "white",
              padding: "0.75rem 1.5rem",
              fontSize: "0.875rem",
              fontWeight: "600",
              border: "none",
              borderRadius: "0.5rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem"
            }}
          >
            📊 Export Excel
          </button>
        </div>
      </div>

      {/* Report Generation Guide */}
      {!reportData && !generating && (
        <div style={{ marginBottom: "2rem" }}>
          <div style={{
            backgroundColor: "#f0f9ff",
            border: "1px solid #0ea5e9",
            borderRadius: "0.75rem",
            padding: "1.5rem",
            marginBottom: "2rem"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
              <span style={{ fontSize: "1.5rem" }}>📋</span>
              <h3 style={{ fontSize: "1.125rem", fontWeight: "600", color: "#0c4a6e", margin: 0 }}>
                Available Report Types
              </h3>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1rem" }}>
              <div style={{
                backgroundColor: "white",
                padding: "1rem",
                borderRadius: "0.5rem",
                border: "1px solid #e2e8f0"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                  <span style={{ fontSize: "1.25rem" }}>📋</span>
                  <h4 style={{ fontSize: "0.875rem", fontWeight: "600", color: "#0c4a6e", margin: 0 }}>
                    Detailed Report
                  </h4>
                </div>
                <p style={{ fontSize: "0.75rem", color: "#0369a1", margin: 0 }}>
                  Complete analysis with methodology, results, and recommendations
                </p>
              </div>
              <div style={{
                backgroundColor: "white",
                padding: "1rem",
                borderRadius: "0.5rem",
                border: "1px solid #e2e8f0"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                  <span style={{ fontSize: "1.25rem" }}>📄</span>
                  <h4 style={{ fontSize: "0.875rem", fontWeight: "600", color: "#dc2626", margin: 0 }}>
                    PDF Export
                  </h4>
                </div>
                <p style={{ fontSize: "0.75rem", color: "#b91c1c", margin: 0 }}>
                  Professional PDF for presentations and compliance
                </p>
              </div>
              <div style={{
                backgroundColor: "white",
                padding: "1rem",
                borderRadius: "0.5rem",
                border: "1px solid #e2e8f0"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                  <span style={{ fontSize: "1.25rem" }}>📊</span>
                  <h4 style={{ fontSize: "0.875rem", fontWeight: "600", color: "#16a34a", margin: 0 }}>
                    Excel Export
                  </h4>
                </div>
                <p style={{ fontSize: "0.75rem", color: "#15803d", margin: 0 }}>
                  Spreadsheet format for further analysis and calculations
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {!reportData && !generating && (
        <div style={{
          textAlign: "center",
          padding: "3rem",
          backgroundColor: "#f9fafb",
          borderRadius: "0.75rem",
          border: "2px dashed #d1d5db"
        }}>
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📊</div>
          <h3 style={{
            fontSize: "1.25rem",
            fontWeight: "600",
            color: "#374151",
            marginBottom: "0.5rem"
          }}>
            Professional LCA Report Generator
          </h3>
          <p style={{ color: "#6b7280", marginBottom: "1.5rem" }}>
            Generate comprehensive ISO 14040/44 compliant reports with detailed impact analysis,
            recommendations, and professional documentation.
          </p>
          <div style={{ fontSize: "0.875rem", color: "#6b7280" }}>
            Click "Generate Report" to create a detailed environmental assessment
          </div>
        </div>
      )}

      {generating && (
        <div style={{
          textAlign: "center",
          padding: "3rem",
          backgroundColor: "#fef3c7",
          borderRadius: "0.75rem",
          border: "2px solid #f59e0b"
        }}>
          <div style={{
            display: "inline-block",
            width: "3rem",
            height: "3rem",
            border: "4px solid #fed7aa",
            borderTop: "4px solid #f59e0b",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
            marginBottom: "1rem"
          }} />
          <h3 style={{
            fontSize: "1.25rem",
            fontWeight: "600",
            color: "#92400e",
            marginBottom: "0.5rem"
          }}>
            Generating Professional Report...
          </h3>
          <p style={{ color: "#92400e" }}>
            Creating comprehensive LCA documentation with ISO compliance
          </p>
        </div>
      )}

      {reportData && (
        <div>
          {/* Study Information */}
          <div style={{ marginBottom: "2rem" }}>
            <h3 style={{
              fontSize: "1.25rem",
              fontWeight: "600",
              color: "#1f2937",
              marginBottom: "1rem",
              borderLeft: "4px solid #3b82f6",
              paddingLeft: "0.5rem"
            }}>
              📋 Study Information
            </h3>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
              gap: "1rem",
              backgroundColor: "#f8fafc",
              padding: "1.5rem",
              borderRadius: "0.5rem"
            }}>
              <div>
                <div style={{ fontWeight: "600", color: "#374151", marginBottom: "0.25rem" }}>
                  Functional Unit
                </div>
                <div style={{ color: "#6b7280" }}>
                  {reportData.study_information?.functional_unit}
                </div>
              </div>
              <div>
                <div style={{ fontWeight: "600", color: "#374151", marginBottom: "0.25rem" }}>
                  System Boundary
                </div>
                <div style={{ color: "#6b7280" }}>
                  {reportData.study_information?.system_boundary}
                </div>
              </div>
              <div>
                <div style={{ fontWeight: "600", color: "#374151", marginBottom: "0.25rem" }}>
                  Methodology
                </div>
                <div style={{ color: "#6b7280" }}>
                  {reportData.study_information?.methodology}
                </div>
              </div>
              <div>
                <div style={{ fontWeight: "600", color: "#374151", marginBottom: "0.25rem" }}>
                  Geographic Scope
                </div>
                <div style={{ color: "#6b7280" }}>
                  {reportData.study_information?.geographical_scope}
                </div>
              </div>
            </div>
          </div>

          {/* Key Findings */}
          {reportData.interpretation?.key_findings && (
            <div style={{ marginBottom: "2rem" }}>
              <h3 style={{
                fontSize: "1.25rem",
                fontWeight: "600",
                color: "#1f2937",
                marginBottom: "1rem",
                borderLeft: "4px solid #16a34a",
                paddingLeft: "0.5rem"
              }}>
                🔍 Key Findings
              </h3>
              <div style={{
                backgroundColor: "#f0fdf4",
                padding: "1.5rem",
                borderRadius: "0.5rem",
                border: "1px solid #16a34a"
              }}>
                {reportData.interpretation.key_findings.map((finding, index) => (
                  <div key={index} style={{
                    marginBottom: index < reportData.interpretation.key_findings.length - 1 ? "0.75rem" : "0",
                    fontSize: "0.95rem",
                    color: "#15803d"
                  }}>
                    • {finding}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          {reportData.recommendations && reportData.recommendations.length > 0 && (
            <div style={{ marginBottom: "2rem" }}>
              <h3 style={{
                fontSize: "1.25rem",
                fontWeight: "600",
                color: "#1f2937",
                marginBottom: "1rem",
                borderLeft: "4px solid #f59e0b",
                paddingLeft: "0.5rem"
              }}>
                💡 Environmental Improvement Recommendations
              </h3>
              <div style={{
                backgroundColor: "#fffbeb",
                padding: "1.5rem",
                borderRadius: "0.5rem",
                border: "1px solid #f59e0b"
              }}>
                {reportData.recommendations.map((rec, index) => (
                  <div key={index} style={{
                    marginBottom: index < reportData.recommendations.length - 1 ? "0.75rem" : "0",
                    fontSize: "0.95rem",
                    color: "#92400e"
                  }}>
                    {index + 1}. {rec}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Efficiency Indicators */}
          {reportData.efficiency_indicators && (
            <div style={{ marginBottom: "2rem" }}>
              <h3 style={{
                fontSize: "1.25rem",
                fontWeight: "600",
                color: "#1f2937",
                marginBottom: "1rem",
                borderLeft: "4px solid #8b5cf6",
                paddingLeft: "0.5rem"
              }}>
                📊 Performance Indicators
              </h3>
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "1rem"
              }}>
                {reportData.efficiency_indicators.carbon_performance && (
                  <div style={{
                    textAlign: "center",
                    padding: "1.5rem",
                    backgroundColor: "#f8fafc",
                    borderRadius: "0.5rem",
                    border: "1px solid #e2e8f0"
                  }}>
                    <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>
                      {reportData.efficiency_indicators.carbon_performance === 'Excellent' ? '🏆' :
                       reportData.efficiency_indicators.carbon_performance === 'Good' ? '✅' : '⚠️'}
                    </div>
                    <div style={{ fontWeight: "600", color: "#374151", marginBottom: "0.25rem" }}>
                      Carbon Performance
                    </div>
                    <div style={{ color: "#6b7280" }}>
                      {reportData.efficiency_indicators.carbon_performance}
                    </div>
                    {reportData.efficiency_indicators.carbon_efficiency_score && (
                      <div style={{ fontSize: "0.875rem", color: "#9ca3af", marginTop: "0.25rem" }}>
                        Score: {reportData.efficiency_indicators.carbon_efficiency_score}/100
                      </div>
                    )}
                  </div>
                )}

                {reportData.efficiency_indicators.resource_efficiency && (
                  <div style={{
                    textAlign: "center",
                    padding: "1.5rem",
                    backgroundColor: "#f8fafc",
                    borderRadius: "0.5rem",
                    border: "1px solid #e2e8f0"
                  }}>
                    <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>♻️</div>
                    <div style={{ fontWeight: "600", color: "#374151", marginBottom: "0.25rem" }}>
                      Resource Efficiency
                    </div>
                    <div style={{ color: "#6b7280" }}>
                      {reportData.efficiency_indicators.resource_efficiency}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ISO Compliance */}
          {reportData.iso_compliance && (
            <div style={{
              textAlign: "center",
              padding: "1.5rem",
              backgroundColor: "#dcfce7",
              borderRadius: "0.5rem",
              border: "1px solid #16a34a",
              marginTop: "2rem"
            }}>
              <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>✅</div>
              <div style={{ fontWeight: "600", color: "#16a34a", marginBottom: "0.5rem" }}>
                ISO 14040/44 Compliant Assessment
              </div>
              <div style={{ fontSize: "0.875rem", color: "#15803d" }}>
                This assessment follows international standards for Life Cycle Assessment
              </div>
            </div>
          )}
        </div>
      )}

      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default LCAReportPanel;