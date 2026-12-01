// Conversion utilities

import {
  type InputsUnion1,
  type OpenAIResponsesRefusalContent,
  type OpenResponsesResult,
  type OutputFunctionCallItem,
  type OutputMessageItem,
  type OutputReasoningItem,
  type ResponseOutputText,
} from '@openrouter/sdk/models';
import type { Message } from '../types';


export function convertOutputItemToInput(
  item: OpenResponsesResult['output'][number],
): InputsUnion1 {
  if (isOutputMessageItem(item)) {
    const content = item.content.filter(isKnownMessageContent);
    if (content.length !== item.content.length) {
      throw new Error('Received an unsupported message content type');
    }
    return { ...item, content };
  }

  if (isFunctionCallOrReasoningItem(item)) {
    return item;
  }

  throw new Error(`Received an unexpected output item: ${item.type}`);
}

function isOutputMessageItem(
  item: OpenResponsesResult['output'][number],
): item is OutputMessageItem {
  return item.type === 'message';
}

function isKnownMessageContent(
  content: OutputMessageItem['content'][number],
): content is OpenAIResponsesRefusalContent | ResponseOutputText {
  return content.type === 'output_text' || content.type === 'refusal';
}

function isFunctionCallOrReasoningItem(
  item: OpenResponsesResult['output'][number],
): item is OutputFunctionCallItem | OutputReasoningItem {
  return item.type === 'function_call' || item.type === 'reasoning';
}

// TODO: Take a Message[] array (from our JSON files) and return InputsUnion1[]
// (the format the OpenRouter Responses API expects).
//
// Loop through each message and push the right shape:
//   User message      → { role: "user", content: msg.content }
//   Assistant (no tools) → { role: "assistant", content: msg.content }
//   Assistant (with tools) → for each toolCall at index i, push BOTH:
//     { type: "function_call", callId: `call_${msg.id}_${i}`, name: tc.name, arguments: tc.arguments }
//     { type: "function_call_output", callId: (same callId), output: tc.output }
//     ...then if msg.content is non-empty, also push { role: "assistant", content: msg.content }
export function convertStoredMessagesToInputs(
  messages: Message[],
): InputsUnion1[] {
  
  const inputs: InputsUnion1[] = [];

  for (let msg of messages) {
    if (msg.role === 'user') {
      inputs.push({
        role: 'user',
        content: msg.content
      })
    } else {
      if (msg.toolCalls && msg.toolCalls.length > 0) {
        msg.toolCalls.forEach((tc, i) =>
          inputs.push(
            {
              type: "function_call",
              callId: `call_${msg.id}_${i}`,
              name: tc.name,
              arguments: tc.arguments,
            },
            {
              type: "function_call_output",
              callId: `call_${msg.id}_${i}`,
              output: tc.output,
            }
          ),
        );
        if(msg.content) {
          inputs.push({
            role: "assistant",
            content: msg.content,
          });
        }
        
      } else {
        if (msg.content) {
          inputs.push({
            role: "assistant",
            content: msg.content,
          });
        }
      }
    }
  }
  return inputs;
}
