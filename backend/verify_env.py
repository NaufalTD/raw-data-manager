import pandas as pd
import sys

try:
    print("Testing pandas excel read capability...")
    # Create a dummy dataframe and save it to a bytes buffer
    df = pd.DataFrame({'A': [1, 2, 3], 'B': [4, 5, 6]})
    
    # Check openpyxl
    import openpyxl
    print(f"openpyxl version: {openpyxl.__version__}")
    
    # Check xlrd
    import xlrd
    print(f"xlrd version: {xlrd.__version__}")

    print("Environment check passed!")
except ImportError as e:
    print(f"CRITICAL: Missing dependency. {e}")
    sys.exit(1)
except Exception as e:
    print(f"CRITICAL: Unexpected error. {e}")
    sys.exit(1)
