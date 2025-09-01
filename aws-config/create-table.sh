#!/bin/bash
# Create DynamoDB table using JSON configuration
aws dynamodb create-table --cli-input-json file://aws-config/dynamodb-table.json
