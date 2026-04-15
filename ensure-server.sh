#!/bin/bash
if ! ss -tlnp 2>/dev/null | grep -q ":3000 "; then
    cd /home/z/my-project
    export DATABASE_URL="file:/home/z/my-project/db/custom.db"
    nohup node node_modules/.bin/next dev -p 3000 > /tmp/ensure-dev.log 2>&1 &
    echo "$(date): Started server PID=$!" >> /tmp/ensure-server.log
fi
