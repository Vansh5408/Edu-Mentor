#!/bin/bash
echo "Setting up EduMentor environment..."

cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env

echo "Environment files created. Please update them with your secrets."
