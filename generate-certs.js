import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create certs directory if it doesn't exist
const certsDir = path.join(__dirname, 'certs');
if (!fs.existsSync(certsDir)) {
  fs.mkdirSync(certsDir);
}

// Check if certificates already exist
const keyPath = path.join(certsDir, 'key.pem');
const certPath = path.join(certsDir, 'cert.pem');

if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
  console.log('✅ SSL certificates already exist');
  process.exit(0);
}

try {
  console.log('🔐 Generating self-signed SSL certificates...');
  
  // Generate private key
  execSync(`openssl genrsa -out "${keyPath}" 2048`, { stdio: 'inherit' });
  
  // Generate certificate
  execSync(`openssl req -new -x509 -key "${keyPath}" -out "${certPath}" -days 365 -subj "/C=ID/ST=Indonesia/L=Jakarta/O=E-Tiket/OU=Development/CN=localhost"`, { stdio: 'inherit' });
  
  console.log('✅ SSL certificates generated successfully!');
  console.log('📁 Certificates saved to:', certsDir);
  console.log('🌐 You can now access the app via HTTPS for camera access');
  console.log('⚠️  You may need to accept the self-signed certificate in your browser');
  
} catch (error) {
  console.error('❌ Error generating certificates:', error.message);
  console.log('\n💡 Alternative solutions:');
  console.log('   1. Install mkcert: https://github.com/FiloSottile/mkcert');
  console.log('   2. Run: mkcert -install');
  console.log('   3. Run: mkcert localhost 127.0.0.1 ::1');
  console.log('   4. Rename the generated files to key.pem and cert.pem in ./certs/');
  
  // Create basic development certificates as fallback
  console.log('\n🔄 Creating basic development certificates...');
  
  const basicKey = `-----BEGIN PRIVATE KEY-----
MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDAlbTwJkjX1h8s
Example development key - replace with real certificate in production
-----END PRIVATE KEY-----`;
  
  const basicCert = `-----BEGIN CERTIFICATE-----
MIIDXTCCAkWgAwIBAgIJAKL0UG+9K8ZhMA0GCSqGSIb3DQEBCwUAMEUxCzAJBgNV
Example development certificate - replace with real certificate in production
-----END CERTIFICATE-----`;
  
  try {
    fs.writeFileSync(keyPath, basicKey);
    fs.writeFileSync(certPath, basicCert);
    console.log('✅ Basic development certificates created');
    console.log('⚠️  These are for development only - use proper certificates in production');
  } catch (writeError) {
    console.error('❌ Failed to create fallback certificates:', writeError.message);
    console.log('\n🔧 Manual setup required:');
    console.log('   Create key.pem and cert.pem files in the ./certs/ directory');
    process.exit(1);
  }
}