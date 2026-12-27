# Not Yet News: fingerprints

Not Yet News writes its forecasts in a log where each entry holds the hash of the one before. Once a day it records the log's last entry number and hash. This repository keeps copies, so that a later change to old entries can be noticed.

- `fingerprints.txt`: one line per day, as `date entry-number hash`. Days are UTC.
- `days/`: the same lines, one file per day, each with an [OpenTimestamps](https://opentimestamps.org/) proof (`.ots`).

An hourly job copies new days here. If a day copied earlier no longer matches what the service says, it changes nothing and fails.

## What this shows

- **A changed past:** any later edit to an entry covered by a copied fingerprint gives a different hash.
- **A date we do not control:** we own this repository and could rewrite it, so its dates alone prove little. A completed timestamp shows that a day's file existed by the time of a Bitcoin block. New ones are pending for some hours.

It does not show that an entry was true or complete when written, and it says nothing about entries newer than the last fingerprint.

## Check a timestamp

With Python 3.11 or later, run `pip install opentimestamps-client`, then `ots verify days/2026-12-27.txt.ots`. A full check needs a Bitcoin node. Without one, `ots --no-bitcoin verify` prints the block to look up yourself.
