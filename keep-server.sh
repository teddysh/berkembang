#!/bin/bash
cd /home/z/my-project
while true; do
    npx next start -p 3000
    echo "[$(date)] Server crashed, restarting in 1s..."
    sleep 1
done
