
import pandas as pd
import io
import json
import traceback
from app.services.processor import DataProcessor

def test_processing():
    print("--- Starting Debug ---")
    
    # 1. Create Dummy Data
    data = {
        "idtiket": ["T001", "T002"],
        "namapelanggan": ["CustA", "CustB"],
        "status": ["Open", "Closed"],
        # User provided example: 45991.42222 (Excel serial date)
        "waktulapor": [45991.42222, "2024-01-01 11:00:00"],
        "durasilaporanmenit": [10, 20],
        # Add string duration column test with decimals (Excel days)
        # 0.5 = 12 hours, 1.25 = 30 hours. Total 42 hours (42:00:00).
        "DURASI (HH:MM:SS)": [0.5, 1.25], 
        "namasbu": ["SBU1", "SBU2"],
        "namakp": ["KP1", "KP2"]
    }
    df = pd.DataFrame(data)
    
    print("--- Creating Excel bytes ---")
    output = io.BytesIO()
    with pd.ExcelWriter(output, engine='xlsxwriter') as writer:
        df.to_excel(writer, index=False)
    file_content = output.getvalue()
    
    # 2. Initialize Processor
    print("--- Initializing Processor ---")
    try:
        processor = DataProcessor()
        print(f"Engine: {processor.excel_engine}")
    except Exception as e:
        print(f"Init Error: {e}")
        return

    # 3. Process File
    print("--- Processing File (Ticketing) ---")
    try:
        result = processor.process_ticketing_excel(file_content, filename="test.xlsx")
        print("Processing Successful!")
        print("Result Keys:", result.keys())
        if 'stats' in result:
            print("Stats Keys:", result['stats'].keys())
            print("Time Summary:", result['stats'].get('time_summary'))
    except Exception as e:
        print("Processing FAILED")
        with open("debug_log.txt", "w") as f:
            f.write(traceback.format_exc())
        print("Error written to debug_log.txt")

if __name__ == "__main__":
    test_processing()
