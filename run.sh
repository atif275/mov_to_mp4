#!/bin/bash
echo "Starting Docker containers..."
docker compose up --build -d
echo "All services are up and running!"
