#!/bin/sh
set -eu

if [ -z "${VITE_SUPABASE_URL:-}" ] || [ -z "${VITE_SUPABASE_ANON_KEY:-}" ]; then
  echo "VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be set" >&2
  exit 1
fi

json_escape() {
  printf '%s' "$1" | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g' -e ':a' -e 'N' -e '$!ba' -e 's/\r//g' -e 's/\n/\\n/g'
}

cat > /usr/share/nginx/html/config.js <<EOF
window.__APP_CONFIG__ = {
  VITE_SUPABASE_URL: "$(json_escape "${VITE_SUPABASE_URL}")",
  VITE_SUPABASE_ANON_KEY: "$(json_escape "${VITE_SUPABASE_ANON_KEY}")",
  VITE_APP_NAME: "$(json_escape "${VITE_APP_NAME:-Insurance AI Hub}")",
  VITE_APP_DESCRIPTION: "$(json_escape "${VITE_APP_DESCRIPTION:-AI-powered insurance platform}")",
  VITE_APP_URL: "$(json_escape "${VITE_APP_URL:-}")",
  VITE_CONTACT_EMAIL: "$(json_escape "${VITE_CONTACT_EMAIL:-}")"
};
EOF

exec "$@"
