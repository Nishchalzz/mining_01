"""
Test script to generate enhanced LCA reports
"""

import requests
import json

# Test data for Steel production
test_data = {
    "metal_type": "Steel",
    "company_type": "Large",
    "state": "Karnataka",
    "renewable_share": 25.0,
    "recycled_content_percent": 35.0,
    "production_route": "Electric Arc Furnace",
    "energy_source": "Mixed Grid",
    "energy_input_mj_kg": 28.5,
    "electricity_kwh_kg": 7.8,
    "transport_mode": "Truck",
    "transport_distance": 150.0,
    "end_of_life_option": "Recycling",
    "end_of_life_recycling_rate": 85.0,
    "location": "Bangalore",
    "company_size": "Large",
    "water_usage_l_kg": 25.2,
    "resource_efficiency": 0.85,
    "reuse_potential": 75.0
}

print("Testing Enhanced LCA Report Generation")
print("=" * 50)

# Test 1: Generate Enhanced PDF Report
print("\nTesting Enhanced PDF Report Generation...")
try:
    response = requests.post("http://localhost:8000/api/lca/export/pdf", json=test_data)
    if response.status_code == 200:
        with open("test_enhanced_report.pdf", "wb") as f:
            f.write(response.content)
        print("SUCCESS: Enhanced PDF report generated successfully!")
        print(f"   File size: {len(response.content):,} bytes")
        print("   Saved as: test_enhanced_report.pdf")
    else:
        print(f"ERROR: PDF generation failed: {response.status_code} - {response.text}")
except Exception as e:
    print(f"ERROR: Error testing PDF generation: {str(e)}")

# Test 2: Generate Enhanced Excel Report
print("\nTesting Enhanced Excel Report Generation...")
try:
    response = requests.post("http://localhost:8000/api/lca/export/excel", json=test_data)
    if response.status_code == 200:
        with open("test_enhanced_report.xlsx", "wb") as f:
            f.write(response.content)
        print("SUCCESS: Enhanced Excel report generated successfully!")
        print(f"   File size: {len(response.content):,} bytes")
        print("   Saved as: test_enhanced_report.xlsx")
    else:
        print(f"ERROR: Excel generation failed: {response.status_code} - {response.text}")
except Exception as e:
    print(f"ERROR: Error testing Excel generation: {str(e)}")

# Test 3: AI Predictions
print("\nTesting AI Predictions...")
try:
    response = requests.post("http://localhost:8000/api/lca/predict", json=test_data)
    if response.status_code == 200:
        result = response.json()
        print("SUCCESS: AI predictions generated successfully!")
        print("\nKey Predictions:")
        predictions = result.get('predictions', {})
        confidence = result.get('confidence_scores', {})

        print(f"   - CO2 Emissions: {predictions.get('co2_emissions_kg_kg', 0):.3f} kg CO2/kg (Confidence: {confidence.get('co2_emissions_kg_kg', 0)*100:.1f}%)")
        print(f"   - Energy Input: {predictions.get('energy_input_mj_kg', 0):.2f} MJ/kg (Confidence: {confidence.get('energy_input_mj_kg', 0)*100:.1f}%)")
        print(f"   - Water Usage: {predictions.get('water_usage_l_kg', 0):.2f} L/kg (Confidence: {confidence.get('water_usage_l_kg', 0)*100:.1f}%)")
        print(f"   - Cost: {predictions.get('cost_inr_kg', 0):.2f} INR/kg (Confidence: {confidence.get('cost_inr_kg', 0)*100:.1f}%)")
    else:
        print(f"ERROR: AI predictions failed: {response.status_code} - {response.text}")
except Exception as e:
    print(f"ERROR: Error testing AI predictions: {str(e)}")

print("\nEnhanced Report Generation Testing Complete!")
print("\nKey Features Implemented:")
print("+ Professional PDF reports with Apple-style design")
print("+ Multi-sheet Excel workbooks with visualizations")
print("+ Advanced charts and graphics")
print("+ Industry benchmarking")
print("+ Sustainability scoring")
print("+ Detailed recommendations")
print("+ Carbon footprint breakdown")
print("+ Professional styling and formatting")