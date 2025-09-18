
import pandas as pd

# Load dataset
df = pd.read_csv('final_sih_datasets/processed_data/final_combined_lca_dataset.csv', low_memory=False)

# Filter for records with valid metal types
metal_df = df[df['metal_type'].notna() & (df['metal_type'] != 'Unknown')]

print("Dataset shape:", df.shape)
print("Metal records shape:", metal_df.shape)
print("\nMetal types:", metal_df['metal_type'].value_counts())

# Check target columns
targets = ['energy_input_mj_kg', 'electricity_kwh_kg', 'co2_emissions_kg_kg', 'water_usage_l_kg', 'cost_inr_kg']
available_targets = [col for col in targets if col in metal_df.columns]
print("\nAvailable target columns:", available_targets)

# Check feature columns
feature_cols = ['metal_type', 'company_type', 'state', 'renewable_share', 'recycled_content_percent']
available_features = [col for col in feature_cols if col in metal_df.columns]
print("Available feature columns:", available_features)

# Sample data
if available_targets and available_features:
    sample_cols = available_features + available_targets
    print("\nSample record:")
    sample = metal_df[sample_cols].dropna().head(1)
    if not sample.empty:
        print(sample.to_dict('records')[0])
    else:
        print("No complete records found")
        print("\nFirst record with available columns:")
        print(metal_df[sample_cols].head(1).to_dict('records')[0])