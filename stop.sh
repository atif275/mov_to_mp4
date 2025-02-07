#!/bin/bash
echo "Stopping Docker containers..."
docker compose down --remove-orphans
echo "All services have been stopped!"
