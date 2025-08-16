import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, ScanCommand } from "@aws-sdk/lib-dynamodb";
import type { Property } from "@/data/properties";

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  },
});

const docClient = DynamoDBDocumentClient.from(client);
const tableName = process.env.DYNAMODB_TABLE_NAME || "properties";

export async function saveProperty(property: Property) {
  const command = new PutCommand({
    TableName: tableName,
    Item: {
      ...property,
      createdAt: new Date().toISOString(),
    },
  });
  
  return await docClient.send(command);
}

export async function getProperties(): Promise<Property[]> {
  const command = new ScanCommand({
    TableName: tableName,
  });
  
  const result = await docClient.send(command);
  return (result.Items || []) as Property[];
}