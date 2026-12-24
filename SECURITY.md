# Security policy

## Scope and status

This is open-source research/developer software, distributed under the MIT license, with no claim of independent security certification. Review the source and test it in an appropriate environment before use.

Reads the selected JSON schema, optional dotenv file and inherited process environment. Output contains variable names and validation error codes, not their values. Variable names and schema rules can still be sensitive. No network calls are made by the CLI.

## Report a vulnerability

Use the repository's Security tab / Report a vulnerability if private reporting is available. Do not post secrets, exploit details, or personal data publicly. If private reporting is unavailable, open an issue requesting a confidential reporting channel without disclosing the vulnerability.

Include the affected version or commit, a minimal reproduction, impact, and suggested mitigation if known. Do not test against systems without permission.

## Verification

Review the commit history and source before execution. Run the documented test suite from a clean checkout:

```sh
npm test
```

Passing tests and public source code are not guarantees that software is vulnerability-free.
