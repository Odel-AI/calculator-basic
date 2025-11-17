/**
 * Calculator Module
 *
 * Basic arithmetic operations using the Odel module SDK.
 * MCP-compliant with automatic schema generation from Zod.
 */

import { createModule, SuccessResponseSchema } from '@odel/module-sdk';
import { z } from 'zod';

// Input schemas
const BinaryOpInputSchema = z.object({
	a: z.number().describe('First number'),
	b: z.number().describe('Second number')
});

// Output schemas
const BinaryOpOutputSchema = SuccessResponseSchema(
	z.object({
		result: z.number().describe('The result of the operation')
	})
);

// Create module with tools
export default createModule()
	.tool({
		name: 'add',
		description: 'Add two numbers together',
		inputSchema: BinaryOpInputSchema,
		outputSchema: BinaryOpOutputSchema,
		handler: async (input, _context) => ({
			success: true as const,
			result: input.a + input.b
		})
	})
	.tool({
		name: 'subtract',
		description: 'Subtract second number from first number',
		inputSchema: BinaryOpInputSchema,
		outputSchema: BinaryOpOutputSchema,
		handler: async (input, _context) => ({
			success: true as const,
			result: input.a - input.b
		})
	})
	.tool({
		name: 'multiply',
		description: 'Multiply two numbers together',
		inputSchema: BinaryOpInputSchema,
		outputSchema: BinaryOpOutputSchema,
		handler: async (input, _context) => ({
			success: true as const,
			result: input.a * input.b
		})
	})
	.tool({
		name: 'divide',
		description: 'Divide first number by second number',
		inputSchema: BinaryOpInputSchema,
		outputSchema: BinaryOpOutputSchema,
		handler: async (input, _context) => {
			if (input.b === 0) {
				return {
					success: false as const,
					error: 'Division by zero'
				};
			}
			return {
				success: true as const,
				result: input.a / input.b
			};
		}
	})
	.build();
