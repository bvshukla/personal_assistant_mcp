const { FastMCP } = require('fastmcp');
const { z } = require('zod');
const { apiRequest, BASE_URL } = require('./api');
require('dotenv').config();

const mcp = new FastMCP({
  name: 'personal_assistant_mcp',
  version: '0.1.0',
  description: 'Fast MCP server for Personal Assistant API'
});

function respond (data) {
  return [{ type: 'json', json: data }];
}

// Users
mcp.tool(
  'users.list',
  'List users',
  z.object({}),
  async () => respond(await apiRequest('/api/users'))
);

mcp.tool(
  'users.summary',
  'Summary for current user (or specified userId)',
  z.object({
    userId: z.string().optional(),
    page: z.number().optional(),
    limit: z.number().optional(),
    fupPage: z.number().optional(),
    fupLimit: z.number().optional()
  }),
  async (input) => {
    const path = input.userId ? `/api/users/${input.userId}/summary` : '/api/users/summary';
    const query = {};
    if (input.page) query.page = input.page;
    if (input.limit) query.limit = input.limit;
    if (input.fupPage) query.fupPage = input.fupPage;
    if (input.fupLimit) query.fupLimit = input.fupLimit;
    return respond(await apiRequest(path, { query }));
  }
);

// Appointments
mcp.tool(
  'appointments.list',
  'List appointments for current user with pagination/sorting',
  z.object({
    page: z.number().optional(),
    limit: z.number().optional(),
    sort: z.string().optional(),
    order: z.enum(['asc', 'desc']).optional()
  }),
  async (input) => respond(await apiRequest('/api/appointments', { query: input }))
);

mcp.tool(
  'appointments.create',
  'Create an appointment for the current user',
  z.object({
    title: z.string(),
    location: z.string().optional(),
    startAt: z.string(),
    endAt: z.string(),
    notes: z.string().optional()
  }),
  async (input) => respond(await apiRequest('/api/appointments', { method: 'POST', body: input }))
);

// Follow-ups
mcp.tool(
  'followups.list',
  'List follow-ups, optionally filter by appointmentId',
  z.object({
    appointmentId: z.string().optional(),
    page: z.number().optional(),
    limit: z.number().optional(),
    sort: z.string().optional(),
    order: z.enum(['asc', 'desc']).optional()
  }),
  async (input) => {
    if (input.appointmentId) {
      return respond(await apiRequest(`/api/appointments/${input.appointmentId}/followups`, { query: input }));
    }
    return respond(await apiRequest('/api/followups', { query: input }));
  }
);

mcp.tool(
  'followups.create',
  'Create a follow-up for an appointment',
  z.object({
    appointment: z.string(),
    title: z.string(),
    description: z.string().optional(),
    assignee: z.string().optional(),
    dueAt: z.string().optional()
  }),
  async (input) => respond(await apiRequest('/api/followups', { method: 'POST', body: input }))
);

// Teams
mcp.tool(
  'teams.list',
  'List teams (default: owned by or include current user)',
  z.object({
    owner: z.string().optional(),
    member: z.string().optional(),
    page: z.number().optional(),
    limit: z.number().optional()
  }),
  async (input) => respond(await apiRequest('/api/teams', { query: input }))
);

mcp.tool(
  'teams.create',
  'Create a team (owner must equal current user id)',
  z.object({
    name: z.string(),
    description: z.string().optional(),
    owner: z.string(),
    members: z.array(z.string()).optional()
  }),
  async (input) => respond(await apiRequest('/api/teams', { method: 'POST', body: input }))
);

mcp.tool(
  'teams.addMembers',
  'Add members to a team (owner only)',
  z.object({ teamId: z.string(), members: z.array(z.string()) }),
  async (input) => respond(await apiRequest(`/api/teams/${input.teamId}/members`, { method: 'POST', body: { members: input.members } }))
);

mcp.tool(
  'teams.removeMember',
  'Remove a member from a team (owner only)',
  z.object({ teamId: z.string(), userId: z.string() }),
  async (input) => respond(await apiRequest(`/api/teams/${input.teamId}/members/${input.userId}`, { method: 'DELETE' }))
);

mcp.start().then(() => {
  // eslint-disable-next-line no-console
  console.log(`[MCP] personal_assistant_mcp (fastmcp) started. Base API: ${BASE_URL}`);
}).catch((err) => {
  // eslint-disable-next-line no-console
  console.error('MCP server failed to start:', err);
  process.exit(1);
});
