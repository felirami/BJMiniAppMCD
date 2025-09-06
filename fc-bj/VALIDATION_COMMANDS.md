# Quick Validation Commands

## 🚀 One-Line Validation Script

```bash
# Run the validation script (replace with your domain)
./scripts/validate-deployment.sh your-domain.com
```

## 📋 Manual Validation Commands

### 1. Check Manifest Files

```bash
# Check if manifests are accessible
curl -I https://your-domain.com/manifest.json
curl -I https://your-domain.com/.well-known/farcaster.json

# Validate JSON content
curl https://your-domain.com/manifest.json | jq .
curl https://your-domain.com/.well-known/farcaster.json | jq .
```

### 2. Check Meta Tags

```bash
# Check HTML meta tags
curl -s https://your-domain.com | grep -E "(og:|twitter:|farcaster:|manifest)"

# Check for manifest link
curl -s https://your-domain.com | grep 'rel="manifest"'
```

### 3. Check Headers

```bash
# Check Content-Type headers
curl -I https://your-domain.com/manifest.json | grep -i content-type
curl -I https://your-domain.com/.well-known/farcaster.json | grep -i content-type

# Check Cache-Control headers
curl -I https://your-domain.com/manifest.json | grep -i cache-control
```

### 4. Test Assets

```bash
# Check required assets
curl -I https://your-domain.com/icon-192.png
curl -I https://your-domain.com/icon-512.png
curl -I https://your-domain.com/screenshot-1.png
```

### 5. Test HTTPS

```bash
# Check SSL certificate
openssl s_client -connect your-domain.com:443 -servername your-domain.com

# Test HTTPS redirect
curl -I http://your-domain.com
```

## ✅ Post-Deployment Checklist

### Manifest Validation
- [ ] `https://your-domain.com/manifest.json` returns 200 OK
- [ ] `https://your-domain.com/.well-known/farcaster.json` returns 200 OK
- [ ] Both return `Content-Type: application/json`
- [ ] Both have valid JSON structure

### Meta Tags
- [ ] HTML contains `<link rel="manifest" href="/manifest.json">`
- [ ] Open Graph tags present (`og:title`, `og:description`, `og:image`)
- [ ] Twitter Card tags present
- [ ] Farcaster app ID meta tag present

### Preview Loading
- [ ] App loads without errors
- [ ] Farcaster SDK initializes
- [ ] No console errors
- [ ] Images load correctly

### Ready() Logs
- [ ] Check browser console for Farcaster SDK ready logs
- [ ] Verify `FarcasterProvider` initializes
- [ ] Check for authentication warnings
- [ ] API endpoints respond correctly

## 🔗 Farcaster Testing

1. **Mini App Preview Tool**: https://warpcast.com/~/developers/miniapps
2. **Manifest URL**: `https://your-domain.com/manifest.json`
3. **Test in Farcaster client** after approval

## 🛠️ Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| 404 on manifest | Check files are in `public/` directory |
| Wrong Content-Type | Verify `next.config.js` headers |
| CORS errors | Check domain whitelist in Farcaster settings |
| Auth failures | Verify environment variables |

### Debug Commands

```bash
# Check all static files
find public/ -name "*.png" -o -name "*.json" | xargs -I {} curl -I https://your-domain.com/{}

# Validate JSON syntax
curl https://your-domain.com/manifest.json | python -m json.tool
curl https://your-domain.com/.well-known/farcaster.json | python -m json.tool

# Check for redirects
curl -L https://your-domain.com/manifest.json
```
