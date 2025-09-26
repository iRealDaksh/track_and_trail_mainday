// Test server configuration
const express = require('express');
const path = require('path');

const app = express();

// Test basic route
app.get('/test', (req, res) => {
  res.json({ message: 'Test server is working!', timestamp: new Date().toISOString() });
});

// Test police login route
app.get('/police/login', (req, res) => {
  console.log('Police login route accessed');
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <title>Police Login Test</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; }
            .success { color: green; }
        </style>
    </head>
    <body>
        <h1 class="success">✅ Police Login Route is Working!</h1>
        <p>This is a test to verify the route is accessible.</p>
        <p>Timestamp: ${new Date().toISOString()}</p>
    </body>
    </html>
  `);
});

const PORT = 3001; // Use different port to avoid conflicts
app.listen(PORT, () => {
  console.log(`🧪 Test server running on port ${PORT}`);
  console.log(`📝 Test routes:`);
  console.log(`   - http://localhost:${PORT}/test`);
  console.log(`   - http://localhost:${PORT}/police/login`);
  console.log(`\n🔍 If these work, the issue is with the main server configuration.`);
  console.log(`🔍 If these don't work, there's a more fundamental issue.`);
});
