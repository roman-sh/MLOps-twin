# AI Digital Twin (TypeScript Edition)

This project is an implementation of the "AI Digital Twin" from the "AI in Production" course. It follows the core principles and weekly goals of the course but with a modified, production-ready TypeScript-based stack.

## Architecture Overview

This project builds a conversational AI chat application using a modern, serverless architecture on AWS. The architecture is composed of two main parts: a frontend application and a backend service.

-   **Frontend:** A static-site generated (SSG) Next.js 16 application, hosted on S3 and distributed globally with CloudFront.
-   **Backend:** A lightweight API built with Node.js and the Hono web framework, deployed as an AWS Lambda function and fronted by API Gateway.
-   **Memory:** Conversation history is stored and managed in a DynamoDB table, providing a scalable and high-performance persistence layer from day one.
-   **AI Model:** The backend will integrate directly with **AWS Bedrock**, using a frontier model like Anthropic's Claude or Meta's Llama.
-   **Infrastructure as Code:** The entire cloud infrastructure is defined and managed using Terraform.
-   **CI/CD:** Automated deployments for different environments (dev, test, prod) are handled by GitHub Actions.

## Divergence from the Course Material

This implementation intentionally diverges from the course's prescribed technology stack and progression to build upon existing knowledge and explore an alternative, robust architecture.

1.  **Backend Language and Framework:**
    *   **Course:** Python with FastAPI.
    *   **This Project:** Node.js with TypeScript and the [Hono](https://hono.dev/) framework. This choice was made to build a full-stack TypeScript application and leverage Hono's high-performance, lightweight nature, which is ideal for serverless environments like AWS Lambda.

2.  **Memory Implementation:**
    *   **Course:** The course follows a progression:
        1.  Day 1: Local file-based memory (`.json` files).
        2.  Day 2: Refactor to use S3 for file storage in the cloud.
        3.  Intended (but not implemented): A final refactor to DynamoDB.
    *   **This Project:** We are skipping the file-based and S3-based memory implementations and starting directly with **DynamoDB on Day 1**. Given prior experience with S3 and basic persistence concepts, this approach allows for a more focused learning experience on building with a production-grade, serverless database from the outset.

3.  **AI Service Integration:**
    *   **Course:** The course starts with the OpenAI API on Day 1 and refactors to AWS Bedrock on Day 3.
    *   **This Project:** We will start directly with **AWS Bedrock on Day 1**. This streamlines the development process and allows us to focus on building a cohesive, AWS-native application from the beginning. The conversation history will be stored using the native data format of the Bedrock `Converse` API.

This approach allows us to follow the course's high-level architectural patterns (serverless, IaC, CI/CD) while tailoring the implementation to a different technology stack and accelerating the adoption of a more scalable persistence solution.
