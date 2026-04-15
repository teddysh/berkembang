#!/bin/bash
while true; do
    if ! curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 2>/dev/null | grep -q "200"; then
        echo "$(date): Server not responding, restarting..." >> /tmp/next-watchdog.log
        # Kill any existing next processes
        pkill -f "next dev" 2>/dev/null
        sleep 2
        # Start the server
        cd /home/z/my-project
        nohup bun run dev &>/tmp/next-dev-bun.log &
        disown
        echo "$(date): Server restarted" >> /tmp/next-watchdog.log
    fi
    sleep 10
done
