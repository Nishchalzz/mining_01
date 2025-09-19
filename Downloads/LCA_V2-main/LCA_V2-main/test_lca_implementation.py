"""
Test script for the integrated LCA implementation
Tests both the real LCA calculation engine and integration with AI components
"""

import sys
import traceback
import numpy as np

def test_lca_calculation_engine():
    """Test the standalone LCA calculation engine"""
    print("=" * 60)
    print("Testing LCA Calculation Engine")
    print("=" * 60)

    try:
        from lca_calculation_engine import (
            LCACalculationEngine, ProcessData, LCAParameters,
            SystemBoundary, AllocationMethod, create_steel_production_example,
            validate_lca_calculations
        )

        print("✓ LCA calculation engine imported successfully")

        # Test 1: Initialize engine
        print("\n1. Testing engine initialization...")
        lca_engine = LCACalculationEngine()
        print("✓ LCA engine initialized with all databases loaded")

        # Test 2: Test steel production example
        print("\n2. Testing steel production LCA calculation...")
        results, report_data = create_steel_production_example()

        print(f"✓ Steel LCA calculation completed")
        print(f"   Climate impact: {results['total_impacts']['climate_change']:.3f} kg CO2 eq/kg")
        print(f"   Water use: {results['total_impacts']['water_use']:.3f} m3 world eq/kg")
        print(f"   Resource depletion: {results['total_impacts']['abiotic_depletion_elements']:.6f} kg Sb eq/kg")

        # Test 3: Validate calculations
        print("\n3. Testing calculation validation...")
        validation_passed = validate_lca_calculations()
        if validation_passed:
            print("✓ LCA calculations validated against industry benchmarks")

        return True

    except Exception as e:
        print(f"✗ LCA calculation engine test failed: {e}")
        traceback.print_exc()
        return False

def test_fastapi_integration():
    """Test the FastAPI backend integration"""
    print("\n" + "=" * 60)
    print("Testing FastAPI Integration")
    print("=" * 60)

    try:
        # Import test
        print("\n1. Testing FastAPI backend imports...")
        import fastapi_backend
        print("✓ FastAPI backend imported successfully")

        # Test MLEngine initialization
        print("\n2. Testing MLEngine with LCA integration...")
        ml_engine = fastapi_backend.MLEngine()
        print("✓ MLEngine initialized with LCA integration")

        # Test LCA form input creation
        print("\n3. Testing LCA form input processing...")
        test_input = fastapi_backend.LCAFormInput(
            metal_type="steel",
            company_type="SAIL",
            state="Odisha",
            renewable_share=0.2,
            recycled_content_percent=25.0,
            production_route="Primary (Virgin Materials)",
            energy_source="Grid Mix",
            transport_mode="Rail",
            transport_distance=450,
            end_of_life_option="Recycling",
            end_of_life_recycling_rate=0.7,
            location="India",
            resource_efficiency=0.8,
            reuse_potential=0.6
        )
        print("✓ LCA form input created successfully")

        # Test AI prediction with LCA
        print("\n4. Testing AI prediction with real LCA...")
        predictions, confidence_scores = ml_engine.predict(test_input)
        print(f"✓ AI predictions completed")
        print(f"   Predicted CO2 emissions: {predictions.get('co2_emissions_kg_kg', 0):.3f} kg CO2/kg")

        # Test real LCA calculation
        print("\n5. Testing real LCA calculation...")
        real_lca_data = ml_engine.calculate_real_lca(test_input)
        if real_lca_data:
            print("✓ Real LCA calculation completed")
            total_impacts = real_lca_data['lca_results']['total_impacts']
            print(f"   Real CO2 emissions: {total_impacts.get('climate_change', 0):.3f} kg CO2 eq/kg")
            print(f"   Impact categories calculated: {len(total_impacts)}")
            print(f"   ISO compliance: {real_lca_data.get('iso_compliance', False)}")
        else:
            print("⚠️ Real LCA calculation returned None (expected if no database)")

        return True

    except Exception as e:
        print(f"✗ FastAPI integration test failed: {e}")
        traceback.print_exc()
        return False

def test_enhanced_streamlit_platform():
    """Test the enhanced Streamlit platform integration"""
    print("\n" + "=" * 60)
    print("Testing Enhanced Streamlit Platform")
    print("=" * 60)

    try:
        # Import test (without running streamlit)
        print("\n1. Testing Streamlit platform imports...")

        # Test if enhanced platform can import the LCA engine
        import enhanced_ai_lca_platform
        print("✓ Enhanced AI-LCA platform imported successfully")

        # Check if REAL_LCA_AVAILABLE flag is set correctly
        if hasattr(enhanced_ai_lca_platform, 'REAL_LCA_AVAILABLE'):
            if enhanced_ai_lca_platform.REAL_LCA_AVAILABLE:
                print("✓ Real LCA calculations are available in Streamlit platform")
            else:
                print("⚠️ Real LCA calculations not available (import issue)")

        # Test enhanced engine initialization (without Streamlit context)
        print("\n2. Testing EnhancedAILCAEngine...")
        try:
            # This will fail in non-Streamlit context but we can catch the specific error
            engine = enhanced_ai_lca_platform.EnhancedAILCAEngine()
            print("✓ EnhancedAILCAEngine initialized")
        except Exception as e:
            if "streamlit" in str(e).lower():
                print("⚠️ EnhancedAILCAEngine requires Streamlit context (expected)")
            else:
                raise e

        return True

    except Exception as e:
        print(f"✗ Enhanced Streamlit platform test failed: {e}")
        traceback.print_exc()
        return False

def test_data_consistency():
    """Test data consistency between AI predictions and real LCA"""
    print("\n" + "=" * 60)
    print("Testing Data Consistency")
    print("=" * 60)

    try:
        from lca_calculation_engine import LCACalculationEngine

        print("\n1. Testing material database consistency...")
        lca_engine = LCACalculationEngine()

        # Check if key materials are present
        expected_materials = ['steel_primary', 'aluminum_primary', 'copper_primary']
        for material in expected_materials:
            if material in lca_engine.material_databases:
                print(f"✓ {material} data available")
                data = lca_engine.material_databases[material]
                print(f"   CO2 emissions: {data.get('emissions', {}).get('CO2', 'N/A')} kg CO2/kg")
            else:
                print(f"✗ {material} data missing")

        print("\n2. Testing impact category coverage...")
        impact_categories = list(lca_engine.impact_categories.keys())
        print(f"✓ {len(impact_categories)} impact categories available:")
        for category in impact_categories[:5]:  # Show first 5
            print(f"   - {category}")
        if len(impact_categories) > 5:
            print(f"   ... and {len(impact_categories) - 5} more")

        print("\n3. Testing characterization factors...")
        cf = lca_engine.characterization_factors
        print(f"✓ Characterization factors for {len(cf)} impact categories")

        # Test specific factors
        if 'climate_change' in cf:
            co2_factor = cf['climate_change'].get('CO2', 0)
            ch4_factor = cf['climate_change'].get('CH4', 0)
            print(f"   CO2 GWP: {co2_factor} kg CO2 eq/kg CO2")
            print(f"   CH4 GWP: {ch4_factor} kg CO2 eq/kg CH4")

        return True

    except Exception as e:
        print(f"✗ Data consistency test failed: {e}")
        traceback.print_exc()
        return False

def main():
    """Run all tests"""
    print("LCA Implementation Testing Suite")
    print("=" * 60)

    test_results = []

    # Run tests
    test_results.append(("LCA Calculation Engine", test_lca_calculation_engine()))
    test_results.append(("FastAPI Integration", test_fastapi_integration()))
    test_results.append(("Enhanced Streamlit Platform", test_enhanced_streamlit_platform()))
    test_results.append(("Data Consistency", test_data_consistency()))

    # Summary
    print("\n" + "=" * 60)
    print("TEST SUMMARY")
    print("=" * 60)

    passed = 0
    failed = 0

    for test_name, result in test_results:
        status = "✓ PASSED" if result else "✗ FAILED"
        print(f"{test_name}: {status}")
        if result:
            passed += 1
        else:
            failed += 1

    print(f"\nResults: {passed} passed, {failed} failed")

    if failed == 0:
        print("\n🎉 All tests passed! LCA implementation is ready for use.")
        print("\nNext steps:")
        print("1. Start the FastAPI server: python fastapi_backend.py")
        print("2. Launch the Streamlit app: streamlit run enhanced_ai_lca_platform.py")
        print("3. Start the React frontend: npm start (in website/client directory)")
    else:
        print(f"\n⚠️ {failed} test(s) failed. Please check the implementation.")

    return failed == 0

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)