import requests
import pandas as pd
import io

# 1. Create a dummy Excel file in memory
df = pd.DataFrame({
    'Date': pd.date_range(start='1/1/2023', periods=5, freq='M'),
    'Value': [10, 20, 30, 40, 50],
    'Category': ['A', 'B', 'A', 'B', 'A']
})

buffer = io.BytesIO()
with pd.ExcelWriter(buffer, engine='openpyxl') as writer:
    df.to_excel(writer, index=False)
buffer.seek(0)

# 2. Send it to the backend
url = 'http://localhost:8000/upload'
files = {'file': ('test_data.xlsx', buffer, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')}

try:
    print(f"Sending request to {url}...")
    response = requests.post(url, files=files)
    
    print(f"Status Code: {response.status_code}")
    print(f"Response Body: {response.text}")
    
    if response.status_code == 200:
        print("\nSUCCESS: Backend is working correctly!")
    else:
        print("\nFAILURE: Backend returned an error.")
except Exception as e:
    print(f"ERROR: Could not connect to backend. Is it running? {e}")
