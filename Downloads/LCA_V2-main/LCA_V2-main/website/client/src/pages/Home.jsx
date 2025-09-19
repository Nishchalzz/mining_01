import React from "react";
import { Link } from "react-router-dom";

const Home = () => {
  return (
    <div>
      {/* Hero Section */}
      <section
        style={{
          background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
          color: "white",
          padding: "5rem 0",
          textAlign: "center",
        }}
      >
        <div className="container">
          <h1
            style={{
              fontSize: "3.5rem",
              fontWeight: "bold",
              marginBottom: "1.5rem",
              lineHeight: "1.1",
            }}
          >
            🤖 AI-Powered Life Cycle Assessment
          </h1>
          <p
            style={{
              fontSize: "1.25rem",
              marginBottom: "2rem",
              maxWidth: "700px",
              margin: "0 auto 2rem auto",
              opacity: "0.9",
              lineHeight: "1.6"
            }}
          >
            Transform your manufacturing processes with intelligent sustainability analysis.
            Our AI predicts missing data, calculates environmental impacts, and provides
            actionable insights to reduce your carbon footprint.
          </p>
          <div
            style={{
              display: "flex",
              gap: "1rem",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <Link
              to="/dashboard"
              className="btn"
              style={{
                background: "white",
                color: "#059669",
                padding: "1.25rem 2.5rem",
                fontSize: "1.1rem",
                fontWeight: "600",
                borderRadius: "0.75rem",
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                transition: "all 0.2s",
                transform: "scale(1)"
              }}
              onMouseOver={(e) => {
                e.target.style.transform = "scale(1.05)"
                e.target.style.boxShadow = "0 8px 20px rgba(0, 0, 0, 0.15)"
              }}
              onMouseOut={(e) => {
                e.target.style.transform = "scale(1)"
                e.target.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.1)"
              }}
            >
              🚀 Start Free Analysis
            </Link>
            <button
              className="btn"
              style={{
                background: "rgba(255, 255, 255, 0.1)",
                color: "white",
                border: "2px solid rgba(255, 255, 255, 0.3)",
                padding: "1.25rem 2.5rem",
                fontSize: "1.1rem",
                fontWeight: "500",
                borderRadius: "0.75rem",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                transition: "all 0.2s",
                backdropFilter: "blur(10px)"
              }}
              onMouseOver={(e) => {
                e.target.style.background = "rgba(255, 255, 255, 0.2)"
                e.target.style.borderColor = "rgba(255, 255, 255, 0.5)"
              }}
              onMouseOut={(e) => {
                e.target.style.background = "rgba(255, 255, 255, 0.1)"
                e.target.style.borderColor = "rgba(255, 255, 255, 0.3)"
              }}
            >
              📹 Watch Demo
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="container">
          <div className="text-center mb-8">
            <h2 className="text-4xl mb-4" style={{ fontWeight: "bold" }}>
              Why Choose AI-LCA Platform?
            </h2>
            <p
              className="text-xl"
              style={{ color: "#6b7280", maxWidth: "600px", margin: "0 auto" }}
            >
              Advanced AI technology meets sustainability science to deliver
              actionable insights
            </p>
          </div>

          <div className="grid grid-cols-3" style={{ marginTop: "3rem" }}>
            <div className="card text-center">
              <div
                style={{
                  width: "60px",
                  height: "60px",
                  background: "#10b981",
                  borderRadius: "50%",
                  margin: "0 auto 1rem auto",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.5rem",
                }}
              ></div>
              <h3 className="text-xl mb-4" style={{ fontWeight: "600" }}>
                AI-Powered Analysis
              </h3>
              <p style={{ color: "#6b7280" }}>
                Machine learning algorithms automatically fill missing data and
                provide accurate predictions
              </p>
            </div>

            <div className="card text-center">
              <div
                style={{
                  width: "60px",
                  height: "60px",
                  background: "#10b981",
                  borderRadius: "50%",
                  margin: "0 auto 1rem auto",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.5rem",
                }}
              ></div>
              <h3 className="text-xl mb-4" style={{ fontWeight: "600" }}>
                Blockchain Verification
              </h3>
              <p style={{ color: "#6b7280" }}>
                Immutable ledger ensures transparency and traceability of
                sustainability claims
              </p>
            </div>

            <div className="card text-center">
              <div
                style={{
                  width: "60px",
                  height: "60px",
                  background: "#10b981",
                  borderRadius: "50%",
                  margin: "0 auto 1rem auto",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.5rem",
                }}
              >
                💳
              </div>
              <h3 className="text-xl mb-4" style={{ fontWeight: "600" }}>
                Carbon Credits
              </h3>
              <p style={{ color: "#6b7280" }}>
                Automatically mint and trade carbon credits based on verified
                emission reductions
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section style={{ background: "#f9fafb" }} className="py-16">
        <div className="container">
          <div className="grid grid-cols-3 text-center">
            <div>
              <div
                style={{
                  fontSize: "3rem",
                  fontWeight: "bold",
                  color: "#059669",
                }}
              >
                50%
              </div>
              <p style={{ fontSize: "1.1rem", color: "#6b7280" }}>
                Carbon Footprint Reduction
              </p>
            </div>
            <div>
              <div
                style={{
                  fontSize: "3rem",
                  fontWeight: "bold",
                  color: "#059669",
                }}
              >
                95%
              </div>
              <p style={{ fontSize: "1.1rem", color: "#6b7280" }}>
                Prediction Accuracy
              </p>
            </div>
            <div>
              <div
                style={{
                  fontSize: "3rem",
                  fontWeight: "bold",
                  color: "#059669",
                }}
              >
                30%
              </div>
              <p style={{ fontSize: "1.1rem", color: "#6b7280" }}>
                Faster Analysis
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="container text-center">
          <h2 className="text-3xl mb-4" style={{ fontWeight: "bold" }}>
            Ready to Transform Your Sustainability Practices?
          </h2>
          <p className="text-xl mb-8" style={{ color: "#6b7280" }}>
            Join leading manufacturers already using AI-LCA Platform
          </p>
          <Link
            to="/dashboard"
            className="btn btn-primary"
            style={{
              padding: "1rem 2rem",
              fontSize: "1.1rem",
            }}
          >
            Start Your Free Trial
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
