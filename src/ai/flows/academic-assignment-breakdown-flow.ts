'use server';
/**
 * @fileOverview An AI assistant that breaks down academic assignments or study topics into structured task groups and items.
 *
 * - academicAssignmentBreakdown - A function that handles the breakdown process.
 * - AcademicAssignmentBreakdownInput - The input type for the academicAssignmentBreakdown function.
 * - AcademicAssignmentBreakdownOutput - The return type for the academicAssignmentBreakdown function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AcademicAssignmentBreakdownInputSchema = z.object({
  assignment: z.string().describe('The large academic assignment or study topic to be broken down.'),
});
export type AcademicAssignmentBreakdownInput = z.infer<typeof AcademicAssignmentBreakdownInputSchema>;

const TaskItemSchema = z.object({
  description: z.string().describe('The description of the task item.'),
});

const TaskGroupSchema = z.object({
  name: z.string().describe('The name of the task group (e.g., "Research", "Drafting").'),
  taskItems: z.array(TaskItemSchema).describe('A list of individual task items within this group.'),
});

const AcademicAssignmentBreakdownOutputSchema = z.object({
  taskGroups: z.array(TaskGroupSchema).describe('A list of suggested task groups, each containing task items.'),
});
export type AcademicAssignmentBreakdownOutput = z.infer<typeof AcademicAssignmentBreakdownOutputSchema>;

export async function academicAssignmentBreakdown(input: AcademicAssignmentBreakdownInput): Promise<AcademicAssignmentBreakdownOutput> {
  return academicAssignmentBreakdownFlow(input);
}

const prompt = ai.definePrompt({
  name: 'academicAssignmentBreakdownPrompt',
  input: {schema: AcademicAssignmentBreakdownInputSchema},
  output: {schema: AcademicAssignmentBreakdownOutputSchema},
  prompt: `You are an expert academic assistant that helps students break down large assignments or study topics into manageable task groups and individual task items.

The goal is to create a structured and actionable study plan, leveraging common academic structures like research, outlining, drafting, reviewing, studying chapters, practice problems, etc.

Break down the following academic assignment or study topic into a list of task groups, and within each task group, list specific, actionable task items.

Assignment/Study Topic: {{{assignment}}}`,
});

const academicAssignmentBreakdownFlow = ai.defineFlow(
  {
    name: 'academicAssignmentBreakdownFlow',
    inputSchema: AcademicAssignmentBreakdownInputSchema,
    outputSchema: AcademicAssignmentBreakdownOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
