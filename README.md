# Project Nexus

A small n8n prototype for sorting customer inquiries before a person replies. The demo runs on synthetic messages in English and French. It needs no credentials and makes no network requests.

## Try it

1. Download [workflow.json](workflow.json) and import it into an empty n8n workflow.
2. Run the manual trigger. Inspect the output of **Prepare for review**.
3. Change the examples in **Sample inbox** and rerun. Each item accepts a unique string `id`, an optional `name` and a string `message` up to 2,000 characters.

| Example | Route | Result |
| --- | --- | --- |
| Quote for a new website | Sales | English draft |
| Account error | Support | French draft |
| Unclear request | General | Clarification draft |
| Repeated inquiry | Skipped | Duplicate |
| Blank message | Skipped | Invalid |

## Design decisions

- Normalize whitespace before matching. Repeated IDs with different content are flagged as conflicts for the reviewer.
- Use accent-insensitive keyword rules. Requests with both sales and support signals go to the general queue. French detection is heuristic and falls back to English.
- Stop at a review queue in the execution output. No messages are sent, no external database is connected, and deduplication lasts for one run.

## Tests

Run `node test.cjs` with Node.js 20+ from this directory. The test executes the included JavaScript with a mock n8n input object and checks ten examples plus the node connections. Review the workflow before running tests on any modified copy.

These tests cover the code nodes only. An n8n runtime import and execution still need verification.

## Next steps

Evaluate a model-based classifier against the rule baseline, add durable request tracking and implement an explicit approval step before connecting a delivery channel.
