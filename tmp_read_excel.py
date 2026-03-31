import pandas as pd
import sys

file_path = r'c:\Users\jeyac\OneDrive\Desktop\Balashankar\Project\dataset\school_management_dataset.xlsx'

try:
    xl = pd.ExcelFile(file_path)
    print("Sheets:", xl.sheet_names)
    for sheet in xl.sheet_names:
        print(f"\n--- Sheet: {sheet} ---")
        df = xl.parse(sheet)
        print("Columns:", df.columns.tolist())
        print(df.head(2).to_string())
except Exception as e:
    print("Error:", e)
