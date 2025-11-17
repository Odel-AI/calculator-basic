import { describe, test, expect } from 'vitest';
import { testMCPCompliance, testTool, expectSuccess, expectError } from '@odel/module-sdk/testing';
import { env, createExecutionContext, waitOnExecutionContext } from 'cloudflare:test';
import worker from './index';

// Test MCP protocol compliance
testMCPCompliance(
	() => ({ worker, env, createExecutionContext, waitOnExecutionContext }),
	['add', 'subtract', 'multiply', 'divide']
);

// Module-specific business logic tests
describe('Calculator Module - Business Logic', () => {
	describe('add', () => {
		test('adds two positive numbers', async () => {
			const result = await testTool(worker, 'add', { a: 5, b: 3 });
			expectSuccess(result);
			expect(result.result).toBe(8);
		});

		test('adds negative numbers', async () => {
			const result = await testTool(worker, 'add', { a: -5, b: -3 });
			expectSuccess(result);
			expect(result.result).toBe(-8);
		});
	});

	describe('subtract', () => {
		test('subtracts two numbers', async () => {
			const result = await testTool(worker, 'subtract', { a: 10, b: 3 });
			expectSuccess(result);
			expect(result.result).toBe(7);
		});
	});

	describe('multiply', () => {
		test('multiplies two numbers', async () => {
			const result = await testTool(worker, 'multiply', { a: 6, b: 7 });
			expectSuccess(result);
			expect(result.result).toBe(42);
		});

		test('handles multiplication by zero', async () => {
			const result = await testTool(worker, 'multiply', { a: 5, b: 0 });
			expectSuccess(result);
			expect(result.result).toBe(0);
		});
	});

	describe('divide', () => {
		test('divides two numbers', async () => {
			const result = await testTool(worker, 'divide', { a: 15, b: 3 });
			expectSuccess(result);
			expect(result.result).toBe(5);
		});

		test('handles division by zero gracefully', async () => {
			const result = await testTool(worker, 'divide', { a: 10, b: 0 });
			expectError(result, /division by zero/i);
		});

		test('handles decimal division', async () => {
			const result = await testTool(worker, 'divide', { a: 10, b: 4 });
			expectSuccess(result);
			expect(result.result).toBe(2.5);
		});
	});
});
