# greeting Specification

## Purpose

The greet CLI prints a greeting for a name.

## Requirements

### Requirement: Greet by name

When the current directory has no `greet.json`, or the file contains valid JSON without a string `greeting` field, the CLI SHALL print `Hello, <name>!` for the name given as its first argument.

#### Scenario: Name given

- **WHEN** the user runs `greet Ada` in a directory with no `greet.json` or with valid JSON in `greet.json` that supplies no string `greeting`
- **THEN** the CLI prints `Hello, Ada!` and exits 0

### Requirement: Name is required

The CLI SHALL print a usage line to standard error and exit 1 when no name is given.

#### Scenario: No name

- **WHEN** the user runs `greet` with no arguments
- **THEN** the CLI prints `usage: greet <name>` to standard error and exits 1
