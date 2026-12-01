import os
import subprocess
import time
import sys

# Define the root directory relative to where this script is executed
ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.join(ROOT_DIR, "backend")
FRONTEND_DIR = os.path.join(ROOT_DIR, "frontend")

# Order of Spring Boot microservices to execute
SERVICES = [
    {"name": "Discovery Service", "folder": "discovery-service"},
    {"name": "User Service",      "folder": "user-service"},
    {"name": "Product Service",   "folder": "product-service"},
    {"name": "Chat Service",      "folder": "chat-service"},
    {"name": "Call Service",      "folder": "call-service"},
    {"name": "API Gateway",       "folder": "api-gateway"}
]

def run_spring_boot_services():
    for service in SERVICES:
        service_path = os.path.join(BACKEND_DIR, service["folder"])
        
        if not os.path.exists(service_path):
            print(f"[Error] Folder not found: {service_path}")
            continue

        print(f"[Starting] {service['name']}...")
        
        # Opens a new standalone command prompt window executing the Spring Boot app
        cmd = f'start cmd /k "cd /d {service_path} && mvn spring-boot:run"'
        subprocess.Popen(cmd, shell=True)
        
        # Delay to allow the current service (especially discovery-service) to bind to its port
        if service["folder"] == "discovery-service":
            print("[Waiting] Giving Discovery Service 12 seconds to fully initialize...")
            time.sleep(12)
        else:
            time.sleep(3)

def run_frontend():
    if not os.path.exists(FRONTEND_DIR):
        print(f"[Error] Frontend folder not found at: {FRONTEND_DIR}")
        return

    print("[Starting] Frontend (React)...")
    # Opens a new command prompt running the dev server
    cmd = f'start cmd /k "cd /d {FRONTEND_DIR} && npm run dev"'
    subprocess.Popen(cmd, shell=True)

if __name__ == "__main__":
    print("=" * 60)
    print("Starting AgroMart Multi-Microservice Environment")
    print("=" * 60)
    
    # 1. Run all backend apps in sequence
    run_spring_boot_services()
    
    # 2. Wait slightly before kicking off the UI
    time.sleep(2)
    
    # 3. Launch frontend
    run_frontend()
    
    print("\n[Success] All terminal windows have been requested to open!")
    print("You can close this orchestrator script now.")
