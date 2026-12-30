# Contributing to UI SDK Admin

Setup instructions, architecture invariants, and visual design rules are maintained as a single source of truth in:

- Quick start & commands: [README.md](../README.md)
- Engineering invariants & verification: [AGENTS.md](../AGENTS.md)
- Theme SSOT & UI customization boundaries: [DESIGN.md](../DESIGN.md)

Before opening a Pull Request, ensure both unified checks exit with code `0`:

```bash
pnpm check && pnpm format:check
```
