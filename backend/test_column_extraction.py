import requests
import pandas as pd
import io
import json

def test_extraction_and_grouping():
    # 1. Create dummy data
    data = {
        'namaPelanggan': ['CustA', 'CustB', 'CustC'],
        'namaLayanan': ['Service1', 'Service1', 'Service2'],
        'sid': ['SID001', 'SID002', 'SID003'],
        'latestMutasi': ['2023-01-01', '2023-01-02', '2023-01-03'],
        'hargaPelanggan': [1000, 2000, 3000],
        'SalesOwner': ['Sales1', 'Sales1', 'Sales2'],
        'ExtraColumn': ['Ignore', 'Ignore', 'Ignore']
    }
    df = pd.DataFrame(data)

    buffer = io.BytesIO()
    with pd.ExcelWriter(buffer, engine='openpyxl') as writer:
        df.to_excel(writer, index=False)
    buffer.seek(0)

    # 2. Send to backend
    url = 'http://localhost:8000/upload'
    files = {'file': ('test_extraction.xlsx', buffer, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')}

    try:
        print(f"Sending request to {url}...")
        response = requests.post(url, files=files)
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            
            # 3. Verify Extracted Data
            extracted = result.get('extractedData', [])
            print(f"\nExtracted Data Count: {len(extracted)}")
            if len(extracted) == 3:
                print("✅ Extraction Count Correct")
                # Check first item keys
                keys = extracted[0].keys()
                expected_keys = ['namaPelanggan', 'namaLayanan', 'sid', 'latestMutasi', 'hargaPelanggan', 'SalesOwner']
                if all(k in keys for k in expected_keys):
                     print("✅ Extracted Keys Correct")
                else:
                     print(f"❌ Missing Keys. Found: {keys}")
            else:
                print("❌ Extraction Count Incorrect")

            # 4. Verify Grouping
            summary = result.get('summaryData', [])
            print(f"\nGrouping Summary Count: {len(summary)}")
            # We expect 2 groups: Service1 (count 2, sum 3000), Service2 (count 1, sum 3000)
            
            service1 = next((item for item in summary if item['namaLayanan'] == 'Service1'), None)
            if service1:
                print(f"Service1 Group: {service1}")
                if service1['CustomerCount'] == 2 and service1['TotalRevenue'] == 3000:
                     print("✅ Service1 Aggregation Correct")
                else:
                     print("❌ Service1 Aggregation Incorrect")
            else:
                 print("❌ Service1 Group Not Found")

            # 5. Verify Variable Analysis
            analysis = result.get('variableAnalysis', {})
            print(f"\nVariable Analysis Found Keys: {list(analysis.keys())}")
            
            if 'namaLayanan' in analysis:
                print("Checking namaLayanan frequency...")
                # Expect 'Service1': 2, 'Service2': 1
                service_counts = analysis['namaLayanan']
                s1_count = next((item['count'] for item in service_counts if item['value'] == 'Service1'), 0)
                if s1_count == 2:
                    print("✅ Variable Analysis for namaLayanan Correct (Service1 count=2)")
                else:
                    print(f"❌ Variable Analysis for namaLayanan Incorrect. Got: {s1_count}")
            else:
                print("❌ Variable Analysis for namaLayanan MISSING")

            # 6. Verify JSON Compliance (Strict)
            try:
                # Simulate strict JSON parsing like Starlette/FastAPI
                json_str = json.dumps(result, allow_nan=False)
                print("✅ STRICT JSON Compliance Check Passed")
            except ValueError as e:
                 print(f"❌ STRICT JSON Compliance Check FAILED: {e}")

            # 5. Verify JSON Compliance (Strict)
            try:
                # Simulate strict JSON parsing like Starlette/FastAPI
                json_str = json.dumps(result, allow_nan=False)
                print("✅ STRICT JSON Compliance Check Passed")
            except ValueError as e:
                 print(f"❌ STRICT JSON Compliance Check FAILED: {e}")

        else:
            print(f"❌ Request Failed: {response.text}")

    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    test_extraction_and_grouping()
