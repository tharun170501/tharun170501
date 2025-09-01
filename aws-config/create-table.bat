@echo off
REM Create DynamoDB table using JSON configuration for Windows
aws dynamodb create-table --cli-input-json file://aws-config/dynamodb-table.json
