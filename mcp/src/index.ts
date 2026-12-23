#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createClient } from './client.ts';
import { createServer } from './server.ts';

const baseUrl = process.env.OPEN_DICTIONARY_API_URL;
const server = createServer(createClient(baseUrl ? { baseUrl } : {}));
await server.connect(new StdioServerTransport());
