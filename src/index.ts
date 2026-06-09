/**
 * Calculator Module
 *
 * Basic arithmetic operations, built on @odel/module-sdk v2 — a thin wrapper
 * over the official Model Context Protocol SDK.
 *
 * Pattern:
 * - build an official `McpServer` via `createOdelServer` and register tools
 *   with Zod input shapes
 * - serve over the stateless Web-standard Streamable HTTP transport (a fresh
 *   server + transport per request, no session id → accepts a bare `tools/call`
 *   with no `initialize` handshake, which is how Odel's mcp-proxy invokes it)
 *
 * This module needs no secrets or per-user context. For a module that does,
 * read identity via `getModuleContext(extra)` and secrets via
 * `getRequiredSecret(extra, name)` / `parseConfig(configSchema, extra)`.
 */

import { createOdelServer, WebStandardStreamableHTTPServerTransport, type CallToolResult } from '@odel/module-sdk/server';
import { SuccessResponseSchema } from '@odel/module-sdk';
import { z } from 'zod';

// Shared input shape for binary operations (a raw Zod shape, as registerTool expects).
const binaryInput = {
	a: z.number().describe('First number'),
	b: z.number().describe('Second number')
};

// Output contract (handy for typing / structured-output validation).
const binaryOutput = SuccessResponseSchema(z.object({ result: z.number().describe('The result of the operation') }));
type BinaryOutput = z.infer<typeof binaryOutput>;

/** Wrap a result object as an MCP tool result (text + structured content). */
function toolResult(output: BinaryOutput): CallToolResult {
	return {
		content: [{ type: 'text', text: JSON.stringify(output) }],
		structuredContent: output
	};
}

/** Build a fresh server per request (stateless). */
function buildServer() {
	// createOdelServer always exposes the `odel://config` marker (here empty,
	// since calculator declares no secrets) so it's identifiable as an Odel module.
	const server = createOdelServer({ name: 'calculator-basic', version: '2.0.0' });

	server.registerTool('add', { description: 'Add two numbers together', inputSchema: binaryInput }, async ({ a, b }) =>
		toolResult({ success: true, result: a + b })
	);

	server.registerTool('subtract', { description: 'Subtract second number from first number', inputSchema: binaryInput }, async ({ a, b }) =>
		toolResult({ success: true, result: a - b })
	);

	server.registerTool('multiply', { description: 'Multiply two numbers together', inputSchema: binaryInput }, async ({ a, b }) =>
		toolResult({ success: true, result: a * b })
	);

	server.registerTool('divide', { description: 'Divide first number by second number', inputSchema: binaryInput }, async ({ a, b }) => {
		if (b === 0) {
			return toolResult({ success: false, error: 'Division by zero' });
		}
		return toolResult({ success: true, result: a / b });
	});

	return server;
}

export default {
	async fetch(request: Request): Promise<Response> {
		// Optional health check.
		if (request.method === 'GET' && new URL(request.url).pathname === '/health') {
			return Response.json({ status: 'ok' });
		}

		const server = buildServer();
		const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined });
		await server.connect(transport);
		return transport.handleRequest(request);
	}
};
