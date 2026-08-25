#!/bin/bash
echo "Starting EduMentor in production mode..."

docker-compose -f docker-compose.yml up -d --build

echo "Production stack started."
