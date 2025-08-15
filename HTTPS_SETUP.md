# HTTPS Setup for Camera Access

This guide explains how to enable HTTPS for the E-Tiket frontend to allow camera access on mobile browsers (Chrome, Android browsers).

## Why HTTPS is Required

Modern browsers require HTTPS to access device cameras for security reasons. This is especially important for:
- QR code scanning functionality
- Mobile browsers (Chrome, Safari, Android browsers)
- Progressive Web App (PWA) features

## Quick Setup

### Option 1: Automatic Certificate Generation (Recommended)

```bash
# Navigate to frontend directory
cd frontend

# Run development server with HTTPS
npm run dev:https
```

This will:
1. Automatically generate self-signed certificates
2. Start the Vite dev server with HTTPS enabled
3. Make the app accessible at `https://localhost:5173`

### Option 2: Manual Certificate Generation

```bash
# Generate certificates only
npm run generate-certs

# Then run normal dev server (configured for HTTPS)
npm run dev
```

## Browser Setup

### Desktop Browsers
1. Navigate to `https://localhost:5173`
2. You'll see a security warning about self-signed certificates
3. Click "Advanced" → "Proceed to localhost (unsafe)"
4. The camera should now work for QR scanning

### Mobile Browsers
1. Find your computer's IP address:
   ```bash
   # Windows
   ipconfig
   
   # Look for IPv4 Address (e.g., 192.168.1.100)
   ```

2. On your mobile device, navigate to:
   ```
   https://[YOUR_IP]:5173
   ```
   Example: `https://192.168.1.100:5173`

3. Accept the security certificate warning
4. Camera access should now work for QR scanning

## Alternative: Using mkcert (Trusted Certificates)

For a better development experience without security warnings:

1. Install mkcert:
   ```bash
   # Windows (using Chocolatey)
   choco install mkcert
   
   # Or download from: https://github.com/FiloSottile/mkcert/releases
   ```

2. Install the local CA:
   ```bash
   mkcert -install
   ```

3. Generate certificates:
   ```bash
   cd frontend
   mkdir certs
   mkcert -key-file certs/key.pem -cert-file certs/cert.pem localhost 127.0.0.1 ::1 [YOUR_IP]
   ```

4. Run the dev server:
   ```bash
   npm run dev
   ```

## Troubleshooting

### Camera Not Working
- Ensure you're using HTTPS (not HTTP)
- Check browser permissions for camera access
- Try refreshing the page after accepting certificates
- Clear browser cache and cookies

### Certificate Errors
- Make sure certificates exist in `./certs/` directory
- Regenerate certificates if they're expired
- Check that both `key.pem` and `cert.pem` files are present

### Mobile Access Issues
- Ensure your mobile device is on the same network
- Use your computer's actual IP address, not localhost
- Accept certificate warnings on mobile browser
- Try different mobile browsers (Chrome, Firefox, Safari)

## Production Deployment

⚠️ **Important**: The generated certificates are for development only!

For production:
1. Use proper SSL certificates from a trusted CA
2. Configure your web server (nginx, Apache) for HTTPS
3. Update the Vite configuration for production builds

## Files Created

- `generate-certs.js` - Certificate generation script
- `certs/key.pem` - Private key (auto-generated)
- `certs/cert.pem` - Certificate (auto-generated)
- `vite.config.js` - Updated with HTTPS configuration

## Security Notes

- Self-signed certificates are only for development
- Never use development certificates in production
- The `certs/` directory is gitignored for security
- Regenerate certificates periodically (they expire after 365 days)