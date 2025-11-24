import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { v4 as uuidv4 } from 'uuid'
import importAsString from 'import-as-string'
import OpenAI from 'openai'
import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions'

// Import our new service functions and type
import { getMessages, saveMessage, type StoredMessage } from './services/dynamodb.js'

const PERSONALITY = importAsString('../prompts/me.md')
const client = new OpenAI()


interface ApiChatBody {
   message: string
   sessionId: string | undefined
}


export const app = new Hono()

app.use('*', cors({ origin: process.env.CORS_ORIGINS! }))

app.get('/', (c) => {
   return c.text('Hello Hono!')
})

app.post('/chat', async (c) => {
   // 1. Get the message and an optional sessionId from the request body.
   const body: ApiChatBody = await c.req.json()
   const sessionId = body.sessionId || uuidv4()
   const userMessageContent = body.message

   // 2. Fetch the existing conversation history from DynamoDB.
   const history = await getMessages(sessionId)

   // 3. Prepare the message payload for the OpenAI API.
   //    Start with the system personality prompt.
   const messages: ChatCompletionMessageParam[] = [
      { role: 'system', content: PERSONALITY },
      ...history.map(message => ({
         role: message.role, content: message.content
      })),
      { role: 'user', content: userMessageContent }
   ]

   // 4. Call the OpenAI API to get the chat completion.
   const completion = await client.chat.completions.create({
      model: 'gpt-4.1-mini',
      messages,
   })
   const assistantResponse = completion.choices[0].message.content

   // 5. Save both the user's message and the assistant's response to DynamoDB.
   //    We create the objects that match our StoredMessage interface.
   const userMessage: StoredMessage = {
      sessionId,
      timestamp: Date.now(),
      role: 'user',
      content: userMessageContent,
   }

   // Use a slightly later timestamp for the assistant's message to ensure correct ordering.
   const assistantMessage: StoredMessage = {
      sessionId,
      timestamp: Date.now() + 1,
      role: 'assistant',
      content: assistantResponse!,
   }

   // Await both save operations in parallel for better performance.
   await Promise.all([
      saveMessage(userMessage),
      saveMessage(assistantMessage),
   ])

   // 6. Return the assistant's response and the sessionId to the client.
   return c.json({
      response: assistantResponse,
      sessionId,
   })
})

