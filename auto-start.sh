#!/bin/bash
cd /home/z/my-project
while true; do
    if ! ss -tlnp 2>/dev/null | grep -q ":3000 "; then
        node node_modules/.bin/next dev -p 3000 >> /tmp/auto-dev.log 2>&1
    fi
    sleep 2
done
