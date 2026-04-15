#!/bin/bash
cd /home/z/my-project

while true; do
    if ! ss -tlnp 2>/dev/null | grep -q ":3000 "; then
        echo "[$(date)] Port 3000 not listening, starting server..." >> /tmp/watchdog.log
        bun run dev >> /tmp/watchdog.log 2>&1
        echo "[$(date)] Server stopped" >> /tmp/watchdog.log
    fi
    sleep 3
done
