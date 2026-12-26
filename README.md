# Go Shopping

A research tool for AI agents. Before building a tool yourself, **go shopping**: let an agent research GitHub for the best open-source tool that already solves the problem, compare candidates, and pick the best one.

## What it does

Given a task description like `"raycasting engine for a game"`, Go Shopping:

1. **Searches** GitHub for relevant open-source repositories
2. **Scores** each candidate (stars, recency, activity, license, fit)
3. **Compares** the top results side by side
4. **Recommends** the best tool for the job

## Why

AI agents default to building from scratch. That's slow and usually reinvents the wheel. Go Shopping makes the agent check the existing ecosystem first — the same way a human developer would.

## Status

Early prototype. The CLI lives in `src/`.

## Usage

```bash
node src/cli.js "raycasting engine for a game"
```

Returns ranked JSON: repo name, stars, license, last push, and a fit score.

## License

MIT