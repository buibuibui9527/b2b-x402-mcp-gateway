FROM node:22-alpine

WORKDIR /app
COPY package.json server.mjs ./

ENV B2B_X402_MCP_URL="https://b2b-x402-gateway.lushha21.workers.dev/mcp"

ENTRYPOINT ["node", "/app/server.mjs"]
