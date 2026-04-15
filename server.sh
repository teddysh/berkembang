#!/bin/bash
cd /home/z/my-project
while true; do
    echo "Starting server at $(date)" >> /home/z/my-project/server.log
    bun run dev 2>&1 | tee -a /home/z/my-project/dev.log
    echo "Server died at $(date), restarting in 2 seconds..." >> /home/z/my-project/server.log
    sleep 2
done
