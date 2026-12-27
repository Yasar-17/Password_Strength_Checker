# Password Strength Checker

A small, private password checker that runs entirely in your browser. Enter a password to see its strength, practical suggestions, and rough entropy and offline-guessing estimates.

The optional name field checks whether a name part of at least three characters appears in the password. A match removes the clean-score bonus, subtracts 15 points, and adds a suggestion to remove the name. The name and password are checked locally and are not saved.

The checker also flags common passwords, repeated characters, keyboard patterns, and ascending or descending letter and number sequences.

## Run locally

1. Use Python 3.10 or later.
2. Run `python prepare_list.py` to generate the local common-password list.
3. Run `python -m http.server 8000`.
4. Open <http://localhost:8000>.

## Privacy and limitations

The name and password are checked in your browser and are not sent to a server or saved by the app. The score and attack-time estimate are simplified guides, not a guarantee of safety. The app does not store accounts, check breach databases, or manage passwords.
