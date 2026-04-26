#!/usr/bin/env bash
set -euo pipefail

WEB_URL=${WEB_URL:-http://localhost:4010}
MOBILE_URL=${MOBILE_URL:-http://localhost:19006}
API_URL=${API_URL:-http://localhost:8010}

echo "[INFO] parity local smoke start"
echo "[INFO] WEB_URL=$WEB_URL"
echo "[INFO] MOBILE_URL=$MOBILE_URL"
echo "[INFO] API_URL=$API_URL"

check_contains() {
  local name="$1"
  local url="$2"
  local pattern="$3"

  local body
  body="$(curl -fsS "$url")"

  if ! grep -q "$pattern" <<<"$body"; then
    echo "[ERROR] $name failed: pattern '$pattern' not found in $url" >&2
    return 1
  fi

  echo "[OK] $name"
}

check_contains "web-home-shell" "$WEB_URL/" "BuildTrade"
check_contains "web-chat-route-shell" "$WEB_URL/chat" "/_next/static/chunks/app/chat/page.js"
check_contains "web-profile-route-shell" "$WEB_URL/profile" "/_next/static/chunks/app/profile/page.js"
check_contains "web-register-route-shell" "$WEB_URL/register" "/_next/static/chunks/app/register/page.js"
check_contains "web-notifications-route-shell" "$WEB_URL/notifications" "/_next/static/chunks/app/notifications/page.js"

MOBILE_BUNDLE_URL="$MOBILE_URL/index.bundle?platform=web&dev=true&hot=false&lazy=true&transform.engine=hermes&transform.routerRoot=app"
check_contains "mobile-web-shell" "$MOBILE_URL/" "surplus-hub-mobile"
check_contains "mobile-bundle-register-title" "$MOBILE_BUNDLE_URL" 'title: "자재 등록"'
check_contains "mobile-bundle-material-title" "$MOBILE_BUNDLE_URL" 'title: "자재 상세"'

if curl -fsS "$API_URL/api/health" >/dev/null 2>&1; then
  echo "[OK] api-health"
else
  echo "[WARN] api-health skipped (server not reachable at $API_URL/api/health)"
fi

echo "[INFO] parity local smoke done"
