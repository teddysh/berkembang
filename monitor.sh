#!/bin/bash
cd /home/z/my-project
while true; do
    SERVER=$(pgrep -c next-server 2>/dev/null || echo 0)
    if [ "$SERVER" = "0" ]; then
        echo "$(date): Starting server..." >> /home/z/my-project/monitor.log
        setsid bun run dev < /dev/null > /home/z/my-project/dev.log 2>&1 &
        sleep 8
    else
        # Keep server alive by pinging it
        curl -s --max-time 3 http://localhost:3000/ > /dev/null 2>&1
    fi
    sleep 3
done
