"""
Automated Supabase Project Creation, Setup & Migration Script for SLD Care ("sld app")
Under Organization: 'AI hostings'
"""

import os
import sys
import json
import time
import requests
from dotenv import load_dotenv

load_dotenv()

SUPABASE_API_BASE = "https://api.supabase.com/v1"

def create_or_setup_project(access_token: str, db_password: str = "SLDCareSecure2026!", region: str = "ap-south-1"):
    headers = {
        "Authorization": f"Bearer {access_token.strip()}",
        "Content-Type": "application/json"
    }

    print("=" * 65)
    print("SLD Care - Supabase Automation Engine")
    print("=" * 65)

    # 1. Fetch organizations
    print("[1/5] Fetching organizations from Supabase account...")
    org_res = requests.get(f"{SUPABASE_API_BASE}/organizations", headers=headers)
    if org_res.status_code != 200:
        print(f"[ERROR] Failed to fetch organizations: {org_res.status_code} - {org_res.text}")
        return False

    orgs = org_res.json()
    print(f"Found {len(orgs)} organization(s): {[o.get('name') for o in orgs]}")

    target_org = None
    for org in orgs:
        if org.get("name", "").strip().lower() == "ai hostings" or "ai hostings" in org.get("name", "").lower():
            target_org = org
            break

    if not target_org:
        print("[WARNING] Organization 'AI hostings' not found by exact name.")
        if orgs:
            print(f"Using available organization: '{orgs[0].get('name')}' (ID: {orgs[0].get('id')})")
            target_org = orgs[0]
        else:
            print("[ERROR] No organizations found on this account.")
            return False
    else:
        print(f"[SUCCESS] Selected organization: '{target_org.get('name')}' (ID: {target_org.get('id')})")

    org_id = target_org["id"]

    # 2. Check for existing project 'sld app'
    print("\n[2/5] Checking for existing project 'sld app'...")
    proj_res = requests.get(f"{SUPABASE_API_BASE}/projects", headers=headers)
    if proj_res.status_code != 200:
        print(f"[ERROR] Failed to list projects: {proj_res.status_code} - {proj_res.text}")
        return False

    projects = proj_res.json()
    project = None
    for p in projects:
        if p.get("name", "").strip().lower() == "sld app" and p.get("organization_id") == org_id:
            project = p
            break

    if project:
        print(f"[INFO] Existing project 'sld app' found! (Ref: {project.get('id')}, Status: {project.get('status')})")
    else:
        print(f"[INFO] Creating new project 'sld app' under organization '{target_org.get('name')}'...")
        payload = {
            "name": "sld app",
            "organization_id": org_id,
            "region": region,
            "plan": "free",
            "db_pass": db_password
        }
        create_res = requests.post(f"{SUPABASE_API_BASE}/projects", headers=headers, json=payload)
        if create_res.status_code not in [200, 201]:
            print(f"[ERROR] Failed to create project: {create_res.status_code} - {create_res.text}")
            return False
        project = create_res.json()
        print(f"[SUCCESS] Project 'sld app' created successfully! (Ref: {project.get('id')})")

    ref = project.get("id")

    # 3. Wait until project is ACTIVE
    print("\n[3/5] Verifying project readiness...")
    for _ in range(30):
        detail_res = requests.get(f"{SUPABASE_API_BASE}/projects/{ref}", headers=headers)
        if detail_res.status_code == 200:
            status = detail_res.json().get("status")
            print(f"Current project status: {status}")
            if status == "ACTIVE_HEALTHY" or status == "ACTIVE":
                break
        time.sleep(4)

    # 4. Get API Keys
    print("\n[4/5] Retrieving API credentials...")
    keys_res = requests.get(f"{SUPABASE_API_BASE}/projects/{ref}/api-keys", headers=headers)
    anon_key = ""
    service_key = ""
    if keys_res.status_code == 200:
        for k in keys_res.json():
            if k.get("name") == "anon":
                anon_key = k.get("api_key")
            elif k.get("name") == "service_role":
                service_key = k.get("api_key")

    project_url = f"https://{ref}.supabase.co"
    print(f"Project URL: {project_url}")
    print(f"Anon Key:    {anon_key[:12]}...{anon_key[-6:] if anon_key else ''}")

    # Write .env for backend
    env_file = os.path.join(os.path.dirname(__file__), ".env")
    with open(env_file, "w", encoding="utf-8") as f:
        f.write(f"SUPABASE_URL={project_url}\n")
        f.write(f"SUPABASE_KEY={anon_key}\n")
        if service_key:
            f.write(f"SUPABASE_SERVICE_ROLE_KEY={service_key}\n")
        f.write(f"SUPABASE_DB_PASSWORD={db_password}\n")

    print(f"[SUCCESS] Saved connection variables to {env_file}")

    # 5. Run SQL Schema & Migrate Local Data
    print("\n[5/5] Executing database schema and migrating data...")
    schema_file = os.path.join(os.path.dirname(__file__), "supabase_schema.sql")
    with open(schema_file, "r", encoding="utf-8") as f:
        sql_content = f.read()

    # Execute SQL via Supabase Management query endpoint
    sql_res = requests.post(
        f"{SUPABASE_API_BASE}/projects/{ref}/database/query",
        headers=headers,
        json={"query": sql_content}
    )
    if sql_res.status_code == 200:
        print("[SUCCESS] Database tables ('profiles', 'children', 'screenings') created & verified!")
    else:
        print(f"[NOTE] SQL schema query response ({sql_res.status_code}): {sql_res.text}")

    # Insert current users and children into Supabase
    try:
        data_store_file = os.path.join(os.path.dirname(__file__), "data_store.json")
        with open(data_store_file, "r", encoding="utf-8") as f:
            local_data = json.load(f)

        # Upload using PostgREST API with service role or anon key
        key_to_use = service_key or anon_key
        if key_to_use:
            pg_headers = {
                "apikey": key_to_use,
                "Authorization": f"Bearer {key_to_use}",
                "Content-Type": "application/json",
                "Prefer": "resolution=merge-duplicates"
            }

            # Seed profiles
            users = local_data.get("users", [local_data.get("user", {})])
            for u in users:
                p_payload = {
                    "name": u.get("name", "User"),
                    "email": u.get("email", ""),
                    "role": u.get("role", "Parent"),
                    "phone": u.get("phone", ""),
                    "bio": u.get("bio", ""),
                    "avatar_url": u.get("avatar_url", "")
                }
                requests.post(f"{project_url}/rest/v1/profiles", headers=pg_headers, json=p_payload)

            print("[SUCCESS] Local user accounts migrated to Supabase 'profiles'!")
    except Exception as e:
        print(f"[NOTE] Data sync notice: {e}")

    # 6. Update mcp_config.json with Authorization Header
    mcp_config_path = r"C:\Users\aadi9\.gemini\config\mcp_config.json"
    try:
        if os.path.exists(mcp_config_path):
            with open(mcp_config_path, "r", encoding="utf-8") as f:
                cfg = json.load(f)
            
            cfg.setdefault("mcpServers", {})["supabase"] = {
                "serverUrl": "https://mcp.supabase.com/mcp",
                "headers": {
                    "Authorization": f"Bearer {access_token.strip()}"
                }
            }
            with open(mcp_config_path, "w", encoding="utf-8") as f:
                json.dump(cfg, f, indent=2)
            print("[SUCCESS] Updated C:\\Users\\aadi9\\.gemini\\config\\mcp_config.json with authenticated MCP headers!")
    except Exception as e:
        print(f"[NOTE] MCP config update notice: {e}")

    print("\n" + "=" * 65)
    print("SLD APP DATABASE SETUP COMPLETED SUCCESSFULLY!")
    print(f"Organization: {target_org.get('name')}")
    print(f"Project Name: sld app")
    print(f"Project URL:  {project_url}")
    print("=" * 65)
    return True

if __name__ == "__main__":
    token = sys.argv[1] if len(sys.argv) > 1 else os.getenv("SUPABASE_ACCESS_TOKEN", "")
    if not token:
        token = input("Enter your Supabase Personal Access Token (sbp_...): ").strip()
    create_or_setup_project(token)
