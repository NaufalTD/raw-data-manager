from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.services.processor import DataProcessor

app = FastAPI()

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

processor = DataProcessor()

@app.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    type: str = Form("standard")
):
    if not file.filename.endswith(('.xlsx', '.xls', '.csv')):
        raise HTTPException(status_code=400, detail="Invalid file format. Please upload an Excel or CSV file.")
    
    try:
        content = await file.read()
        
        if type == "ticketing":
            print(f"Processing ticketing file: {file.filename}")
            result = processor.process_ticketing_excel(content, filename=file.filename)
        else:
            print(f"Processing standard file: {file.filename}")
            result = processor.process_excel(content, filename=file.filename)
            
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Internal Server Error: {str(e)}")

@app.get("/")
def read_root():
    return {"message": "Raw Data Manager API is running"}

@app.get("/export")
async def export_excel(report_type: str = "all", sbu_filter: str = None):
    import os
    import json
    import pandas as pd
    from fastapi.responses import FileResponse
    from urllib.parse import unquote
    
    cache_path = "server_cache_v2.json"
    
    # Determine filename based on report type
    if report_type == "service":
        filename = "Service_Summary.xlsx"
    elif report_type == "customer":
        filename = "Customer_Summary.xlsx"
    elif report_type == "ticketing":
        prefix = "Ticketing_Data"
        if sbu_filter and sbu_filter != "All":
             # Decode URL param just in case
             sbu_val = unquote(sbu_filter).replace("/", "-")
             filename = f"{prefix}_{sbu_val}.xlsx"
        else:
             filename = f"{prefix}.xlsx"
    else:
        filename = "Full_Data_Export.xlsx"
        
    export_path = f"latest_export_{report_type}.xlsx"
    
    if not os.path.exists(cache_path):
        raise HTTPException(status_code=404, detail="No processed data available. Please upload a file first.")
        
    try:
        # Load cached data
        with open(cache_path, "r") as f:
            data = json.load(f)
            
        summary_data = data.get("summary", [])
        detail_data = data.get("detail", [])
        customer_sids = data.get("customer_sids", [])
        service_breakdown = data.get("service_breakdown", [])
        
        print(f"DEBUG EXPORT ({report_type}): Generating {filename}")
        
        # Generator Excel
        with pd.ExcelWriter(export_path, engine='xlsxwriter') as writer:
            
            # --- CASE 0: TICKETING REPORT ---
            if report_type == "ticketing":
                if data.get("type") == "ticketing":
                    ticketing_data = data.get("data", [])
                    if ticketing_data:
                        df = pd.DataFrame(ticketing_data)
                        
                        # Apply Filter
                        if sbu_filter and sbu_filter != "All":
                            sbu_val = unquote(sbu_filter)
                            if 'namasbu' in df.columns:
                                df = df[df['namasbu'] == sbu_val]
                        
                        df.to_excel(writer, sheet_name="Ticketing Data", index=False)
                else:
                    # Fallback or error if asking for ticketing but cache is standard
                    # For now, just write empty or handle gracefully
                     pd.DataFrame([{"Info": "No ticketing data found in cache"}]).to_excel(writer, sheet_name="Info", index=False)

            # --- CASE 1: FULL REPORT (Stacked Summaries) ---
            elif report_type == "all":
                # Primary Sheet: "Summary Report" containing BOTH tables stacked
                sheet_name = "Summary Report"
                
                # Check for standard data validity
                if data.get("type") == "ticketing":
                     # If users tries to export 'all' but we only have ticketing data, give them ticketing data
                     pd.DataFrame(data.get("data", [])).to_excel(writer, sheet_name="Ticketing Data", index=False)
                else:
                    # 1. Service Summary (Top Table)
                    if summary_data:
                        df_service = pd.DataFrame(summary_data)
                        df_service.to_excel(writer, sheet_name=sheet_name, startrow=0, index=False)
                        # Track where the first table ends (len + 1 for header)
                        current_row = len(df_service) + 1
                    else:
                        current_row = 0
    
                    # 2. Customer Summary (Bottom Table)
                    if customer_sids:
                        # Add spacing (e.g., 4 rows gap)
                        # Consider adding a Title/Label row? Standard to_excel doesn't do that easily without bypassing.
                        # We will just rely on the table headers.
                        start_row_customer = current_row + 4
                        pd.DataFrame(customer_sids).to_excel(writer, sheet_name=sheet_name, startrow=start_row_customer, index=False)
    
                    # Sheet 2: Raw Data (Detail)
                    if detail_data:
                        df_detail = pd.DataFrame(detail_data)
                        cols = ['namaPelanggan', 'Jumlah_SID_Submitted', 'namaLayanan', 'sid', 'latestMutasi', 'hargaPelanggan', 'SalesOwner']
                        existing_cols = [c for c in cols if c in df_detail.columns]
                        remaining = [c for c in df_detail.columns if c not in existing_cols]
                        final_cols = existing_cols + remaining
                        df_detail[final_cols].to_excel(writer, sheet_name="Detail Data", index=False)

            # --- CASE 2: CUSTOMER ONLY ---
            elif report_type == "customer":
                if customer_sids:
                    pd.DataFrame(customer_sids).to_excel(writer, sheet_name="Customer Summary", index=False)

            # --- CASE 3: SERVICE ONLY ---
            elif report_type == "service":
                if summary_data:
                    pd.DataFrame(summary_data).to_excel(writer, sheet_name="Service Summary", index=False)
                
        return FileResponse(
            path=export_path, 
            filename=filename,
            media_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate export: {str(e)}")
