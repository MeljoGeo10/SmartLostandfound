#!/usr/bin/env python3
import json
import sys
import os
from http.server import HTTPServer, BaseHTTPRequestHandler

# Add root directory to sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from matching.engine import calculate_match

class AIMatchingRequestHandler(BaseHTTPRequestHandler):
    def _set_headers(self, status=200):
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.end_headers()

    def do_OPTIONS(self):
        self._set_headers(204)

    def do_GET(self):
        if self.path == '/health' or self.path == '/':
            self._set_headers(200)
            self.wfile.write(json.dumps({
                "status": "online",
                "service": "Smart Lost & Found AI Matching Engine",
                "version": "1.0.0"
            }).encode('utf-8'))
        else:
            self._set_headers(404)
            self.wfile.write(json.dumps({"error": "Endpoint not found"}).encode('utf-8'))

    def do_POST(self):
        content_length = int(self.headers.get('Content-Length', 0))
        post_data = self.rfile.read(content_length)
        
        try:
            payload = json.loads(post_data.decode('utf-8'))
        except Exception as e:
            self._set_headers(400)
            self.wfile.write(json.dumps({"error": f"Invalid JSON body: {str(e)}"}).encode('utf-8'))
            return

        if self.path == '/match':
            lost_item = payload.get('lost_item', {})
            found_item = payload.get('found_item', {})
            
            result = calculate_match(lost_item, found_item)
            self._set_headers(200)
            self.wfile.write(json.dumps({"success": True, "match": result}).encode('utf-8'))
            
        elif self.path == '/batch-match':
            target_item = payload.get('target_item', {})
            candidates = payload.get('candidates', [])
            
            results = []
            target_type = target_item.get('item_type', 'LOST')
            
            for candidate in candidates:
                if target_type == 'LOST':
                    res = calculate_match(target_item, candidate)
                else:
                    res = calculate_match(candidate, target_item)
                results.append(res)
                
            # Sort by highest score first
            results.sort(key=lambda x: x['total_score'], reverse=True)
            
            self._set_headers(200)
            self.wfile.write(json.dumps({
                "success": True,
                "count": len(results),
                "matches": results
            }).encode('utf-8'))
        else:
            self._set_headers(404)
            self.wfile.write(json.dumps({"error": "Endpoint not found"}).encode('utf-8'))

def run_server(port=5001):
    server_address = ('', port)
    httpd = HTTPServer(server_address, AIMatchingRequestHandler)
    print(f"[AI] Smart Lost & Found AI Service listening on http://localhost:{port}")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down AI service server...")
        httpd.server_close()

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    run_server(port)
