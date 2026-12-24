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

Rules: `type` (string, integer, boolean, HTTP(S) URL), `required` (default true), `minLength`, and `enum` (array of strings). Empty values count as missing. An optional dotenv file overrides the inherited environment. Node.js 20.12+ required.

Exit codes: 0 valid; 1 validation failed; 2 malformed input. The JSON output is stable and contains no input values. Environment variable names may still be sensitive: review logs before sharing.

## Development

```sh
npm test
```

MIT licensed. Issues and pull requests welcome.

CI template: copy `ci/github-actions.yml` to `.github/workflows/ci.yml` to enable GitHub Actions.

## Source and security

The source code, tests and MIT license are publicly available in this repository. No separate executable installer is required for the documented source-based workflow. Review [SECURITY.md](SECURITY.md) for the program's access and security limitations. Run the test suite locally before use; independent security review has not been established.

## Example output

[Captured CLI output](assets/cli-output.txt) from the documented example. [Reproduction script](https://github.com/begovicy/begovicy/blob/main/tools/capture_cli.py).
