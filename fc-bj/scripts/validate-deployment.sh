#!/bin/bash

# Farcaster Mini App Deployment Validation Script
# Usage: ./scripts/validate-deployment.sh <your-domain.com>

if [ $# -eq 0 ]; then
    echo "Usage: $0 <your-domain.com>"
    echo "Example: $0 myapp.vercel.app"
    exit 1
fi

DOMAIN=$1
BASE_URL="https://$DOMAIN"

echo "🔍 Validating Farcaster Mini App deployment for $DOMAIN"
echo "=================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to check URL
check_url() {
    local url=$1
    local description=$2
    local expected_content_type=$3
    
    echo -n "Checking $description... "
    
    response=$(curl -s -I "$url" 2>/dev/null)
    http_code=$(echo "$response" | head -n 1 | cut -d' ' -f2)
    content_type=$(echo "$response" | grep -i "content-type:" | cut -d' ' -f2 | tr -d '\r')
    
    if [ "$http_code" = "200" ]; then
        if [ -n "$expected_content_type" ] && [[ "$content_type" == *"$expected_content_type"* ]]; then
            echo -e "${GREEN}✅ OK${NC} (Content-Type: $content_type)"
            return 0
        elif [ -n "$expected_content_type" ]; then
            echo -e "${YELLOW}⚠️  OK but wrong Content-Type${NC} (Expected: $expected_content_type, Got: $content_type)"
            return 1
        else
            echo -e "${GREEN}✅ OK${NC}"
            return 0
        fi
    else
        echo -e "${RED}❌ FAILED${NC} (HTTP $http_code)"
        return 1
    fi
}

# Function to validate JSON
validate_json() {
    local url=$1
    local description=$2
    
    echo -n "Validating $description JSON... "
    
    json_response=$(curl -s "$url" 2>/dev/null)
    
    if echo "$json_response" | jq . >/dev/null 2>&1; then
        echo -e "${GREEN}✅ Valid JSON${NC}"
        return 0
    else
        echo -e "${RED}❌ Invalid JSON${NC}"
        echo "Response: $json_response"
        return 1
    fi
}

# Function to check meta tags
check_meta_tags() {
    local url=$1
    local description=$2
    
    echo -n "Checking $description meta tags... "
    
    html=$(curl -s "$url" 2>/dev/null)
    
    # Check for manifest link
    if echo "$html" | grep -q 'rel="manifest"'; then
        echo -e "${GREEN}✅ Manifest link found${NC}"
    else
        echo -e "${RED}❌ Manifest link missing${NC}"
    fi
    
    # Check for Open Graph tags
    if echo "$html" | grep -q 'property="og:'; then
        echo -e "${GREEN}✅ Open Graph tags found${NC}"
    else
        echo -e "${YELLOW}⚠️  Open Graph tags missing${NC}"
    fi
    
    # Check for Twitter Card tags
    if echo "$html" | grep -q 'name="twitter:'; then
        echo -e "${GREEN}✅ Twitter Card tags found${NC}"
    else
        echo -e "${YELLOW}⚠️  Twitter Card tags missing${NC}"
    fi
}

echo ""
echo "📋 Basic Connectivity Tests"
echo "---------------------------"

# Test basic connectivity
check_url "$BASE_URL" "Main page" "text/html"

echo ""
echo "📄 Manifest Files"
echo "-----------------"

# Check manifest files
check_url "$BASE_URL/manifest.json" "Web App Manifest" "application/json"
check_url "$BASE_URL/.well-known/farcaster.json" "Farcaster Manifest" "application/json"

echo ""
echo "🔍 JSON Validation"
echo "------------------"

# Validate JSON files
validate_json "$BASE_URL/manifest.json" "Web App Manifest"
validate_json "$BASE_URL/.well-known/farcaster.json" "Farcaster Manifest"

echo ""
echo "🏷️  Meta Tags"
echo "-------------"

# Check meta tags
check_meta_tags "$BASE_URL" "Main page"

echo ""
echo "🖼️  Assets"
echo "----------"

# Check required assets
check_url "$BASE_URL/icon-192.png" "192px Icon" "image/png"
check_url "$BASE_URL/icon-512.png" "512px Icon" "image/png"
check_url "$BASE_URL/screenshot-1.png" "Screenshot" "image/png"

echo ""
echo "🔒 Security & Headers"
echo "---------------------"

# Check HTTPS
echo -n "Checking HTTPS... "
if [[ "$BASE_URL" == https://* ]]; then
    echo -e "${GREEN}✅ Using HTTPS${NC}"
else
    echo -e "${RED}❌ Not using HTTPS${NC}"
fi

# Check SSL certificate
echo -n "Checking SSL certificate... "
if echo | openssl s_client -connect "$DOMAIN:443" -servername "$DOMAIN" 2>/dev/null | grep -q "Verify return code: 0"; then
    echo -e "${GREEN}✅ Valid SSL certificate${NC}"
else
    echo -e "${YELLOW}⚠️  SSL certificate issues${NC}"
fi

echo ""
echo "📊 Summary"
echo "----------"

# Count successes
total_checks=0
passed_checks=0

# This is a simplified version - in a real script you'd track each check
echo "Run the individual checks above to see detailed results."
echo ""
echo "🎯 Next Steps:"
echo "1. Replace placeholder assets with real images"
echo "2. Test in Farcaster Mini App Preview tool"
echo "3. Verify authentication flow works"
echo "4. Test on mobile devices"
echo ""
echo "🔗 Farcaster Mini App Preview:"
echo "https://warpcast.com/~/developers/miniapps"
echo "Manifest URL: $BASE_URL/manifest.json"
