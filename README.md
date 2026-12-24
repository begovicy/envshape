# envshape

**Catch configuration mistakes before your application starts.**

![Node](https://img.shields.io/badge/node-%3E%3D20.12-141820) ![License](https://img.shields.io/badge/license-MIT-141820)

A small, zero-dependency environment contract checker for Node.js services and CI. Reports keys and error codes, never the values.

## Quick start

```sh
git clone https://github.com/begovicy/envshape.git
cd envshape
node bin/envshape.mjs examples/schema.json --env .env --json
```

Create a schema as a JSON object mapping keys to rules:

```json
{"PORT":{"type":"integer"},"API_URL":{"type":"url"},"TOKEN":{"minLength":20}}
```

Rules: `type` (string, integer, boolean, HTTP(S) URL), `required` (default true unless `requiredWhen` is defined), `minLength`, `maxLength`, `enum`, inclusive integer `min` and `max`, `requires` (presence dependencies), and `requiredWhen` (exact string equality). Unknown or inconsistent rules are rejected before values are checked. Empty values count as missing. An optional dotenv file overrides the inherited environment. Node.js 20.12+ required.

Exit codes: 0 valid; 1 validation failed; 2 malformed input. The JSON output is stable and contains no input values. Environment variable names may still be sensitive: review logs before sharing.

### Cross-variable contracts

[Example contract](examples/conditional.json) requires a valid port for both local and remote configurations. Remote mode additionally requires a URL and token. A supplied token requires a URL even in local mode.

`requiredWhen` compares the referenced raw string exactly, without case normalization. It adds to an explicitly true `required`; if `required` is omitted, a conditional field is optional outside the condition. `requires` checks presence, not validity; the referenced variable's own rules check validity. All references must be declared in the same schema.

Version 0.2 rejects unknown rule names and malformed bounds rather than silently ignoring them. This is intentionally stricter than 0.1.

## Development

```sh
npm test
```

MIT licensed. Issues and pull requests welcome.

[Cross-platform CI](https://github.com/begovicy/envshape/actions).

## Source and security

The source code, tests and MIT license are publicly available in this repository. No separate executable installer is required for the documented source-based workflow. Review [SECURITY.md](SECURITY.md) for the program's access and security limitations. Run the test suite locally before use; independent security review has not been established.

## Example output

[Captured CLI output](assets/cli-output.txt) from the documented example. [Reproduction script](https://github.com/begovicy/begovicy/blob/main/tools/capture_cli.py).

### Additional analysis

For HTTP(S) URL rules, set forbidCredentials: true to reject embedded username/password fields. The error code is url_credentials, without including the value. Default behavior is unchanged. This is not a URL allowlist or SSRF defense.
