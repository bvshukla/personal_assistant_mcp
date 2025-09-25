# Personal Assistant MCP Server

An MCP server that wraps the REST APIs from the `personal_assistant/` project, exposing them as MCP tools via `@modelcontextprotocol/sdk`.

## Prerequisites
- Node.js 18+
- A running Personal Assistant API (see `personal_assistant/`)

## Setup
```bash
cd personal_assistant_mcp
cp .env.example .env
# edit .env to set PA_BASE_URL and optionally PA_USER_ID
npm install
```

## Run
```bash
npm run dev
# or
npm start
```

On start, the server logs its status. Tools will call the Personal Assistant API. The `x-user-id` header is taken from `PA_USER_ID` in `.env`.

## Tools
- users.list
- users.summary (optionally pass `userId`)
- appointments.list (pagination/sorting)
- appointments.create
- followups.list (optionally pass `appointmentId`)
- followups.create
- teams.list (filters: owner, member)
- teams.create
- teams.addMembers
- teams.removeMember

## Environment
- `PA_BASE_URL` — base URL for the API, e.g., `http://localhost:3001`
- `PA_USER_ID` — default user id to send in `x-user-id` header

## Notes
- This is a minimal server to demonstrate MCP integration. Add more tools as needed (e.g., update/delete endpoints, richer queries).
