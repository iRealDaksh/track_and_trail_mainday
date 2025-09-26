const os = require('os');

function getLocalIPAddress() {
    const interfaces = os.networkInterfaces();
    
    for (const interfaceName in interfaces) {
        const networkInterface = interfaces[interfaceName];
        
        for (const connection of networkInterface) {
            // Skip internal (loopback) and non-IPv4 addresses
            if (connection.family === 'IPv4' && !connection.internal) {
                return connection.address;
            }
        }
    }
    
    return 'localhost';
}

const ipAddress = getLocalIPAddress();
console.log('🌐 Your computer\'s IP address is:', ipAddress);
console.log('📡 Update your ESP32 code with this URL:');
console.log(`   const char* serverURL = "http://${ipAddress}:3000/api/sensor-data";`);
console.log('\n💡 Make sure both your ESP32 and computer are connected to the same WiFi network!');
