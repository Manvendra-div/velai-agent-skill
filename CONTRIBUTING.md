# Contributing to Velai Agent Skill

Thank you for your interest in improving the Velai agent skill!

## Reporting Issues

If you find a bug or have a feature request:

1. Check [existing issues](https://github.com/Manvendra-div/velai/issues)
2. Open a new issue with:
   - Velai version (`Help` menu in app)
   - API endpoint that failed
   - Error response (redact sensitive data)
   - Steps to reproduce

## Running Tests Locally

```bash
# Verify Velai is running first
bash tests/validation.sh

# Run MCP server (requires Node 18+)
cd mcp-server
npm install
npm start
```

## Testing Examples

```bash
# Make example scripts executable
chmod +x examples/*.sh

# Run any example
bash examples/create-project-workflow.sh
bash examples/batch-operations.sh
```

## Code Style

- **Bash examples:** Follow `examples/*.sh` format (error handling, comments)
- **Python examples:** PEP 8, type hints where helpful
- **JavaScript/MCP:** Use async/await, proper error handling
- **Documentation:** Markdown with code blocks and examples

## Updating Documentation

If you find an error in SKILL.md or README.md:

1. Note the section and error
2. Check against the actual Velai API behavior
3. Submit a PR with the correction and rationale

## Adding New Examples

New workflows are welcome! Submit:

1. A new file in `examples/` (bash, Python, or JavaScript)
2. Description of what it demonstrates
3. Clear setup/usage instructions
4. Error handling and validation

Example template:
```bash
#!/bin/bash
# Example: [What this does]

API_BASE="http://127.0.0.1:4137"
SESSION="your-session-id"

echo "=== Velai: [Example name] ==="
# ... implementation
```

## Submitting Changes

1. Fork the repository
2. Create a branch: `git checkout -b feature/your-feature`
3. Make changes and test locally
4. Commit with clear messages: `docs: add new example workflow`
5. Push and open a PR

## License

This skill is proprietary (same license as Velai).
By contributing, you agree to license your work under the same terms.

---

Questions? Open an issue or check [SKILL.md](./SKILL.md) for more context.
