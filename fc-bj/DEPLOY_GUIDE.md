# Farcaster Mini App Deploy Guide

This guide covers deploying your Farcaster Mini App and validating the deployment.

## Prerequisites

- Farcaster Mini App credentials (App ID, App Secret, Redirect URI)
- Deployed Next.js application with HTTPS
- Domain name pointing to your deployment

## Files Created

The following files have been created for Farcaster Mini App deployment:

- `public/manifest.json` - Web App Manifest
- `public/.well-known/farcaster.json` - Farcaster-specific manifest
- Updated `next.config.js` with proper headers
- Updated `app/layout.tsx` with meta tags

## Required Assets

You need to create the following assets in the `public/` directory:

```bash
# Create required icon and screenshot files
touch public/icon-192.png
touch public/icon-512.png
touch public/screenshot-1.png
```

**Asset Requirements:**
- `icon-192.png`: 192x192px PNG icon
- `icon-512.png`: 512x512px PNG icon  
- `screenshot-1.png`: 1280x720px PNG screenshot

## Environment Variables

Ensure your `.env.local` file contains:

```env
NEXT_PUBLIC_FARCASTER_APP_ID=your_app_id_here
NEXT_PUBLIC_FARCASTER_APP_SECRET=your_app_secret_here
NEXT_PUBLIC_FARCASTER_REDIRECT_URI=your_redirect_uri_here
```

## Deployment Steps

### 1. Build the Application

```bash
npm run build
```

### 2. Deploy to Your Platform

Deploy to your preferred platform (Vercel, Netlify, etc.):

```bash
# Example for Vercel
npx vercel --prod

# Example for Netlify
npm run build
# Upload dist/ folder to Netlify
```

### 3. Update Environment Variables

Set the environment variables in your deployment platform:
- `NEXT_PUBLIC_FARCASTER_APP_ID`
- `NEXT_PUBLIC_FARCASTER_APP_SECRET` 
- `NEXT_PUBLIC_FARCASTER_REDIRECT_URI`

## Validation Commands

### 1. Validate Manifest Files

```bash
# Check if manifest.json is accessible
curl -I https://your-domain.com/manifest.json

# Check if farcaster.json is accessible
curl -I https://your-domain.com/.well-known/farcaster.json

# Validate manifest content
curl https://your-domain.com/manifest.json | jq .

# Validate farcaster manifest content
curl https://your-domain.com/.well-known/farcaster.json | jq .
```

### 2. Validate Meta Tags

```bash
# Check HTML meta tags
curl -s https://your-domain.com | grep -E "(og:|twitter:|farcaster:|manifest)"

# Check for proper manifest link
curl -s https://your-domain.com | grep 'rel="manifest"'
```

### 3. Validate Headers

```bash
# Check Content-Type headers
curl -I https://your-domain.com/manifest.json | grep -i content-type
curl -I https://your-domain.com/.well-known/farcaster.json | grep -i content-type

# Check Cache-Control headers
curl -I https://your-domain.com/manifest.json | grep -i cache-control
curl -I https://your-domain.com/.well-known/farcaster.json | grep -i cache-control
```

### 4. Test HTTPS and SSL

```bash
# Check SSL certificate
openssl s_client -connect your-domain.com:443 -servername your-domain.com

# Test HTTPS redirect
curl -I http://your-domain.com
```

## Post-Deployment Checklist

### ✅ Manifest Validation
- [ ] `https://your-domain.com/manifest.json` returns 200 OK
- [ ] `https://your-domain.com/.well-known/farcaster.json` returns 200 OK
- [ ] Both manifests return `Content-Type: application/json`
- [ ] Both manifests have valid JSON structure
- [ ] Manifest contains all required fields (name, description, icon, etc.)

### ✅ Meta Tags Validation
- [ ] HTML contains `<link rel="manifest" href="/manifest.json">`
- [ ] Open Graph tags are present (`og:title`, `og:description`, `og:image`)
- [ ] Twitter Card tags are present (`twitter:card`, `twitter:title`, etc.)
- [ ] Farcaster app ID meta tag is present
- [ ] Icon links are present and accessible

### ✅ Preview Loading
- [ ] App loads without errors in browser
- [ ] Farcaster SDK initializes properly
- [ ] Authentication flow works
- [ ] No console errors related to manifest or meta tags
- [ ] Images and icons load correctly

### ✅ Ready() Logs
- [ ] Check browser console for Farcaster SDK ready logs
- [ ] Verify `FarcasterProvider` initializes without errors
- [ ] Check for any authentication or SDK warnings
- [ ] Ensure all API endpoints respond correctly

### ✅ Farcaster Integration
- [ ] Test in Farcaster Mini App Preview tool
- [ ] Verify app appears in Farcaster client
- [ ] Test authentication flow end-to-end
- [ ] Verify user profile data loads correctly

## Troubleshooting

### Common Issues

1. **Manifest not found (404)**
   - Ensure files are in `public/` directory
   - Check Next.js build includes static files
   - Verify file paths are correct

2. **Wrong Content-Type**
   - Check `next.config.js` headers configuration
   - Ensure proper MIME types are set

3. **CORS issues**
   - Verify domain is whitelisted in Farcaster app settings
   - Check HTTPS is properly configured

4. **Authentication failures**
   - Verify environment variables are set correctly
   - Check redirect URI matches exactly
   - Ensure app credentials are valid

### Debug Commands

```bash
# Check all static files
curl -I https://your-domain.com/icon-192.png
curl -I https://your-domain.com/icon-512.png
curl -I https://your-domain.com/screenshot-1.png

# Validate JSON syntax
curl https://your-domain.com/manifest.json | python -m json.tool
curl https://your-domain.com/.well-known/farcaster.json | python -m json.tool

# Check for redirects
curl -L https://your-domain.com/manifest.json
curl -L https://your-domain.com/.well-known/farcaster.json
```

## Testing in Farcaster

1. **Farcaster Mini App Preview Tool**
   - Visit: https://warpcast.com/~/developers/miniapps
   - Enter your manifest URL: `https://your-domain.com/manifest.json`
   - Test the app functionality

2. **Production Testing**
   - Share your app link in Farcaster
   - Test on mobile and desktop
   - Verify all features work as expected

## Security Considerations

- Never expose `NEXT_PUBLIC_FARCASTER_APP_SECRET` in client-side code
- Use environment variables for all sensitive data
- Implement proper CORS policies
- Validate all user inputs
- Use HTTPS for all communications

## Performance Optimization

- Optimize images (WebP format recommended)
- Implement proper caching headers
- Minimize bundle size
- Use Next.js Image component for assets
- Enable compression in your deployment platform
