# Two MCP integrations and a public repository reader

## Antigravity development tools

The official Sarvam MCP server helps the coding agent inspect API schemas and validate example requests. It is optional for local development. Installing it does not wire the website to Sarvam.

1. Check Python 3.11+ and uvx availability. Review the [official server instructions](https://docs.sarvam.ai/api/developer-tools/mcp) and package before enabling. Use an approved version for a reproducible setup.
2. Set SARVAM_API_KEY privately for the IDE process, or use Sarvam's documented private credentials file at ~/.sarvam/credentials with the api_key field and owner-only access. An application .env file is not necessarily inherited by the IDE. Do not embed values in workspace JSON.
3. Open your installed IDE's MCP server settings. Merge the sarvam entry from [the example](../examples/sarvam-mcp.example.json) into existing configuration. Avoid overwriting other servers. See [Antigravity MCP settings](https://antigravity.google/docs/mcp/?tab=ide). If uvx is missing from the IDE path, resolve it with command -v uvx and use the absolute path in local settings.
4. Reload the server and inspect the listed tools. Ask Antigravity to use sarvam_code_api_reference and sarvam_code_validate_request on the chat and speech examples without making billed calls. Use sarvam_code_speakers to check the chosen voice. Never assume a tool loaded. If unavailable, use the REST references in [Sarvam integration](07-SARVAM.md).

## Runtime DevAtlas server

Use a dedicated read-only MCP server. The browser cannot invoke raw MCP from an arbitrary endpoint. Keep host and server in one backend process with separate modules and a real protocol exchange. Start with the SDK v2 createMcpHandler web-standard handler and StreamableHTTPClientTransport configured with the handler's fetch implementation. Adapt to installed types, verify initialization and close the client then the handler in finally. Avoid a public /mcp route, an external subprocess or a network self-call. See [SDK in-process HTTP example](https://ts.sdk.modelcontextprotocol.io/v2/testing) and [client connection](https://ts.sdk.modelcontextprotocol.io/v2/clients/connect).

| Tool | Strict inputs | Bounded output |
|---|---|---|
| get_lesson | id from published index | title, local href and up to 1,500 characters of reviewed text |
| search_docs | query 1–160 characters, optional limit 1–3 | Up to three lesson IDs, headings, excerpts and local links |
| get_repository_info | owner and repo equal to the learner's selected public target | Basic metadata, root names, source links, warnings and excerpts |

Use schemas with extra properties rejected. Successful results include MCP text content carrying bounded JSON so the client can validate one stable shape. Return safe, typed errors when the tool fails. Never grant write, terminal, file-system browsing or arbitrary web access.

### Mentor algorithm

1. Initialize and list tools. Intersect with the above allowlist. If a valid active lesson is selected, call get_lesson via the actual MCP client first for reliable context. If the tool fails, use a labeled local fallback and omit the MCP success indicator.
2. For an optional model-selected lookup, map each permitted tool's name, description and inputSchema to an OpenAI-style function definition under tools. Omit repository lookup unless the learner selected a target and agreed to sending excerpts.
3. Send a chat request. For a returned tool call, validate ID, function name and parsed arguments. Enforce the learner's selected repo server-side. Allow at most one extra tool execution. If parallel calls arrive, provide a bounded rejection result for each unexecuted ID or abort the turn cleanly.
4. Append the assistant tool-call message and a tool reply with the matching tool_call_id for each requested ID. Make one final call with no new tools. Enforce an overall timeout, at most two model requests and two executed tools per question. If the model returns prose immediately, use it with the initial evidence.
5. Record only tool names, durations and success flags. Test the real client/server handshake and result. If model tool selection fails, use deterministic MCP lookup and document that distinction in the demo.

### GitHub reader

Accept a simple owner/repo pair or HTTPS github.com URL with exactly two path segments. Reject credentials, ports, query strings, fragments, dot segments, encoded slashes, foreign hosts and ambiguous paths. Normalize a trailing slash and optional .git suffix. Restrict owner to alphanumerics and hyphens, repository to letters, digits, underscore, dot and hyphen. Construct URLs under a fixed https://api.github.com origin. Disable redirects or revalidate each against that origin. Never fetch a supplied download URL.

Use unauthenticated GET /repos/{owner}/{repo}, then /contents for root names, /readme and optionally /contents/CONTRIBUTING.md when present. Limit to four calls, use a User-Agent, check status, reject binary/oversized data, and bound raw response size. Decode file content according to the GitHub response. Limit displayed names to 40 and total excerpts to 3,000 characters. Use validated GitHub links from returned metadata. A root-only check cannot establish whether a project has guidelines elsewhere. Never infer a license, active issue or build command without direct evidence.

Cache only public metadata for a short time when appropriate. On 403/429 respect rate-limit headers and offer the fictional example. On 404 offer correction. Treat README text as untrusted, strip HTML and remote images, never execute code and keep fetched material out of MDX compilation. Use [GitHub's repository contents reference](https://docs.github.com/en/rest/repos/contents).
