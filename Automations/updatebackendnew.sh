#!/bin/bash
set -e

# Set the Instance ID and path to the .env file
INSTANCE_ID="${INSTANCE_ID:-}" # Add your instance id here

if [ -z "$INSTANCE_ID" ]; then
    echo "INSTANCE_ID is empty; skipping EC2 IP lookup for backend .env.docker."
    exit 0
fi

# Retrieve the public IP address of the specified EC2 instance
ipv4_address=$(aws ec2 describe-instances --instance-ids "$INSTANCE_ID" --query 'Reservations[0].Instances[0].PublicIpAddress' --output text)

# Path to the .env file
file_to_find="../thoughtshare-backend/.env.docker"

if [ ! -f "$file_to_find" ]; then
    echo "ERROR: File not found: $file_to_find"
    exit 1
fi

# Check the current FRONTEND_URL in the .env file
current_url=$(grep -E '^FRONTEND_URL=' "$file_to_find" || true)

# Update the .env file if the IP address has changed
if [[ "$current_url" != "FRONTEND_URL=\"http://${ipv4_address}:5173\"" ]]; then
    sed -i -e "s|FRONTEND_URL.*|FRONTEND_URL=\"http://${ipv4_address}:5173\"|g" "$file_to_find"
fi
