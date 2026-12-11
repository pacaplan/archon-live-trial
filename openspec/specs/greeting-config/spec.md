# greeting-config Specification

## Purpose
TBD - created by archiving change add-greeting-config. Update Purpose after archive.

## Requirements

### Requirement: Greeting comes from greet.json

When `greet.json` exists in the current directory and has a string `greeting` field, the CLI SHALL print `<greeting>, <name>!`.

#### Scenario: Custom greeting

- **WHEN** `greet.json` contains `{"greeting": "Hi"}` and the user runs `greet Ada`
- **THEN** the CLI prints `Hi, Ada!` and exits 0

### Requirement: Default greeting without the file

When `greet.json` does not exist in the current directory, the CLI SHALL print `Hello, <name>!`.

#### Scenario: No config file

- **WHEN** there is no `greet.json` and the user runs `greet Ada`
- **THEN** the CLI prints `Hello, Ada!` and exits 0

### Requirement: Invalid greeting configuration fails

When `greet.json` contains malformed JSON or lacks a string `greeting` field, the CLI SHALL exit with a nonzero status, leave standard output empty, and report the error on standard error. For malformed JSON, the diagnostic SHALL identify the config file path.

#### Scenario: Malformed JSON

- **WHEN** `greet.json` contains malformed JSON and the user runs `greet Ada`
- **THEN** the CLI exits nonzero, leaves standard output empty, and reports a JSON parsing error that identifies the config file path on standard error

#### Scenario: Missing or non-string greeting

- **WHEN** `greet.json` contains valid JSON that lacks a string `greeting` field and the user runs `greet Ada`
- **THEN** the CLI exits nonzero, leaves standard output empty, and reports that the config requires a string greeting on standard error

### Requirement: Unreadable greeting configuration fails

When reading `greet.json` fails for a reason other than file absence, the CLI SHALL exit with a nonzero status, leave standard output empty, and report the read error on standard error.

#### Scenario: Config path is a directory

- **WHEN** a directory named `greet.json` prevents reading the config and the user runs `greet Ada`
- **THEN** the CLI exits nonzero, leaves standard output empty, and reports the directory read error on standard error
