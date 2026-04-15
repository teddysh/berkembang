#!/bin/bash
while true; do
    curl -s --max-time 3 -o /dev/null http://localhost:3000/ > /dev/null 2>&1
    sleep 5
done
