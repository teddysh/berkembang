#!/bin/bash
cd /home/z/my-project

(
    while true; do
        if ! ss -tlnp 2>/dev/null | grep -q ":3000 "; then
            echo "$(date): Starting..." >> /tmp/daemon-dev.log
            bun run dev >> /tmp/daemon-dev.log 2>&1
            echo "$(date): Stopped" >> /tmp/daemon-dev.log
        fi
        sleep 3
    done
) &
disown
