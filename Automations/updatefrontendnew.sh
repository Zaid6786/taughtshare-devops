#!/bin/bash
set -e

# Set the Instance ID and path to the .env file
INSTANCE_ID="${INSTANCE_ID:-}" # Add your instance id here

if [ -z "$INSTANCE_ID" ]; then
    echo "INSTANCE_ID is empty; skipping EC2 IP lookup for frontend .env.docker."
    exit 0
fi

# Retrieve the public IP address of the specified EC2 instance
ipv4_address=$(aws ec2 describe-instances --instance-ids "$INSTANCE_ID" --query 'Reservations[0].Instances[0].PublicIpAddress' --output text)

# Path to the .env file
file_to_find="../DevOps_app/.env.docker"

if [ ! -f "$file_to_find" ]; then
    echo "ERROR: File not found: $file_to_find"
    exit 1
fi

# Check the current VITE_API_PATH in the .env file
current_url=$(grep -E '^VITE_API_PATH=' "$file_to_find" || true)

# Update the .env file if the IP address has changed
if [[ "$current_url" != "VITE_API_PATH=\"http://${ipv4_address}:31100\"" ]]; then
    sed -i -e "s|VITE_API_PATH.*|VITE_API_PATH=\"http://${ipv4_address}:31100\"|g" "$file_to_find"
fi
