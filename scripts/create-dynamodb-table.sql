-- DynamoDB Table Creation Script
-- This script creates the QueueEntries table with proper indexes

-- Main Table: QueueEntries
-- Partition Key: tokenNumber (String)
-- Sort Key: timestamp (Number)

CREATE TABLE QueueEntries (
  tokenNumber STRING HASH KEY,
  timestamp NUMBER RANGE KEY,
  id STRING,
  status STRING,
  customerName STRING,
  phoneNumber STRING,
  serviceType STRING,
  estimatedWaitTime NUMBER,
  createdAt STRING,
  updatedAt STRING
);

-- Global Secondary Index: status-timestamp-index
-- This allows querying by status and sorting by timestamp
CREATE GSI status-timestamp-index ON QueueEntries (
  status HASH KEY,
  timestamp RANGE KEY
);

-- Global Secondary Index: id-index
-- This allows querying by token ID
CREATE GSI id-index ON QueueEntries (
  id HASH KEY
);

-- Note: In actual AWS DynamoDB, you would create this table using:
-- 1. AWS Console
-- 2. AWS CLI
-- 3. CloudFormation/CDK
-- 4. Terraform

-- AWS CLI Example:
-- aws dynamodb create-table \
--   --table-name QueueEntries \
--   --attribute-definitions \
--     AttributeName=tokenNumber,AttributeType=S \
--     AttributeName=timestamp,AttributeType=N \
--     AttributeName=status,AttributeType=S \
--     AttributeName=id,AttributeType=S \
--   --key-schema \
--     AttributeName=tokenNumber,KeyType=HASH \
--     AttributeName=timestamp,KeyType=RANGE \
--   --global-secondary-indexes \
--     IndexName=status-timestamp-index,KeySchema=[{AttributeName=status,KeyType=HASH},{AttributeName=timestamp,KeyType=RANGE}],Projection={ProjectionType=ALL},ProvisionedThroughput={ReadCapacityUnits=5,WriteCapacityUnits=5} \
--     IndexName=id-index,KeySchema=[{AttributeName=id,KeyType=HASH}],Projection={ProjectionType=ALL},ProvisionedThroughput={ReadCapacityUnits=5,WriteCapacityUnits=5} \
--   --provisioned-throughput ReadCapacityUnits=5,WriteCapacityUnits=5
