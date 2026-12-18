cd "$(dirname "$0")"
rm -f result.txt
python3 srv.py & P=$!
python3 -c "import time;time.sleep(1)"
D=$(mktemp -d)
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu $1 --user-data-dir=$D --window-size=800,1000 http://127.0.0.1:8796/test.html >/dev/null 2>&1 & C=$!
for i in $(seq 1 540); do [ -s result.txt ] && break; python3 -c "import time;time.sleep(1)"; done
cat result.txt 2>/dev/null || echo "no result"
kill $C $P 2>/dev/null
