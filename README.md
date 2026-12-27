# Password Strength Checker

## Project details

- **Subject:** Network Security (CCS354)
- **Programme:** B.Tech Artificial Intelligence and Data Science
- **College:** C Abdul Hakeem College of Engineering and Technology (Affiliated to Anna University)
- **Team:** Mohd. Zahangir Ali Molla, Mohammed Zaid I, Mithin Sriram V. M, Mohammed Yasar M

## Abstract

Password Strength Checker is a single-page educational tool that estimates how difficult a password may be to guess. It checks length, character variety, common-password matches, ascending sequences, repeated characters and keyboard-row patterns. All analysis runs locally in the browser; the password is not sent to a server or stored.

## Problem statement

People often reuse short or predictable passwords and may mistake a simple rule-based score for a security guarantee. This project gives immediate, understandable feedback and practical suggestions without transmitting a password or asking the user to create an account.

## Attacks and defences

| Attack | What it does | Useful defence |
|---|---|---|
| Brute force | Tries all possible character combinations. | Use a long, unpredictable password; use a unique password for every account. |
| Dictionary | Tries common words and known passwords. | Avoid common passwords, names and predictable word substitutions. |
| Rule-based guessing | Applies likely additions, substitutions and patterns to dictionary entries. | Avoid predictable suffixes, sequences, repeated characters and keyboard patterns. |
| Credential stuffing | Tries leaked username/password pairs on other services. | Never reuse passwords; use multifactor authentication where available. |

## Limits of basic password rules

Length and character variety can help, but rules cannot tell whether a password is unique, personally meaningful, exposed in a breach or reused elsewhere. A character pool and guesses-per-second estimate are simplified assumptions; real attack speeds depend on the hashing algorithm, hardware and attacker. This checker does not contact breach databases and its score is not a guarantee.

## Objectives

- Rate passwords as Weak, Medium or Strong while the user types.
- Explain failed checks using short, plain-language suggestions.
- Estimate entropy and offline time to try every combination.
- Perform all checking locally without storing or transmitting the password.
- Provide keyboard-accessible controls and responsive layouts.

## Scoring

| Check | Score change |
|---|---:|
| Length | +2.5 per character, up to +40 |
| Each character type present (lowercase, uppercase, digit, special) | +10, up to +40 |
| Clean bonus (not common and no sequence, repeat or keyboard row) | +20 |
| Ascending sequence | -15 once |
| Repeated character run | -10 once |
| Keyboard-row pattern | -15 once |
| Common password | Cap at 10 |
| Fewer than 8 characters | Cap at 30 |
| Fewer than 12 characters | Cap at 69 |

Scores are clamped to 0–100 and rounded to the nearest whole number. Weak is below 40, Medium is 40–69, and Strong is 70 or above.

## Acceptance test results

| Password | Expected score / rating | Actual score / rating | Status |
|---|---:|---:|---|
| `123456` | 10 / Weak | 10 / Weak | Pass |
| `qwerty123` | 10 / Weak | 10 / Weak | Pass |
| `Ravi@123` | 45 / Medium | 45 / Medium | Pass |
| `Password@1` | 10 / Weak | 10 / Weak | Pass |
| `Summer2024!` | 10 / Weak | 10 / Weak | Pass |
| `aaaa1111` | 30 / Weak | 30 / Weak | Pass |
| `Tr0ub4d&` | 69 / Medium | 69 / Medium | Pass |
| `mangotreewindow` | 68 / Medium | 68 / Medium | Pass |
| `blue-train-seven-lamp-42` | 90 / Strong | 90 / Strong | Pass |
| `K9#vLq2!xR7m` | 90 / Strong | 90 / Strong | Pass |

## Entropy and time test results

| Test input | Expected entropy / time | Actual entropy / time | Status |
|---|---|---|---|
| `123456` | 20 bits / less than 1 second | 20 bits / less than 1 second | Pass |
| `password` | 38 bits / about 21 seconds | 38 bits / about 21 seconds | Pass |
| 8 characters with all four types | 52 bits / about 7 days | 52 bits / about 7 days | Pass |
| 15 lowercase letters | 71 bits / about 5,320 years | 71 bits / about 5,320 years | Pass |
| 12 characters with all four types | 79 bits / about 1.5 million years | 79 bits / about 1.5 million years | Pass |

## Requirements

### Software

- Windows 10/11, Ubuntu 22.04 or later, or macOS 12 or later
- VS Code with Live Server (optional for live preview)
- Git and a GitHub account for version control and deployment
- Python 3.10 or later for generating the common-password list and running the local server
- A current Chrome, Edge, Firefox, or Safari browser

### Hardware

- Development: dual-core 1.8 GHz processor, 4 GB RAM, 1 GB free disk space and a 1366×768 display
- User: a display at least 320 CSS pixels wide

## Setup and run

1. Install Python 3.10 or later.
2. In this folder, run `python prepare_list.py`. This reads the public SecLists 10k common-password list and writes `common.js`.
3. Start the standard-library web server: `python -m http.server 8000`.
4. Open <http://localhost:8000> in a browser.

The generated `common.js` is included in the project; rerun the helper to refresh it from its source. The application itself makes no network requests while typing.

## GitHub Pages deployment

1. Create a GitHub repository and push this project's committed files to its default branch.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select the default branch and the `/ (root)` folder, then save.
4. Wait for the Pages deployment to finish and open the published URL. Keep `index.html`, `style.css`, `script.js` and the generated `common.js` at the published root.

## Scope

Included: client-side strength checks, suggestions, entropy/time estimates, responsive presentation and a local common-password set.

Out of scope: stored passwords or accounts, online breach lookups, and password management.
