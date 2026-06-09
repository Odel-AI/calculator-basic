import { describe, test, expect } from 'vitest';
import worker from './index';

/**
 * Parse an MCP JSON-RPC response from the Streamable HTTP transport, which may
 * reply as application/json or as a `text/event-stream` (SSE) frame.
 */
async function parseMcp(response: Response): Promise<{ result?: { content?: Array<{ text: string }>; tools?: Array<{ name: string }> }; error?: unknown }> {
	const contentType = response.headers.get('content-type') ?? '';
	if (contentType.includes('text/event-stream')) {
		const text = await response.text();
		const dataLine = text.split('\n').find((l) => l.startsWith('data: '));
		if (!dataLine) throw new Error('No data frame in SSE response');
		return JSON.parse(dataLine.slice(6));
	}
	return response.json();
}

function mcpRequest(method: string, params?: Record<string, unknown>): Request {
	return new Request('http://calculator/mcp', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
		body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params })
	});
}

/** Invoke a tool and return its parsed business result (`{ success, result }` / `{ success, error }`). */
async function callTool(name: string, args: Record<string, unknown>): Promise<{ success: boolean; result?: number; error?: string }> {
	const response = await worker.fetch(mcpRequest('tools/call', { name, arguments: args }));
	const parsed = await parseMcp(response);
	const text = parsed.result?.content?.[0]?.text;
	if (!text) throw new Error(`No tool content in response: ${JSON.stringify(parsed)}`);
	return JSON.parse(text);
}

describe('Calculator Module - MCP compliance', () => {
	test('lists the four arithmetic tools', async () => {
		const response = await worker.fetch(mcpRequest('tools/list'));
		const parsed = await parseMcp(response);
		const names = (parsed.result?.tools ?? []).map((t) => t.name).sort();
		expect(names).toEqual(['add', 'divide', 'multiply', 'subtract']);
	});
});

describe('Calculator Module - Business Logic', () => {
	describe('add', () => {
		test('adds two positive numbers', async () => {
			const r = await callTool('add', { a: 5, b: 3 });
			expect(r).toEqual({ success: true, result: 8 });
		});

		test('adds negative numbers', async () => {
			const r = await callTool('add', { a: -5, b: -3 });
			expect(r).toEqual({ success: true, result: -8 });
		});
	});

	describe('subtract', () => {
		test('subtracts two numbers', async () => {
			const r = await callTool('subtract', { a: 10, b: 3 });
			expect(r).toEqual({ success: true, result: 7 });
		});
	});

	describe('multiply', () => {
		test('multiplies two numbers', async () => {
			const r = await callTool('multiply', { a: 6, b: 7 });
			expect(r).toEqual({ success: true, result: 42 });
		});

		test('handles multiplication by zero', async () => {
			const r = await callTool('multiply', { a: 5, b: 0 });
			expect(r).toEqual({ success: true, result: 0 });
		});
	});

	describe('divide', () => {
		test('divides two numbers', async () => {
			const r = await callTool('divide', { a: 15, b: 3 });
			expect(r).toEqual({ success: true, result: 5 });
		});

		test('handles division by zero gracefully', async () => {
			const r = await callTool('divide', { a: 10, b: 0 });
			expect(r.success).toBe(false);
			expect(r.error).toMatch(/division by zero/i);
		});

		test('handles decimal division', async () => {
			const r = await callTool('divide', { a: 10, b: 4 });
			expect(r).toEqual({ success: true, result: 2.5 });
		});
	});
});
