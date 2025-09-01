#!/bin/bash

# Script to add custom:role attribute to existing Cognito User Pool
# Replace YOUR_USER_POOL_ID with your actual User Pool ID

USER_POOL_ID="YOUR_USER_POOL_ID"

echo "Adding custom:role attribute to User Pool: $USER_POOL_ID"

aws cognito-idp add-custom-attributes \
  --user-pool-id $USER_POOL_ID \
  --custom-attributes \
    Name=role,AttributeDataType=String,Required=false,Mutable=true

echo "Custom attribute added successfully!"
echo "Note: You may need to update existing users manually to set their role attribute."