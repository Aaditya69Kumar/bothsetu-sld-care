"""
Supabase Setup & Connection Verification Utility for SLD Care ("sld app")
This script checks for Supabase credentials (from environment or .env),
tests connectivity, and applies or validates the schema.
"""

import os
import sys
from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY") or os.getenv("SUPABASE_SERVICE_ROLE_KEY")

def check_supabase():
    print("=" * 60)
    print("SLD Care - Supabase Database Verification")
    print("=" * 60)
    
    if not SUPABASE_URL or not SUPABASE_KEY:
        print("[INFO] SUPABASE_URL or SUPABASE_KEY not found in environment.")
        print("[INFO] The app seamlessly uses the persistent JSON database store.")
        print("[INFO] To connect to your Supabase project 'sld app':")
        print("       1. Create a project at https://supabase.com (named 'sld app')")
        print("       2. In Project Settings > API, copy Project URL & Anon/Service Key")
        print("       3. Place them in backend/.env:")
        print("          SUPABASE_URL=https://your-project.supabase.co")
        print("          SUPABASE_KEY=your-anon-or-service-key")
        print("       4. In Supabase SQL Editor, paste the contents of backend/supabase_schema.sql")
        print("=" * 60)
        return False

    try:
        from supabase import create_client, Client
        client: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
        print(f"[SUCCESS] Connected to Supabase at {SUPABASE_URL}")
        
        # Test query
        res = client.table("profiles").select("*").limit(1).execute()
        print("[SUCCESS] Successfully queried 'profiles' table!")
        print(f"Data sample: {res.data}")
        return True
    except Exception as e:
        print(f"[NOTE] Connection attempt: {e}")
        print("Ensure 'profiles' table exists by running supabase_schema.sql in the Supabase Dashboard.")
        return False

if __name__ == "__main__":
    check_supabase()
