@echo off
REM Run the browser version without installing: http://127.0.0.1:8888/
cd /d "%~dp0"
start "" http://127.0.0.1:8888/
echo Open http://127.0.0.1:8888/ in your browser (close this window to stop)
python -m http.server 8888 --bind 127.0.0.1 --directory app
