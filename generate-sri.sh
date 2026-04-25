#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════
# generate-sri.sh
# Generates SHA-384 Subresource Integrity (SRI) hashes for all
# CDN scripts used in the portfolio.
#
# USAGE:
#   chmod +x generate-sri.sh
#   ./generate-sri.sh
#
# Then copy the output hashes into index.html <script> integrity attributes.
# ═══════════════════════════════════════════════════════════════

set -euo pipefail

GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo ""
echo -e "${CYAN}╔══════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║   SRI Hash Generator — SG Portfolio     ║${NC}"
echo -e "${CYAN}╚══════════════════════════════════════════╝${NC}"
echo ""

# Check dependencies
if ! command -v curl &>/dev/null; then
  echo -e "${RED}Error: curl is required. Install with: brew install curl${NC}"
  exit 1
fi
if ! command -v openssl &>/dev/null; then
  echo -e "${RED}Error: openssl is required.${NC}"
  exit 1
fi

generate_sri() {
  local url="$1"
  local name="$2"
  echo -e "${YELLOW}Fetching: ${name}...${NC}"
  local hash
  hash=$(curl -s --fail "$url" | openssl dgst -sha384 -binary | openssl base64 -A)
  if [ $? -eq 0 ] && [ -n "$hash" ]; then
    echo -e "${GREEN}✓ ${name}${NC}"
    echo "  integrity=\"sha384-${hash}\""
    echo "  URL: ${url}"
    echo ""
  else
    echo -e "${RED}✗ Failed to fetch: ${name}${NC}"
    echo ""
  fi
}

echo -e "Generating SHA-384 hashes...\n"

generate_sri \
  "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js" \
  "Three.js r128"

generate_sri \
  "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js" \
  "GSAP 3.12.2"

generate_sri \
  "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/ScrollTrigger.min.js" \
  "GSAP ScrollTrigger 3.12.2"

generate_sri \
  "https://unpkg.com/lenis@1.1.14/dist/lenis.min.js" \
  "Lenis 1.1.14"

generate_sri \
  "https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700;900&family=Rajdhani:wght@300;400;500;600;700&family=JetBrains+Mono:ital,wght@0,300;0,400;0,700;1,400&display=swap" \
  "Google Fonts CSS"

echo -e "${CYAN}══════════════════════════════════════════${NC}"
echo -e "${GREEN}Done! Copy integrity values into index.html${NC}"
echo -e "${CYAN}══════════════════════════════════════════${NC}"
echo ""
echo -e "${YELLOW}Next step:${NC}"
echo "  Add each integrity=\"sha384-...\" attribute to its matching"
echo "  <script> or <link> tag in index.html"
echo ""
