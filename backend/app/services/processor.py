import numpy as np # Needed for inf
import pandas as pd
import io
import openpyxl # Force import to check availability

class DataProcessor:
    REQUIRED_COLUMNS = [
        'namaPelanggan', 'namaLayanan', 'sid', 
        'latestMutasi', 'hargaPelanggan', 'SalesOwner'
    ]

    TICKETING_COLUMNS = [
        "idtiket", "idpelanggan", "idinsiden", "namapelanggan", "sidbaru", "sidlama", 
        "namakelompok", "namakondisi", "namasbu", "namakp", "laporanberulang", "namapelapor", 
        "isilaporan", "tanggapan", "status", "waktugangguan", "penerimalaporan", "produk", 
        "posisitiket", "idolt", "brandolt", "idsplitter", "penyebab", "penyebabdetail", 
        "namamitra", "petugaslapangan", "tipetiket", "namasumber", "detailSumberLaporan", 
        "segmenicon", "waktulapor", "waktulaporanselesai", "durasilaporan", "durasilaporanmenit", 
        "waktugangguan2", "waktugangguanselesai", "durasigangguan", "durasigangguanmenit", 
        "durasistopclock", "durasigangguaminusstopclock", "endcustomer", "terminatingalamat", 
        "originatingalamat", "sbuter", "kpter", "sbuori", "kpori", "namaqcpenyebab", 
        "namaqctindakan", "durasistopclockpelanggan", "durasigangguanminusstopclockpelanggan", 
        "keteranganclose", "segmenpelanggan", "bandwidth", "lastkomen", "terminatinglatlong", 
        "terminatingprovinsi", "terminatingkabupaten", "terminatingkecamatan", "terminatingkelurahan", 
        "tanggalinsiden", "tanggalsendnoc", "tanggalSendAgent", "priority", "namaPetugasClose", 
        "namaBidangClose", "namaPetugasResolve", "namaBidangResolve", "Convert SC", "Durasi Ticket", 
        "Frekuensi SID Gangguan", "DURASI (HH:MM:SS)", "OPEN TKT", "CLOSE TKT", "Durasi Incident", 
        "QTY TT Gangguan", "Duplikat ICD", "sbu owner", "periode"
    ]

    def __init__(self):
        try:
            import python_calamine
            self.excel_engine = 'calamine'
            print("Using calamine engine for faster Excel processing")
        except ImportError:
            self.excel_engine = 'openpyxl'
            print("Using openpyxl engine for Excel processing")

    def process_excel(self, file_content: bytes, filename: str = "") -> dict:
        """
        Process uploaded file (Excel or CSV) for Standard/Existing report type.
        """
        return self._process_generic(file_content, filename, "standard")

    def process_ticketing_excel(self, file_content: bytes, filename: str = "") -> dict:
        """
        Process uploaded file for Ticketing report type.
        """
        return self._process_generic(file_content, filename, "ticketing")

    def _process_generic(self, file_content: bytes, filename: str, file_type: str) -> dict:
        """
        Generic processing logic reused for both types.
        """
        try:
            if filename.lower().endswith('.csv'):
                print(f"Attempting to read CSV file ({file_type})...")
                # ... CSV reading logic (same as before) ...
                df = None
                try:
                    df = pd.read_csv(io.BytesIO(file_content))
                except:
                    pass
                
                if df is None:
                     df = pd.read_csv(io.BytesIO(file_content), sep=None, engine='python')

            else:
                print(f"Attempting to read Excel file ({file_type}) with engine='{self.excel_engine}'...")
                df = pd.read_excel(io.BytesIO(file_content), engine=self.excel_engine)
            
            # --- COLUMN MAPPING & VALIDATION ---
            if file_type == "ticketing":
                target_columns = self.TICKETING_COLUMNS
            else:
                target_columns = self.REQUIRED_COLUMNS

            # Normalize column names (Case-insensitive matching)
            req_map = {req.lower(): req for req in target_columns}
            new_columns = {}
            for col in df.columns:
                if isinstance(col, str) and col.lower() in req_map:
                    new_columns[col] = req_map[col.lower()]
            
            if new_columns:
                print(f"Renaming columns: {new_columns}")
                df.rename(columns=new_columns, inplace=True)
            
            # --- SPECIFIC PROCESSING PER TYPE ---
            import json
            
            if file_type == "standard":
                # Standard Logic
                if 'namaPelanggan' in df.columns:
                    df['namaPelanggan'] = df['namaPelanggan'].replace('', np.nan).ffill()
                
                # Global sanitization
                df.replace([np.inf, -np.inf], None, inplace=True)
                df = df.where(pd.notnull(df), None)

                # Aggregations
                customer_sids = self.aggregate_customer_sids(df)
                if customer_sids:
                    sid_map = {item['namaPelanggan']: item['JumlahSID'] for item in customer_sids}
                    df['Jumlah_SID_Submitted'] = df['namaPelanggan'].map(sid_map)

                extracted_data = self.extract_customer_data(df)
                grouping_results = self.group_data(df)
                service_breakdown = self.group_service_customer(df)
                variable_analysis = self.analyze_variables(df)

                # Cache
                self._save_cache({
                    "summary": grouping_results.get("summary", []),
                    "detail": extracted_data,
                    "customer_sids": customer_sids,
                    "service_breakdown": service_breakdown
                }, "server_cache_v2.json")

                # Use to_json for safer serialization of large data components
                return {
                    "fileType": "standard",
                    "fileName": filename,
                    "columns": df.columns.tolist(),
                    "originalData": json.loads(df.head(100).to_json(orient="records", date_format='iso')),
                    "summaryData": grouping_results.get("summary", []), # Already dicts
                    "groupingInfo": grouping_results.get("info", ""),
                    "extractedData": extracted_data[:2000],
                    "variableAnalysis": variable_analysis
                }

            elif file_type == "ticketing":
                # Ticketing Logic
                
                # SBU Name Standardization
                if "namasbu" in df.columns:
                    df["namasbu"] = df["namasbu"].astype(str).str.upper()
                    df["namasbu"] = df["namasbu"].replace(
                        ["JAWA TENGAH", "NAN", "NONE"], 
                        ["JAWA BAGIAN TENGAH", None, None]
                    )

                # Global sanitization
                df.replace([np.inf, -np.inf], None, inplace=True)
                df = df.where(pd.notnull(df), None)
                
                stats = {}
                
                # 1. Status Counts
                if "status" in df.columns:
                    stats["status_counts"] = df["status"].value_counts().to_dict()
                
                # 2. SBU Counts (namasbu)
                if "namasbu" in df.columns:
                    sbu_counts = df["namasbu"].value_counts().head(50).reset_index()
                    sbu_counts.columns = ['name', 'value']
                    # Use to_json for safety
                    stats["sbu_counts"] = json.loads(sbu_counts.to_json(orient="records"))
                else:
                    stats["sbu_counts"] = []

                # 3. KP Counts (namakp)
                if "namakp" in df.columns:
                    kp_counts = df["namakp"].value_counts().head(50).reset_index()
                    kp_counts.columns = ['name', 'value']
                    stats["kp_counts"] = json.loads(kp_counts.to_json(orient="records"))
                else:
                    stats["kp_counts"] = []

                # 4. Customer Ticket Counts (namapelanggan)
                if "namapelanggan" in df.columns:
                    cust_counts = df["namapelanggan"].value_counts().head(50).reset_index()
                    cust_counts.columns = ['name', 'value']
                    stats["customer_counts"] = json.loads(cust_counts.to_json(orient="records"))
                else:
                    stats["customer_counts"] = []

                # 5. Time Accumulations (Requested Feature)
                stats["time_summary"] = self._summarize_ticketing_times(df)
                
                # Cache Ticketing Data
                self._save_cache({
                    "type": "ticketing",
                    "data": json.loads(df.to_json(orient="records", date_format='iso')),
                    "stats": stats
                }, "server_cache_v2.json")
                
                result = {
                    "fileType": "ticketing",
                    "fileName": filename,
                    "columns": df.columns.tolist(),
                    "totalRows": len(df),
                    # Send all rows so frontend can filter correctly (e.g. for SBU filter)
                    "originalData": json.loads(df.to_json(orient="records", date_format='iso')),
                    "stats": stats
                }
                
                return self._make_json_serializable(result)

        except Exception as e:
            print(f"CRITICAL ERROR reading file: {e}")
            import traceback
            traceback.print_exc()
            raise ValueError(f"Server Error: Could not read file. Details: {str(e)}")

    def _make_json_serializable(self, obj):
        """
        Recursively convert numpy types to python native types for JSON serialization.
        """
        if isinstance(obj, dict):
            return {k: self._make_json_serializable(v) for k, v in obj.items()}
        elif isinstance(obj, list):
            return [self._make_json_serializable(i) for i in obj]
        elif isinstance(obj, (np.int8, np.int16, np.int32, np.int64, 
                              np.uint8, np.uint16, np.uint32, np.uint64)):
            return int(obj)
        elif isinstance(obj, (np.float16, np.float32, np.float64)):
            return float(obj) if not np.isnan(obj) and not np.isinf(obj) else None
        elif isinstance(obj, (np.ndarray,)):
            return self._make_json_serializable(obj.tolist())
        elif pd.isna(obj): # Handles NaT, NaN, None
            return None
        return obj

    def _summarize_ticketing_times(self, df: pd.DataFrame) -> dict:
        """
        Calculates accumulation (sum for durations) and range (min/max for timestamps).
        """
        # Columns requested by user
        timestamp_cols = [
            'waktulapor', 'waktulaporanselesai', 'waktugangguan2', 'waktugangguanselesai'
        ]
        
        # Numeric duration columns (assuming 'menit' implies numeric minutes, and others like stopclock might be numeric)
        numeric_duration_cols = [
            'durasilaporanmenit', 'durasigangguanmenit'
        ]
        
        # String duration columns (HMS format likely)
        string_duration_cols = [
            'durasilaporan', 'durasigangguan', 'Durasi Ticket', 'DURASI (HH:MM:SS)', 'Durasi Incident',
            'durasistopclock', 'durasigangguaminusstopclock'
        ]
        
        summary = {}
        
        # 1. Timestamps: Get Min/Max
        for col in timestamp_cols:
            if col in df.columns:
                try:
                    # Robust parsing handling Excel Serial Dates (floats) and Strings
                    # 1. Try treating as numeric (Excel Serial Date)
                    numeric_s = pd.to_numeric(df[col], errors='coerce')
                    is_numeric = numeric_s.notna()
                    
                    dt_series = pd.Series(index=df.index, dtype='object') # Use object to allow NaT/None initially
                    
                    # Convert numerics: Unit='D', Origin='1899-12-30' standard Excel
                    if is_numeric.any():
                        dt_series[is_numeric] = pd.to_datetime(numeric_s[is_numeric], unit='D', origin='1899-12-30')
                        
                    # Convert strings/others: Standard parser
                    if (~is_numeric).any():
                        dt_series[~is_numeric] = pd.to_datetime(df.loc[~is_numeric, col], errors='coerce')
                        
                    # Calculate Min/Max (ignoring NaT)
                    # Force valid datetimes
                    dt_final = pd.to_datetime(dt_series, errors='coerce')
                    
                    min_val = dt_final.min()
                    max_val = dt_final.max()
                    
                    summary[col] = {
                        "type": "timestamp",
                        "min": str(min_val) if pd.notnull(min_val) else None,
                        "max": str(max_val) if pd.notnull(max_val) else None
                    }
                except Exception as e:
                    print(f"Error parsing timestamp col {col}: {e}")
                    pass

        # 2. Numeric Durations: Sum
        for col in numeric_duration_cols:
            if col in df.columns:
                try:
                    # Force numeric to sum
                    total = pd.to_numeric(df[col], errors='coerce').sum()
                    # Ensure python native float and handle NaN
                    safe_total = float(total) if pd.notnull(total) else 0.0
                    
                    summary[col] = {
                        "type": "numeric_duration",
                        "total": safe_total,
                        "unit": "Minutes" if "menit" in col.lower() else "Value"
                    }
                except:
                    pass

        # 3. String Durations: Parse to Timedelta and Sum
        for col in string_duration_cols:
            if col in df.columns:
                try:
                    # Apply custom parser to handle "2 Hari 30 Menit" and "HH:MM:SS"
                    # Using apply ensures we handle each cell individually
                    td_series = df[col].apply(self._parse_id_duration)
                    total_duration = td_series.sum()
                    
                    
                    if pd.notnull(total_duration):
                        # Format total duration as string
                        total_seconds = int(total_duration.total_seconds())
                        hours, remainder = divmod(total_seconds, 3600)
                        minutes, seconds = divmod(remainder, 60)
                        formatted = f"{hours:02}:{minutes:02}:{seconds:02}"
                        
                        summary[col] = {
                            "type": "string_duration",
                            "total_seconds": total_seconds,
                            "formatted": formatted
                        }
                except Exception as e:
                    print(f"Failed to sum string duration {col}: {e}")
                    pass
                    
        return summary

    def _parse_id_duration(self, val):
        """
        Parses Indonesian duration strings like "2 Hari 37 Menit" into pd.Timedelta.
        Also handles standard "HH:MM:SS" and Excel decimal days (e.g. 0.5 = 12h).
        """
        if pd.isna(val) or val == "":
            return pd.Timedelta(seconds=0)
            
        # 1. Handle numeric types (float/int) directly - assume Excel Days
        if isinstance(val, (int, float, np.number)):
            try:
                # Excel treats 1.0 as 24 hours (1 Day)
                return pd.to_timedelta(float(val), unit='D')
            except:
                pass
            
        s = str(val).strip()
        
        # 2. Check if string is just a number (e.g. "0.5") -> Excel Days
        try:
            # Check if it looks like a float/int without colons
            if ':' not in s and s.replace('.', '', 1).isdigit():
                return pd.to_timedelta(float(s), unit='D')
        except:
            pass
        
        # 3. Try Standard Format (HH:MM:SS)
        try:
            if ':' in s:
                return pd.to_timedelta(s)
        except:
            pass
            
        # 4. Parse Indonesian Natural Language
        import re
        total_seconds = 0
        
        # Days
        d_match = re.search(r'(\d+)\s*(?:Hari|Day)', s, re.IGNORECASE)
        if d_match:
            total_seconds += int(d_match.group(1)) * 86400
            
        # Hours
        h_match = re.search(r'(\d+)\s*(?:Jam|Hour)', s, re.IGNORECASE)
        if h_match:
            total_seconds += int(h_match.group(1)) * 3600
            
        # Minutes
        m_match = re.search(r'(\d+)\s*(?:Menit|Minute)', s, re.IGNORECASE)
        if m_match:
            total_seconds += int(m_match.group(1)) * 60
            
        # Seconds
        s_match = re.search(r'(\d+)\s*(?:Detik|Second)', s, re.IGNORECASE)
        if s_match:
            total_seconds += int(s_match.group(1))
            
        if total_seconds > 0:
            return pd.Timedelta(seconds=total_seconds)
            
        return pd.Timedelta(seconds=0)

    def _save_cache(self, data: dict, path: str):
        import json
        try:
            with open(path, "w") as f:
                json.dump(data, f, default=str)
        except Exception as e:
            print(f"Cache error: {e}")

    def group_service_customer(self, df: pd.DataFrame) -> list:
        """
        Groups by namaLayanan AND namaPelanggan, counting SIDs.
        """
        if 'namaLayanan' not in df.columns or 'namaPelanggan' not in df.columns:
            return []
        
        try:
            # Ensure price is numeric
            df_calc = df.copy()
            df_calc['hargaPelanggan'] = pd.to_numeric(df_calc['hargaPelanggan'], errors='coerce')
            
            # Grouping
            grouped = df_calc.groupby(['namaLayanan', 'namaPelanggan']).agg({
                'sid': 'nunique',
                'hargaPelanggan': 'sum'
            }).reset_index()
            
            grouped = grouped.rename(columns={
                'sid': 'Jumlah_SID_Submitted',
                'hargaPelanggan': 'TotalRevenue'
            })
            
            # Sort by Service then Revenue
            grouped = grouped.sort_values(by=['namaLayanan', 'TotalRevenue'], ascending=[True, False])
            
            return grouped.to_dict(orient="records")
        except Exception as e:
            print(f"Error in service-customer breakdown: {e}")
            return []

    def aggregate_customer_sids(self, df: pd.DataFrame) -> list:
        """
        Groups by 'namaPelanggan' and counts unique 'sid'.
        Returns: [{'namaPelanggan': 'A', 'JumlahSID': 5}, ...]
        """
        if 'namaPelanggan' not in df.columns or 'sid' not in df.columns:
            return []
        
        try:
            # Group by namaPelanggan and count unique sids
            grouped = df.groupby('namaPelanggan')['sid'].nunique().reset_index()
            grouped.columns = ['namaPelanggan', 'JumlahSID']
            # Sort by count descending
            grouped = grouped.sort_values(by='JumlahSID', ascending=False)
            return grouped.to_dict(orient="records")
        except Exception as e:
            print(f"Error aggregating customer sids: {e}")
            return []

    def analyze_variables(self, df: pd.DataFrame) -> dict:
        """
        Groups data by EACH required column and counts occurrences.
        Returns: { 'namaPelanggan': [{'value': 'A', 'count': 10}, ...], ... }
        """
        analysis_result = {}
        # Exclude high-cardinality columns from frequency analysis to improve performance
        # 'sid' and 'hargaPelanggan' are continuous/unique and causing massive JSON payloads
        columns_to_analyze = [col for col in self.REQUIRED_COLUMNS if col not in ['sid', 'hargaPelanggan']]
        
        for col in columns_to_analyze:
            if col in df.columns:
                try:
                    # Value counts returns a Series. Reset index to get DataFrame.
                    # Limit to Top 50 frequent values to save bandwidth
                    counts = df[col].value_counts(dropna=False).head(50).reset_index()
                    counts.columns = ['value', 'count']
                    
                    # Sanitize for JSON (ensure object types for NaN handling)
                    counts = counts.astype(object).where(pd.notnull(counts), None)
                    
                    analysis_result[col] = counts.to_dict(orient="records")
                except Exception as e:
                    print(f"Error analyzing column {col}: {e}")
                    analysis_result[col] = []
        return analysis_result

    def extract_customer_data(self, df: pd.DataFrame) -> list:
        """
        Extracts specific columns if they exist.
        """
        available_cols = [col for col in self.REQUIRED_COLUMNS if col in df.columns]
        
        # Include the calculated 'Jumlah_SID_Submitted' column if it exists
        if 'Jumlah_SID_Submitted' in df.columns:
            available_cols.insert(1, 'Jumlah_SID_Submitted') # Insert after namaPelanggan for visibility
        
        if not available_cols:
            return []
        
        # Filter dataframe for these columns and convert to dict
        # Cast to object to ensure None replaces NaN even in float columns
        subset_df = df[available_cols].astype(object).where(pd.notnull(df[available_cols]), None)
        return subset_df.to_dict(orient="records")

    def group_data(self, df: pd.DataFrame) -> dict:
        """
        Groups data by 'namaLayanan' and aggregates 'hargaPelanggan'.
        """
        if 'namaLayanan' not in df.columns or 'hargaPelanggan' not in df.columns:
            return {"summary": [], "info": "Required columns for grouping (namaLayanan, hargaPelanggan) not found"}

        try:
            # Ensure price is numeric
            df_calc = df.copy()
            df_calc['hargaPelanggan'] = pd.to_numeric(df_calc['hargaPelanggan'], errors='coerce')
            
            # Group by namaLayanan with expanded metrics matching the "Summary Report" style
            # The reference image asks for "Total SID" per Product (Service)
            grouped = df_calc.groupby('namaLayanan').agg(
                Total_SID=('sid', 'nunique'),
                TotalRevenue=('hargaPelanggan', 'sum'),
                AveragePrice=('hargaPelanggan', 'mean'),
                CustomerCount=('namaPelanggan', 'nunique'), # Count unique customers
                TransactionCount=('hargaPelanggan', 'count') # Total rows/transactions
            ).reset_index()
            
            # Sort by Total SID descending (to match "Top Products" feel) or Revenue
            grouped = grouped.sort_values(by='TotalRevenue', ascending=False)
            
            grouped = grouped.round(2)
            
            # Replace NaN with None to ensure JSON compatibility
            # Cast to object to ensure None replaces NaN even in float columns
            grouped = grouped.astype(object).where(pd.notnull(grouped), None)

            return {
                "summary": grouped.to_dict(orient="records"),
                "info": "Grouped by namaLayanan with SID and Revenue aggregation"
            }
        except Exception as e:
            print(f"Error during grouping: {e}")
            return {"summary": [], "info": f"Error during grouping: {str(e)}"}
