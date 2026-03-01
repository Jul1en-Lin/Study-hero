const http = require('http');

const data = JSON.stringify({
  topic: 'python',
  difficulty: '初级',
  count: 1
});

const req = http.request({
  hostname: 'localhost',
  port: 3000,
  path: '/api/questions/generate',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data)
  }
}, res => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => console.log('Response:', body));
});

req.on('error', e => console.error('Error:', e));
req.write(data);
req.end();
