
import { OpenRouter } from '@openrouter/sdk';
import { type InputsUnion1, type OpenResponsesResult } from '@openrouter/sdk/models';
import { bashExecute, writeFileExecute, readFileExecute, listFilesExecute, tools } from './tools';
import { convertOutputItemToInput } from './convert';
import { systemPrompt } from './prompt';
import type { ToolCall } from '../types';

const client = new OpenRouter({
  apiKey: process.env.API_KEY,
});

const MODEL = "openrouter/free";

export interface AgentResult {
  content: string;
  toolCalls: ToolCall[];
}


// TODO: Send messages to the AI, execute any tool calls it makes, repeat until done.
//
// 1. Copy inputs into a new array (don't mutate the original)
// 2. Loop up to maxIterations:
//    a. Call client.responses.send({ responsesRequest: { model: MODEL, instructions: systemPrompt(projectDir), input: loopInputs, stream: true, tools } })
//    b. Iterate over the stream events:
//       - "response.output_text.delta" → append event.delta to a textContent string
//       - "response.completed" → save event.response
//    c. Push response.output items back into loopInputs using convertOutputItemToInput()
//    d. Filter response.output for items where type === "function_call"
//    e. If no tool calls → return { content: textContent, toolCalls: allToolCalls }
//    f. For each tool call, check toolcall.name and run the matching executor:
//       "bash"      → bashExecute(JSON.parse(toolcall.arguments).command, projectDir)
//       "writeFile" → writeFileExecute(JSON.parse(toolcall.arguments), projectDir)
//       "readFile"  → readFileExecute(JSON.parse(toolcall.arguments), projectDir)
//       "listFiles" → listFilesExecute(JSON.parse(toolcall.arguments), projectDir)
//       Then JSON.stringify the result, save it in allToolCalls, and push back:
//       { type: "function_call_output", callId: toolcall.callId, output: stringifiedResult }
// 3. If the loop runs out, return { content: "Agent reached maximum iterations.", toolCalls: allToolCalls }
export async function runAgentLoop(
  inputs: InputsUnion1[],
  projectDir: string,
  maxIterations: number = 10,
): Promise<AgentResult> {
  throw new Error("Not implemented — your turn!");
}
