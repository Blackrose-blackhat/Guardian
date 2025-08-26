# Code Health Guardian

A developer tool that scans codebases for dependency risks and performance/memory leak issues. It helps you keep your project dependencies up-to-date and provides a health score for your codebase.

## Features
- Scans your project for outdated dependencies
- Prompts to upgrade all or selected dependencies interactively
- Calculates and displays a health score based on dependency status
- CLI-based, easy to use
- (Planned) Code risk analysis for performance and memory leaks

## Installation

Clone the repository and install dependencies:

```sh
git clone https://github.com/Blackrose-blackhat/Guardian
cd code-health-guardian
npm install
```

## Usage

You can run the scan using ts-node (for development):

```sh
npm run dev
```

Or build and run the CLI:

```sh
npm run build
node dist/index.js scan
```

Or use the CLI directly if you have it linked:

```sh
guardian scan
```

### Options
- `-p, --path <path>`: Path to scan (default: current directory)

## Example

```sh
guardian scan --path ./my-project
```

## Development

- Source code is in the `src/` directory
- CLI commands are in `src/cli/`
- Dependency analyzers in `src/analyzers/dependencies/`
- Utility functions in `src/utils/`

## Scripts
- `npm run dev` - Run the CLI in development mode
- `npm run build` - Build the project
- `npm test` - Run tests

## License

MIT
