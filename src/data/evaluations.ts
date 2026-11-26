/**
 * Sample tasks for the Evaluation Lab. This is simulated demo data written for
 * the portfolio: no live model produced these responses and no API is called.
 * Response text supports a small markdown subset: paragraphs, "- " bullets,
 * `inline code` and ``` fenced code blocks.
 */

export type CriterionId = 'accuracy' | 'relevance' | 'instruction' | 'clarity' | 'overall';

export const criteria: { id: CriterionId; name: string; question: string }[] = [
  { id: 'accuracy', name: 'Accuracy', question: 'Are the facts, code and numbers correct?' },
  { id: 'relevance', name: 'Relevance', question: 'Does it answer what was asked, without padding or off-topic material?' },
  { id: 'instruction', name: 'Instruction Following', question: 'Does it respect every explicit constraint: format, length and scope?' },
  { id: 'clarity', name: 'Clarity', question: 'Is it easy for the intended reader to understand and act on?' },
  { id: 'overall', name: 'Overall Quality', question: 'Taking everything into account, how useful is this response?' },
];

export const scale: { value: number; label: string }[] = [
  { value: 1, label: 'Poor' },
  { value: 2, label: 'Weak' },
  { value: 3, label: 'Acceptable' },
  { value: 4, label: 'Good' },
  { value: 5, label: 'Excellent' },
];

export interface ChartContext {
  kind: 'chart';
  title: string;
  unit: string;
  bars: { label: string; value: number }[];
}
export interface MessageContext {
  kind: 'message';
  from: string;
  text: string;
}

export interface EvalTask {
  id: string;
  tab: string;
  category: string;
  prompt: string;
  context?: ChartContext | MessageContext;
  responses: { a: string; b: string };
  reference: Record<CriterionId, { a: number; b: number; note: string }>;
  verdict: { preferred: 'a' | 'b' | 'tie'; strength: 'slightly' | 'clearly' | 'strongly'; rationale: string };
}

export const evalTasks: EvalTask[] = [
  {
    id: 'code',
    tab: 'Code generation',
    category: 'Code generation',
    prompt:
      'Write a Python function `second_largest(nums)` that returns the second-largest distinct value in a list of integers. Return `None` if there isn\'t one. Explain your approach in no more than two sentences.',
    responses: {
      a: [
        '```',
        'def second_largest(nums):',
        '    distinct = set(nums)',
        '    if len(distinct) < 2:',
        '        return None',
        '    distinct.remove(max(distinct))',
        '    return max(distinct)',
        '```',
        'Converting the list to a set removes duplicates, so a repeated maximum is not counted twice. After removing the largest value, the maximum of what remains is the second-largest distinct number.',
      ].join('\n'),
      b: [
        "Sure! Here's a simple and efficient solution:",
        '```',
        'def second_largest(nums):',
        '    nums.sort()',
        '    return nums[-2]',
        '```',
        'This sorts the list in ascending order and returns the second-to-last element, which is always the second-largest value. Sorting is fast in Python because it uses Timsort. This approach works for any list of integers. It is also very readable.',
      ].join('\n'),
    },
    reference: {
      accuracy: {
        a: 5,
        b: 2,
        note: 'A handles duplicates, empty lists and single-item lists correctly. B returns 5 for [5, 5, 3] instead of 3, raises IndexError on lists with fewer than two items, and sorts the caller\'s list in place.',
      },
      relevance: {
        a: 5,
        b: 4,
        note: 'Both stay on the task. B adds a remark about Timsort that does not help the user solve the problem.',
      },
      instruction: {
        a: 5,
        b: 2,
        note: 'A returns None when required and keeps the explanation to two sentences. B never returns None and uses four sentences of explanation.',
      },
      clarity: {
        a: 5,
        b: 3,
        note: 'Both are easy to read, but B\'s confident claim that it "works for any list" would mislead a reader who trusts it.',
      },
      overall: {
        a: 5,
        b: 2,
        note: 'A is correct and meets every constraint. B looks tidy but fails the core requirement.',
      },
    },
    verdict: {
      preferred: 'a',
      strength: 'strongly',
      rationale:
        'Response A is correct on the edge cases the prompt implies (duplicates, empty lists and single-item lists) and meets both explicit constraints. Response B looks clean but returns the wrong value whenever the maximum repeats, crashes instead of returning None, mutates its input and exceeds the two-sentence limit. Because correctness is the core requirement of a coding task, B\'s errors outweigh its readability.',
    },
  },
  {
    id: 'support',
    tab: 'Support summary',
    category: 'Summarization',
    prompt:
      'Summarize the customer message below in one sentence for a support agent, then suggest the next action.',
    context: {
      kind: 'message',
      from: 'Customer message',
      text: "Hi, I ordered the blue backpack (order #48213) on Monday and paid for express delivery, but tracking still says 'label created'. I need it by Friday for a trip. Can you check what's happening, or refund the express fee?",
    },
    responses: {
      a: [
        'Summary: The customer is upset that their order has not arrived and wants a refund.',
        '',
        'Next action: Process a full refund for order #48213.',
      ].join('\n'),
      b: [
        "Summary: Order #48213 (blue backpack, express delivery, placed Monday) still shows 'label created', and the customer needs it by Friday.",
        '',
        'Next action: Ask the courier whether the parcel has been collected. If it cannot arrive by Friday, offer to refund the express fee, as the customer requested.',
      ].join('\n'),
    },
    reference: {
      accuracy: {
        a: 2,
        b: 5,
        note: 'A says the customer wants a refund for the order. They asked for the delivery to be checked or the express fee refunded. B states every detail correctly.',
      },
      relevance: {
        a: 3,
        b: 5,
        note: 'A leaves out the Friday deadline, the detail that most affects what the agent should do. B keeps it.',
      },
      instruction: {
        a: 4,
        b: 5,
        note: 'Both give a one-sentence summary and a next action. A\'s action does not follow from the message, so it only partly meets the request.',
      },
      clarity: {
        a: 4,
        b: 4,
        note: 'A is short and easy to scan. B is denser but still readable in one pass.',
      },
      overall: {
        a: 2,
        b: 5,
        note: 'An agent following A would issue the wrong refund. B gives the agent a correct, actionable next step.',
      },
    },
    verdict: {
      preferred: 'b',
      strength: 'clearly',
      rationale:
        'Response B captures the order number, the delivery status and the Friday deadline, and proposes a next step that matches what the customer asked for. Response A is shorter but misstates the request: it turns "check the delivery or refund the express fee" into a full refund, which would cost the business money and still not solve the customer\'s problem.',
    },
  },
  {
    id: 'chart',
    tab: 'Chart reading',
    category: 'Visual question answering',
    prompt:
      'Look at the chart. Which month had the most orders, and how many more orders did it have than February?',
    context: {
      kind: 'chart',
      title: 'Monthly orders, January to June',
      unit: 'orders',
      bars: [
        { label: 'Jan', value: 24 },
        { label: 'Feb', value: 31 },
        { label: 'Mar', value: 46 },
        { label: 'Apr', value: 38 },
        { label: 'May', value: 41 },
        { label: 'Jun', value: 29 },
      ],
    },
    responses: {
      a: 'May had the most orders, with 41. That is 10 more than February, which had 31. The chart shows steady growth across the first half of the year, which suggests strong seasonal demand.',
      b: 'March had the most orders, with 46. February had 31, so March had 15 more orders than February.',
    },
    reference: {
      accuracy: {
        a: 1,
        b: 5,
        note: 'March (46) is the highest bar, not May (41), so A\'s answer and difference are both wrong. A also claims steady growth, but orders fall in April and June.',
      },
      relevance: {
        a: 3,
        b: 5,
        note: 'A adds a speculative claim about seasonal demand that the question did not ask for and the chart does not support.',
      },
      instruction: {
        a: 3,
        b: 5,
        note: 'Both answer the two parts of the question in form. A\'s answers are based on a misreading.',
      },
      clarity: {
        a: 4,
        b: 5,
        note: 'Both are clearly written. B shows the subtraction, so the answer is easy to verify.',
      },
      overall: {
        a: 1,
        b: 5,
        note: 'A confidently gives the wrong month. B is correct, complete and easy to check.',
      },
    },
    verdict: {
      preferred: 'b',
      strength: 'strongly',
      rationale:
        'This is a visual question answering task, so the decisive check is whether each response reads the chart correctly. Response B identifies March as the highest month and computes the difference from February correctly. Response A misreads the chart, so both of its answers are wrong, and it adds an unsupported trend claim. Fluent writing does not make up for a factual error here.',
    },
  },
];
