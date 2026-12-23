const { spawn } = require('child_process');
const path = require('path');
const http = require('http');

console.log('Starting AI Microservice...');
const ai = spawn('python', ['server.py'], {
  cwd: path.join(__dirname, 'ai-service'),
  stdio: 'inherit'
});

console.log('Starting Backend API...');
const be = spawn('node', ['src/server.js'], {
  cwd: path.join(__dirname, 'backend'),
  stdio: 'inherit'
});

console.log('Starting Frontend Dev Server...');
const fe = spawn('cmd.exe', ['/c', 'npm', 'run', 'dev'], {
  cwd: path.join(__dirname, 'frontend'),
  stdio: 'inherit'
});

function cleanup() {
  console.log('Stopping services...');
  try { ai.kill(); } catch (e) {}
  try { be.kill(); } catch (e) {}
  try { fe.kill(); } catch (e) {}
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
