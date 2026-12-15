import { selectKittyTools } from '../src/lib/chatTools';
import { getSystemPrompt } from '../src/lib/kittyPrompt';

const cases = [
    { id: 'greeting', input: 'Hi there!', expected: 'text' },
    { id: 'service_price', input: 'How much is a gel manicure?', expected: 'get_services' },
    { id: 'event_price', input: 'How much is prom hair and makeup?', expected: 'get_special_events' },
    { id: 'human_handoff', input: 'Can I speak with a real person?', expected: 'transfer_to_human' },
    { id: 'missing_service', input: 'Can I come in tomorrow afternoon?', expected: 'clarify' },
];
console.log(JSON.stringify(cases.map(item => ({ ...item, request: { max_tokens: 512, output_config: { effort: 'low' }, system: getSystemPrompt(), messages: [{ role: 'user', content: item.input }], tools: selectKittyTools(item.input, false).map(tool => ({ name: tool.function.name, description: tool.function.description, input_schema: tool.function.parameters })) } }))));
