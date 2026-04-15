#!/bin/bash
cd /home/z/my-project
export HOSTNAME="0.0.0.0"
while true; do
    npx next start -p 3000 -H 0.0.0.0
    echo "[$(date)] Server stopped, restarting in 2s..."
    sleep 2
done
