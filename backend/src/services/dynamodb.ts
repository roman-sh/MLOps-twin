// Import the necessary AWS SDK v3 clients and commands.
// We use modular imports to keep our application bundle size small.
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
   DynamoDBDocumentClient,
   QueryCommand, // The command to query for items by a partition key.
   PutCommand,   // The command to create or replace a single item.
} from "@aws-sdk/lib-dynamodb";

// --- Client Initialization ---
// This code runs only ONCE when the module is first imported by Node.js.
// This creates a single, long-lived client instance that will be reused
// across all requests, which is the most efficient pattern.

// 1. Create a standard DynamoDB client.
//    By passing an empty object {}, the client will automatically look for
//    AWS credentials in your environment (e.g., from `aws configure`).
const dynamoClient = new DynamoDBClient({});

// 2. Create a "Document Client".
//    This is a wrapper around the standard client that simplifies working with
//    JavaScript objects. It automatically handles the conversion between
//    JS types (like string, number) and DynamoDB's specific data types.
//    You will almost always want to use the Document Client.
const docClient = DynamoDBDocumentClient.from(dynamoClient);

// Define the name of our table as a constant to avoid typos.
const TABLE_NAME = "twin-memory-dev";

// --- Data Type Definition ---
// We define a TypeScript interface for our message objects. This gives us
// type safety and autocompletion in our code, ensuring we always use the
// correct property names and types when working with messages.
export interface StoredMessage {
   sessionId: string;
   timestamp: number;
   role: "user" | "assistant";
   content: string;
}

// --- Service Functions ---

/**
 * Retrieves all messages for a given session ID from DynamoDB.
 * This function is exported so it can be imported and used in other files.
 * @param sessionId The ID of the conversation session we want to fetch.
 * @returns A promise that resolves to an array of messages, already sorted
 *          chronologically by DynamoDB thanks to our 'timestamp' sort key.
 */
export const getMessages = async (sessionId: string): Promise<StoredMessage[]> => {
   // 1. Create a QueryCommand.
   //    This command is designed to efficiently fetch a group of items that
   //    share the same partition key ('sessionId').
   const command = new QueryCommand({
      TableName: TABLE_NAME,
      // KeyConditionExpression defines the search criteria.
      // We are telling DynamoDB: "find all items where the partition key 'sessionId'
      // is equal to the value we provide."
      KeyConditionExpression: "sessionId = :sessionId",
      // ExpressionAttributeValues is a secure way to provide the actual value
      // for the placeholder ':sessionId' in the expression above. This prevents
      // injection attacks.
      ExpressionAttributeValues: {
         ":sessionId": sessionId,
      },
   });

   try {
      // 2. Send the command to DynamoDB.
      //    The 'await' keyword pauses the function until we get a response.
      //    We destructure the response to get the 'Items' property, which is
      //    an array of the JavaScript objects found in the database.
      const { Items } = await docClient.send(command);

      // 3. Return the items.
      //    If no items are found, 'Items' will be undefined. We use the '|| []'
      //    to ensure we always return an array, even an empty one.
      //    We cast the result to our StoredMessage[] type.
      return (Items as StoredMessage[]) || [];
   } catch (error) {
      // Basic error handling. In a production app, you might use a more
      // sophisticated logging service.
      console.error("Error retrieving messages from DynamoDB:", error);
      // Re-throw the error so the calling function knows the operation failed.
      throw error;
   }
};

/**
 * Saves a single message object to DynamoDB.
 * This is an "upsert" operation: if an item with the same primary key
 * (sessionId + timestamp) doesn't exist, it will be created. If it does
 * exist, it will be completely overwritten with the new item.
 * @param message The complete message object to save.
 */
export const saveMessage = async (message: StoredMessage) => {
   // 1. Create a PutCommand.
   //    This is the command for creating or replacing a single item.
   const command = new PutCommand({
      TableName: TABLE_NAME,
      // The 'Item' is the JavaScript object you want to save.
      // The Document Client will automatically marshal this into the
      // required DynamoDB format.
      Item: message,
   });

   try {
      // 2. Send the command to DynamoDB.
      await docClient.send(command);
   } catch (error) {
      console.error("Error saving message to DynamoDB:", error);
      throw error;
   }
};