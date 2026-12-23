#!/usr/bin/env python3
import os
import sys
import time
import json
import base64
import subprocess
import requests
import websocket

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
SCREENSHOT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "screenshots")
os.makedirs(SCREENSHOT_DIR, exist_ok=True)

class ChromeController:
    def __init__(self, port=9222):
        self.port = port
        self.ws = None
        self.msg_id = 0

    def connect(self):
        resp = requests.get(f"http://localhost:{self.port}/json")
        pages = resp.json()
        page = next(p for p in pages if p.get("type") == "page")
        ws_url = page["webSocketDebuggerUrl"]
        self.ws = websocket.create_connection(ws_url, timeout=15)
        self.send("Page.enable")
        self.send("Runtime.enable")
        self.send("DOM.enable")

    def send(self, method, params=None):
        self.msg_id += 1
        payload = {"id": self.msg_id, "method": method}
        if params:
            payload["params"] = params
        self.ws.send(json.dumps(payload))
        
        while True:
            raw = self.ws.recv()
            data = json.loads(raw)
            if data.get("id") == self.msg_id:
                return data

    def navigate(self, url, wait_sec=2.5):
        self.send("Page.navigate", {"url": url})
        time.sleep(wait_sec)

    def evaluate(self, expression, wait_sec=1.0):
        res = self.send("Runtime.evaluate", {
            "expression": expression,
            "returnByValue": True,
            "awaitPromise": True
        })
        time.sleep(wait_sec)
        return res

    def capture_screenshot(self, filename):
        filepath = os.path.join(SCREENSHOT_DIR, filename)
        res = self.send("Page.captureScreenshot", {"format": "png"})
        b64_data = res["result"]["data"]
        with open(filepath, "wb") as f:
            f.write(base64.b64decode(b64_data))
        print(f"Captured: {filename} ({os.path.getsize(filepath)} bytes)")

def run():
    print("Starting backend and AI service...")
    be_proc = subprocess.Popen(["node", "src/server.js"], cwd="backend")
    ai_proc = subprocess.Popen(["python", "server.py"], cwd="ai-service")
    
    # Wait for backend and AI service to be up
    for _ in range(20):
        try:
            r1 = requests.get("http://localhost:5000/api/health", timeout=1)
            r2 = requests.get("http://localhost:5001/health", timeout=1)
            if r1.status_code == 200 and r2.status_code == 200:
                print("Backend and AI services are healthy!")
                break
        except Exception:
            time.sleep(0.5)
    else:
        print("Failed to contact services")

    # Launch Chrome
    user_data = os.path.abspath("chrome_temp_profile")
    chrome_cmd = [
        CHROME_PATH,
        "--headless=new",
        "--remote-debugging-port=9222",
        "--remote-allow-origins=*",
        f"--user-data-dir={user_data}",
        "--disable-gpu",
        "--no-first-run",
        "--no-default-browser-check",
        "--window-size=1440,900"
    ]
    chrome_proc = subprocess.Popen(chrome_cmd)
    time.sleep(2)

    try:
        ctrl = ChromeController(9222)
        ctrl.connect()

        # 1. Login Page
        print("Capturing 1: Login Page...")
        ctrl.navigate("http://localhost:5000/login", 2.0)
        ctrl.capture_screenshot("fig10_1_login.png")

        # 2. Register Page
        print("Capturing 2: Register Page...")
        ctrl.navigate("http://localhost:5000/register", 2.0)
        ctrl.capture_screenshot("fig10_2_register.png")

        # 3. Student Dashboard
        print("Capturing 3: Student Dashboard...")
        ctrl.navigate("http://localhost:5000/login", 2.0)
        # Click Quick Student Login
        ctrl.evaluate("Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Student Role'))?.click()", 3.0)
        ctrl.navigate("http://localhost:5000/dashboard", 2.0)
        ctrl.capture_screenshot("fig10_3_user_dashboard.png")

        # 4. Report Lost Page
        print("Capturing 4: Report Lost Page...")
        ctrl.navigate("http://localhost:5000/report-lost", 2.0)
        ctrl.capture_screenshot("fig10_4_report_lost.png")

        # 5. Report Found Page
        print("Capturing 5: Report Found Page...")
        ctrl.navigate("http://localhost:5000/report-found", 2.0)
        ctrl.capture_screenshot("fig10_5_report_found.png")

        # 6. Search Page
        print("Capturing 6: Search Catalog...")
        ctrl.navigate("http://localhost:5000/search", 2.0)
        ctrl.capture_screenshot("fig10_6_search_catalog.png")

        # 7. Item Details Page
        print("Capturing 7: Item Details...")
        ctrl.navigate("http://localhost:5000/items/1", 2.0)
        ctrl.capture_screenshot("fig10_7_item_details.png")

        # 8. AI Matches Page
        print("Capturing 8: AI Match Breakdown...")
        ctrl.navigate("http://localhost:5000/matches/1", 2.0)
        ctrl.capture_screenshot("fig10_8_ai_match_breakdown.png")

        # 9. Claims Page
        print("Capturing 9: Claims Page...")
        ctrl.navigate("http://localhost:5000/claims", 2.0)
        ctrl.capture_screenshot("fig10_9_claims_verification.png")

        # 10. Staff Moderation Dashboard
        print("Capturing 10: Staff Moderation Console...")
        ctrl.navigate("http://localhost:5000/login", 2.0)
        ctrl.evaluate("Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Staff Role'))?.click()", 3.0)
        ctrl.navigate("http://localhost:5000/admin", 2.0)
        ctrl.capture_screenshot("fig10_10_staff_moderation.png")

        # 11. Admin Analytics Dashboard
        print("Capturing 11: Admin Analytics...")
        ctrl.navigate("http://localhost:5000/login", 2.0)
        ctrl.evaluate("Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Admin Role'))?.click()", 3.0)
        ctrl.navigate("http://localhost:5000/admin/analytics", 2.5)
        ctrl.capture_screenshot("fig10_11_admin_analytics.png")

        # 12. Admin Users Page
        print("Capturing 12: Admin Users Page...")
        ctrl.navigate("http://localhost:5000/admin/users", 2.0)
        ctrl.capture_screenshot("fig10_12_admin_users.png")

        print("All screenshots successfully captured!")

    finally:
        chrome_proc.terminate()
        be_proc.terminate()
        ai_proc.terminate()

if __name__ == "__main__":
    run()
