#!/bin/sh
# Run the browser version without installing: http://127.0.0.1:8888/
cd "$(dirname "$0")"
URL="http://127.0.0.1:8888/"
if curl -s -o /dev/null "$URL"; then
  echo "Already running at $URL — opening it in your browser."
  open "$URL" 2>/dev/null || xdg-open "$URL"
  exit 0
fi
echo "Open $URL in your browser (Ctrl+C to stop)"
( sleep 1; open "$URL" 2>/dev/null || xdg-open "$URL" ) &
exec python3 -m http.server 8888 --bind 127.0.0.1 --directory app
