import pandas as pd
import json

file_path = r'dataset\school_management_dataset.xlsx'
xl = pd.ExcelFile(file_path)

schema = {}
for sheet in xl.sheet_names:
    schema[sheet] = xl.parse(sheet).columns.tolist()

with open('dataset_schema.json', 'w', encoding='utf-8') as f:
    json.dump(schema, f, indent=4)
