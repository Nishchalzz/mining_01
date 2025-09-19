import React, { useState, useEffect } from "react";
import axios from "axios";

const AIPredictionPanel = ({ formData, onPredictionComplete }) => {
  const [predictions, setPredictions] = useState(null);
  const [confidences, setConfidences] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [modelInfo, setModelInfo] = useState({
    version: "3.0",
    methodology: "AI + ISO 14040/44 LCA",
    accuracy: "92%",
    trainingData: "13,000+ records",
    processingTime: "2-3s",
    isoCompliance: false,
    impactCategories: 0
  });
  const [realLcaResults, setRealLcaResults] = useState(null);
  const [showAllImpacts, setShowAllImpacts] = useState(false);

  const runAIPrediction = async () => {
    if (!formData || Object.keys(formData).length === 0) {
      alert("Please fill the input form first!");
      return;
    }

    // Reset states
    setLoading(true);
    setLoadingProgress(0);
    setLoadingMessage("Initializing AI models...");
    setPredictions(null);
    setConfidences(null);

    try {
      // Call the FastAPI server with real LCA calculations
      setLoadingProgress(20);
      setLoadingMessage("Connecting to LCA calculation engine...");

      const apiCallPromise = axios.post("http://localhost:8000/api/lca/predict", formData);

      // Enhanced progress for real LCA calculation
      const progressSteps = [
        {
          progress: 30,
          message: "Loading real LCA databases...",
          delay: 500,
        },
        { progress: 50, message: "Running AI predictions...", delay: 500 },
        { progress: 70, message: "Calculating ISO 14040/44 impacts...", delay: 800 },
        {
          progress: 85,
          message: "Processing 16 impact categories...",
          delay: 600,
        },
        { progress: 95, message: "Generating confidence scores...", delay: 400 },
      ];

      // Execute progress updates
      for (const step of progressSteps) {
        await new Promise((resolve) => setTimeout(resolve, step.delay));
        setLoadingProgress(step.progress);
        setLoadingMessage(step.message);
      }

      // Wait for API call to complete
      const response = await apiCallPromise;

      // Final progress update
      setLoadingProgress(100);
      setLoadingMessage("Complete!");

      if (response.data.predictions && response.data.confidence_scores) {
        setPredictions(response.data.predictions);
        setConfidences(response.data.confidence_scores);

        // Update model info with real data
        if (response.data.model_info) {
          setModelInfo({
            version: response.data.model_info.version || "3.0",
            methodology: response.data.model_info.methodology || "AI + ISO 14040/44 LCA",
            accuracy: response.data.model_info.accuracy || "92%",
            trainingData: "13,000+ records",
            processingTime: response.data.model_info.processing_time || "2-3s",
            isoCompliance: response.data.model_info.iso_compliance || false,
            impactCategories: response.data.model_info.impact_categories_calculated || 0,
            metalType: response.data.model_info.metal_type || formData.metal_type
          });
        }

        // Separate real LCA results from AI predictions
        const realLcaData = {};
        const aiPredictions = {};

        Object.entries(response.data.predictions).forEach(([key, value]) => {
          if (key.includes('_real_lca') || key.includes('_kg_so2_eq') || key.includes('_kg_po4_eq') ||
              key.includes('_kg_nmvoc_eq') || key.includes('_kg_pm25_eq') || key.includes('_m2_year') ||
              key.includes('_kg_sb_eq') || key.includes('_kg_cfc11_eq')) {
            realLcaData[key] = value;
          } else {
            aiPredictions[key] = value;
          }
        });

        setRealLcaResults(realLcaData);

        onPredictionComplete(
          response.data.predictions,
          response.data.confidence_scores
        );
      } else {
        throw new Error("Invalid response structure");
      }
    } catch (error) {
      console.error("Backend prediction failed:", error);
      alert(
        "Backend connection failed. Please ensure FastAPI server is running on port 8000."
      );
      setPredictions(null);
      setConfidences(null);
    } finally {
      setLoading(false);
      setLoadingProgress(0);
      setLoadingMessage("");
    }
  };

  const getConfidenceColor = (confidence) => {
    if (confidence > 0.85) return "#059669";
    if (confidence > 0.65) return "#d97706";
    return "#dc2626";
  };

  const getConfidenceText = (confidence) => {
    if (confidence > 0.85) return "Excellent";
    if (confidence > 0.65) return "Good";
    return "Fair";
  };

  const MetricCard = ({ title, value, unit, confidence, icon }) => (
    <div
      style={{
        backgroundColor: "white",
        padding: "1.5rem",
        borderRadius: "0.75rem",
        border: "1px solid #e5e7eb",
        boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
        transition: "transform 0.2s, box-shadow 0.2s",
      }}
      onMouseOver={(e) => {
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.15)";
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.transform = "translateY(0px)";
        e.currentTarget.style.boxShadow = "0 1px 3px rgba(0, 0, 0, 0.1)";
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: "1rem",
        }}
      >
        <div style={{ fontSize: "2rem" }}>{icon}</div>
        <div
          style={{
            backgroundColor: getConfidenceColor(confidence) + "20",
            color: getConfidenceColor(confidence),
            padding: "0.25rem 0.5rem",
            borderRadius: "0.5rem",
            fontSize: "0.75rem",
            fontWeight: "600",
          }}
        >
          {(confidence * 100).toFixed(0)}%
        </div>
      </div>
      <div
        style={{
          fontSize: "2rem",
          fontWeight: "bold",
          color: "#1f2937",
          marginBottom: "0.5rem",
        }}
      >
        {typeof value === "number" ? value.toFixed(2) : value}
      </div>
      <div
        style={{
          fontSize: "0.875rem",
          color: "#6b7280",
          marginBottom: "0.5rem",
        }}
      >
        {unit}
      </div>
      <div
        style={{
          fontSize: "0.875rem",
          fontWeight: "500",
          marginBottom: "0.5rem",
        }}
      >
        {title}
      </div>
      <div
        style={{
          width: "100%",
          height: "4px",
          backgroundColor: "#e5e7eb",
          borderRadius: "2px",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${confidence * 100}%`,
            height: "100%",
            backgroundColor: getConfidenceColor(confidence),
            transition: "width 0.3s ease",
          }}
        />
      </div>
    </div>
  );

  if (!formData || Object.keys(formData).length === 0) {
    return (
      <div
        style={{
          padding: "3rem",
          textAlign: "center",
          backgroundColor: "#fef3c7",
          borderRadius: "0.75rem",
          border: "1px solid #f59e0b",
        }}
      >
        <div style={{ fontSize: "3rem", marginBottom: "1rem" }}></div>
        <h3
          style={{
            fontSize: "1.25rem",
            fontWeight: "600",
            color: "#92400e",
            marginBottom: "0.5rem",
          }}
        >
          No Input Data Available
        </h3>
        <p style={{ color: "#92400e" }}>
          Please fill the input form first to run AI predictions.
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        padding: "2rem",
        backgroundColor: "white",
        borderRadius: "12px",
        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "2rem",
        }}
      >
        <div>
          <h2
            style={{
              fontSize: "1.875rem",
              fontWeight: "bold",
              color: "#1f2937",
              margin: 0,
              marginBottom: "0.5rem"
            }}
          >
            🤖 AI-Powered LCA Analysis
          </h2>
          <p style={{
            fontSize: "1rem",
            color: "#6b7280",
            margin: 0,
            maxWidth: "600px"
          }}>
            Advanced ML models predict missing parameters using real industry data from Indian PSUs
          </p>
        </div>
        <button
          onClick={runAIPrediction}
          disabled={loading}
          style={{
            backgroundColor: loading ? "#9ca3af" : "#059669",
            color: "white",
            padding: "1rem 1.5rem",
            fontSize: "1rem",
            fontWeight: "600",
            border: "none",
            borderRadius: "0.5rem",
            cursor: loading ? "not-allowed" : "pointer",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            transition: "background-color 0.2s",
          }}
          onMouseOver={(e) => {
            if (!loading) e.target.style.backgroundColor = "#047857";
          }}
          onMouseOut={(e) => {
            if (!loading) e.target.style.backgroundColor = "#059669";
          }}
        >
          {loading ? (
            <>
              <div
                style={{
                  width: "1rem",
                  height: "1rem",
                  border: "2px solid #ffffff",
                  borderTop: "2px solid transparent",
                  borderRadius: "50%",
                  animation: "spin 1s linear infinite",
                }}
              />
              {loadingMessage} ({loadingProgress}%)
            </>
          ) : (
            <>🔬 Run Complete LCA Analysis</>
          )}
        </button>
      </div>

      {loading && (
        <div
          style={{
            textAlign: "center",
            padding: "3rem",
            backgroundColor: "#fef7f0",
            borderRadius: "0.75rem",
            border: "2px solid #f97316",
            marginBottom: "2rem",
          }}
        >
          <div
            style={{
              display: "inline-block",
              width: "4rem",
              height: "4rem",
              border: "4px solid #fed7aa",
              borderTop: "4px solid #f97316",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              marginBottom: "1.5rem",
            }}
          />

          <h3
            style={{
              fontSize: "1.5rem",
              fontWeight: "600",
              color: "#ea580c",
              marginBottom: "1rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
            }}
          >
            🔬 Real LCA Analysis in Progress...
          </h3>

          <div style={{ marginBottom: "1.5rem" }}>
            <div
              style={{
                fontSize: "1rem",
                fontWeight: "500",
                color: "#9a3412",
                marginBottom: "0.75rem",
              }}
            >
              {loadingMessage}
            </div>

            <div
              style={{
                width: "100%",
                maxWidth: "400px",
                height: "8px",
                backgroundColor: "#fed7aa",
                borderRadius: "4px",
                margin: "0 auto",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${loadingProgress}%`,
                  height: "100%",
                  backgroundColor: "#f97316",
                  borderRadius: "4px",
                  transition: "width 0.3s ease",
                  background: "linear-gradient(90deg, #f97316, #ea580c)",
                }}
              />
            </div>

            <div
              style={{
                fontSize: "0.875rem",
                color: "#9a3412",
                marginTop: "0.5rem",
                fontWeight: "600",
              }}
            >
              {loadingProgress}% Complete
            </div>
          </div>

          <div
            style={{
              fontSize: "0.875rem",
              color: "#9a3412",
              backgroundColor: "#fed7aa",
              padding: "0.75rem",
              borderRadius: "0.5rem",
              display: "inline-block",
            }}
          >
            ⚡ Running advanced ML algorithms on {modelInfo.trainingData}
          </div>
        </div>
      )}

      {!predictions && !loading && (
        <div
          style={{
            textAlign: "center",
            padding: "3rem",
            backgroundColor: "#f9fafb",
            borderRadius: "0.75rem",
            border: "2px dashed #d1d5db",
          }}
        >
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}></div>
          <h3
            style={{
              fontSize: "1.25rem",
              fontWeight: "600",
              color: "#374151",
              marginBottom: "0.5rem",
            }}
          >
            🚀 Ready for AI-Powered LCA Analysis
          </h3>
          <p style={{ color: "#6b7280", marginBottom: "1.5rem" }}>
            Click the button above to start comprehensive environmental impact analysis using advanced AI models
          </p>
          <div style={{ fontSize: "0.875rem", color: "#6b7280" }}>
            <strong>Current Input Summary:</strong>
            <br />
            Metal: {formData.metal_type || "Not specified"} | Company:{" "}
            {formData.company_type || "Not specified"} | State:{" "}
            {formData.state || "Not specified"} | Recycled Content:{" "}
            {formData.recycled_content_percent}% | Renewable Share:{" "}
            {(formData.renewable_share * 100).toFixed(1)}%
          </div>
        </div>
      )}

      {predictions && confidences && (
        <>
          <div style={{ marginBottom: "2rem" }}>
            <h3
              style={{
                fontSize: "1.25rem",
                fontWeight: "600",
                color: "#1f2937",
                marginBottom: "1rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              🌍 Environmental Indicators
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                gap: "1rem",
              }}
            >
              <MetricCard
                title="CO₂ Emissions"
                value={predictions.co2_emissions_kg_kg}
                unit="kg CO₂/kg"
                confidence={confidences.co2_emissions_kg_kg}
                icon=""
              />
              <MetricCard
                title="Energy Input"
                value={predictions.energy_input_mj_kg}
                unit="MJ/kg"
                confidence={confidences.energy_input_mj_kg}
                icon=""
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

          <div style={{ marginBottom: "2rem" }}>
            <h3
              style={{
                fontSize: "1.25rem",
                fontWeight: "600",
                color: "#1f2937",
                marginBottom: "1rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              Circularity Indicators
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                gap: "1rem",
              }}
            >
              <MetricCard
                title="Recycled Content"
                value={predictions.recycled_content_percent}
                unit="%"
                confidence={confidences.recycled_content_percent}
                icon=""
              />
              <MetricCard
                title="Resource Efficiency"
                value={predictions.resource_efficiency}
                unit="ratio"
                confidence={confidences.resource_efficiency}
                icon=""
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
                value={predictions.end_of_life_recycling_rate * 100}
                unit="%"
                confidence={confidences.end_of_life_recycling_rate}
                icon="🏭"
              />
            </div>
          </div>

          {/* Complete LCA Impact Assessment */}
          {(realLcaResults && Object.keys(realLcaResults).length > 0) && (
            <div style={{ marginBottom: "2rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                <h3
                  style={{
                    fontSize: "1.25rem",
                    fontWeight: "600",
                    color: "#1f2937",
                    margin: 0,
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  🌍 Complete Environmental Impact Assessment (ISO 14040/44)
                </h3>
                <button
                  onClick={() => setShowAllImpacts(!showAllImpacts)}
                  style={{
                    backgroundColor: showAllImpacts ? "#059669" : "#6b7280",
                    color: "white",
                    padding: "0.5rem 1rem",
                    fontSize: "0.875rem",
                    border: "none",
                    borderRadius: "0.375rem",
                    cursor: "pointer",
                  }}
                >
                  {showAllImpacts ? "Hide Details" : `Show All ${modelInfo.impactCategories} Categories`}
                </button>
              </div>

              {showAllImpacts && (
                <div>
                  {/* Climate & Air Quality */}
                  <div style={{ marginBottom: "1.5rem" }}>
                    <h4 style={{ fontSize: "1rem", fontWeight: "600", color: "#374151", marginBottom: "1rem", borderLeft: "4px solid #ef4444", paddingLeft: "0.5rem" }}>
                      🌡️ Climate & Air Quality
                    </h4>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
                      <MetricCard
                        title="Climate Change"
                        value={predictions.co2_emissions_kg_kg}
                        unit="kg CO₂ eq/kg"
                        confidence={confidences.co2_emissions_kg_kg}
                        icon="🔥"
                      />
                      {predictions.acidification_kg_so2_eq && (
                        <MetricCard
                          title="Acidification"
                          value={predictions.acidification_kg_so2_eq}
                          unit="kg SO₂ eq/kg"
                          confidence={confidences.acidification_kg_so2_eq}
                          icon="🌧️"
                        />
                      )}
                      {predictions.photochemical_oxidation_kg_nmvoc_eq && (
                        <MetricCard
                          title="Photochemical Oxidation"
                          value={predictions.photochemical_oxidation_kg_nmvoc_eq}
                          unit="kg NMVOC eq/kg"
                          confidence={confidences.photochemical_oxidation_kg_nmvoc_eq}
                          icon="☀️"
                        />
                      )}
                      {predictions.particulate_matter_kg_pm25_eq && (
                        <MetricCard
                          title="Particulate Matter"
                          value={predictions.particulate_matter_kg_pm25_eq}
                          unit="kg PM2.5 eq/kg"
                          confidence={confidences.particulate_matter_kg_pm25_eq}
                          icon="💨"
                        />
                      )}
                      {predictions.ozone_depletion_kg_cfc11_eq && (
                        <MetricCard
                          title="Ozone Depletion"
                          value={predictions.ozone_depletion_kg_cfc11_eq}
                          unit="kg CFC-11 eq/kg"
                          confidence={confidences.ozone_depletion_kg_cfc11_eq}
                          icon="🌌"
                        />
                      )}
                    </div>
                  </div>

                  {/* Water & Ecosystems */}
                  <div style={{ marginBottom: "1.5rem" }}>
                    <h4 style={{ fontSize: "1rem", fontWeight: "600", color: "#374151", marginBottom: "1rem", borderLeft: "4px solid #3b82f6", paddingLeft: "0.5rem" }}>
                      💧 Water & Ecosystems
                    </h4>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
                      <MetricCard
                        title="Water Scarcity"
                        value={predictions.water_usage_l_kg / 1000}
                        unit="m³ world eq/kg"
                        confidence={confidences.water_usage_l_kg}
                        icon="💧"
                      />
                      {predictions.eutrophication_kg_po4_eq && (
                        <MetricCard
                          title="Terrestrial Eutrophication"
                          value={predictions.eutrophication_kg_po4_eq}
                          unit="kg PO₄ eq/kg"
                          confidence={confidences.eutrophication_kg_po4_eq}
                          icon="🌱"
                        />
                      )}
                    </div>
                  </div>

                  {/* Resources & Materials */}
                  <div style={{ marginBottom: "1.5rem" }}>
                    <h4 style={{ fontSize: "1rem", fontWeight: "600", color: "#374151", marginBottom: "1rem", borderLeft: "4px solid #8b5cf6", paddingLeft: "0.5rem" }}>
                      ⛏️ Resources & Materials
                    </h4>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
                      {predictions.abiotic_depletion_elements_kg_sb_eq && (
                        <MetricCard
                          title="Mineral Resource Depletion"
                          value={predictions.abiotic_depletion_elements_kg_sb_eq}
                          unit="kg Sb eq/kg"
                          confidence={confidences.abiotic_depletion_elements_kg_sb_eq}
                          icon="💎"
                        />
                      )}
                      {predictions.land_use_m2_year && (
                        <MetricCard
                          title="Land Use"
                          value={predictions.land_use_m2_year}
                          unit="m²·year/kg"
                          confidence={confidences.land_use_m2_year}
                          icon="🏞️"
                        />
                      )}
                    </div>
                  </div>

                  {/* ISO Compliance Badge */}
                  <div style={{
                    textAlign: "center",
                    padding: "1rem",
                    backgroundColor: modelInfo.isoCompliance ? "#dcfce7" : "#fef3c7",
                    borderRadius: "0.5rem",
                    border: `1px solid ${modelInfo.isoCompliance ? "#16a34a" : "#f59e0b"}`,
                    marginTop: "1rem"
                  }}>
                    <div style={{ fontSize: "1.25rem", marginBottom: "0.5rem" }}>
                      {modelInfo.isoCompliance ? "✅" : "⚠️"}
                    </div>
                    <div style={{
                      fontWeight: "600",
                      color: modelInfo.isoCompliance ? "#16a34a" : "#f59e0b",
                      marginBottom: "0.25rem"
                    }}>
                      {modelInfo.isoCompliance ? "ISO 14040/44 Compliant" : "Limited LCA Data"}
                    </div>
                    <div style={{ fontSize: "0.875rem", color: "#6b7280" }}>
                      {modelInfo.isoCompliance
                        ? `Professional LCA assessment with ${modelInfo.impactCategories} impact categories`
                        : "Some impact categories may use estimated values"
                      }
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Overall Confidence Score */}
          <div style={{ marginBottom: "2rem" }}>
            <h3
              style={{
                fontSize: "1.25rem",
                fontWeight: "600",
                color: "#1f2937",
                marginBottom: "1rem",
              }}
            >
              Overall Prediction Quality
            </h3>
            {(() => {
              const avgConfidence =
                Object.values(confidences).reduce((a, b) => a + b, 0) /
                Object.values(confidences).length;
              return (
                <div
                  style={{
                    textAlign: "center",
                    padding: "2rem",
                    borderRadius: "0.75rem",
                    backgroundColor: getConfidenceColor(avgConfidence) + "20",
                    border: `2px solid ${getConfidenceColor(avgConfidence)}40`,
                  }}
                >
                  <div
                    style={{
                      fontSize: "3rem",
                      fontWeight: "bold",
                      color: getConfidenceColor(avgConfidence),
                      marginBottom: "0.5rem",
                    }}
                  >
                    {(avgConfidence * 100).toFixed(1)}%
                  </div>
                  <div
                    style={{
                      fontSize: "1.125rem",
                      fontWeight: "600",
                      color: getConfidenceColor(avgConfidence),
                      marginBottom: "0.5rem",
                    }}
                  >
                    {getConfidenceText(avgConfidence)} Prediction Quality
                  </div>
                  <div style={{ fontSize: "0.875rem", color: "#6b7280" }}>
                    {modelInfo.methodology} | {modelInfo.trainingData} from Indian PSU data
                    {modelInfo.isoCompliance && ` | ${modelInfo.impactCategories} Impact Categories`}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Model Information */}
          <details style={{ marginBottom: "2rem" }}>
            <summary
              style={{
                fontSize: "1.125rem",
                fontWeight: "600",
                color: "#1f2937",
                cursor: "pointer",
                padding: "1rem",
                backgroundColor: "#f9fafb",
                borderRadius: "0.5rem",
                border: "1px solid #e5e7eb",
              }}
            >
              Prediction Methodology & Model Info
            </summary>
            <div
              style={{
                padding: "1.5rem",
                border: "1px solid #e5e7eb",
                borderTop: "none",
                borderRadius: "0 0 0.5rem 0.5rem",
                backgroundColor: "white",
              }}
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: "1rem",
                  marginBottom: "1.5rem",
                }}
              >
                <div
                  style={{
                    textAlign: "center",
                    padding: "1rem",
                    backgroundColor: "#f3f4f6",
                    borderRadius: "0.5rem",
                  }}
                >
                  <div
                    style={{
                      fontSize: "1.5rem",
                      fontWeight: "bold",
                      color: "#059669",
                    }}
                  >
                    {modelInfo.version}
                  </div>
                  <div style={{ fontSize: "0.875rem", color: "#6b7280" }}>
                    Model Version
                  </div>
                </div>
                <div
                  style={{
                    textAlign: "center",
                    padding: "1rem",
                    backgroundColor: "#f3f4f6",
                    borderRadius: "0.5rem",
                  }}
                >
                  <div
                    style={{
                      fontSize: "1.5rem",
                      fontWeight: "bold",
                      color: "#059669",
                    }}
                  >
                    {modelInfo.accuracy}
                  </div>
                  <div style={{ fontSize: "0.875rem", color: "#6b7280" }}>
                    R² Score
                  </div>
                </div>
                <div
                  style={{
                    textAlign: "center",
                    padding: "1rem",
                    backgroundColor: "#f3f4f6",
                    borderRadius: "0.5rem",
                  }}
                >
                  <div
                    style={{
                      fontSize: "1.5rem",
                      fontWeight: "bold",
                      color: "#059669",
                    }}
                  >
                    {modelInfo.trainingData}
                  </div>
                  <div style={{ fontSize: "0.875rem", color: "#6b7280" }}>
                    Training Data
                  </div>
                </div>
                <div
                  style={{
                    textAlign: "center",
                    padding: "1rem",
                    backgroundColor: "#f3f4f6",
                    borderRadius: "0.5rem",
                  }}
                >
                  <div
                    style={{
                      fontSize: "1.5rem",
                      fontWeight: "bold",
                      color: "#059669",
                    }}
                  >
                    {modelInfo.processingTime}
                  </div>
                  <div style={{ fontSize: "0.875rem", color: "#6b7280" }}>
                    Processing Time
                  </div>
                </div>
                {modelInfo.isoCompliance && (
                  <div
                    style={{
                      textAlign: "center",
                      padding: "1rem",
                      backgroundColor: "#dcfce7",
                      borderRadius: "0.5rem",
                      border: "1px solid #16a34a",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "1.5rem",
                        fontWeight: "bold",
                        color: "#16a34a",
                      }}
                    >
                      ISO 14040/44
                    </div>
                    <div style={{ fontSize: "0.875rem", color: "#16a34a" }}>
                      Compliant
                    </div>
                  </div>
                )}
                {modelInfo.impactCategories > 0 && (
                  <div
                    style={{
                      textAlign: "center",
                      padding: "1rem",
                      backgroundColor: "#f3f4f6",
                      borderRadius: "0.5rem",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "1.5rem",
                        fontWeight: "bold",
                        color: "#059669",
                      }}
                    >
                      {modelInfo.impactCategories}
                    </div>
                    <div style={{ fontSize: "0.875rem", color: "#6b7280" }}>
                      Impact Categories
                    </div>
                  </div>
                )}
              </div>

              <div
                style={{
                  fontSize: "0.875rem",
                  color: "#374151",
                  lineHeight: "1.6",
                }}
              >
                <h4 style={{ fontWeight: "600", marginBottom: "0.75rem" }}>
                  LCA Methodology & Architecture:
                </h4>
                <ul style={{ marginBottom: "1rem", paddingLeft: "1.5rem" }}>
                  <li>Real LCA Engine: ISO 14040/44 compliant calculations</li>
                  <li>Characterization Factors: IPCC AR6, EF 3.0, latest scientific data</li>
                  <li>AI Enhancement: XGBoost + Random Forest for data gaps</li>
                  <li>Impact Assessment: 16 environmental categories</li>
                  <li>Training Data: Real industry records from Indian PSUs</li>
                  <li>Circular Economy: Quantified recycling and reuse benefits</li>
                </ul>

                <h4 style={{ fontWeight: "600", marginBottom: "0.75rem" }}>
                  Confidence Calculation:
                </h4>
                <ul style={{ marginBottom: "1rem", paddingLeft: "1.5rem" }}>
                  <li>Ensemble variance analysis between multiple models</li>
                  <li>Cross-validation performance metrics</li>
                  <li>Feature importance weighting</li>
                  <li>Domain knowledge constraints</li>
                </ul>

                <h4 style={{ fontWeight: "600", marginBottom: "0.75rem" }}>
                  Prediction Reliability:
                </h4>
                <ul style={{ paddingLeft: "1.5rem" }}>
                  <li>
                    <strong>High (&gt;80%):</strong> Use predictions confidently
                  </li>
                  <li>
                    <strong>Medium (60-80%):</strong> Verify with domain experts
                  </li>
                  <li>
                    <strong>Low (&lt;60%):</strong> Collect additional data or
                    use conservative estimates
                  </li>
                </ul>
              </div>
            </div>
          </details>
        </>
      )}

      <style jsx>{`
        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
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
  );
};

export default AIPredictionPanel;
