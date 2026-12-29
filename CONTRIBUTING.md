# Contributing

The most useful help is a **correction from someone who knows the language or the tradition**.

## Correct a text

1. Find the entry in the [catalogue](docs/catalogue/README.md).
2. Open an issue with the form "Correct a name, mantra or custom". Give the entry's id, the right text, and a book or page that shows it.

Texts marked "none found" in the catalogue need a source most of all.

## Report a phone that does not count while locked

Run the locked test in the app's settings and send its screen with the form "Locked phone". The test shows the maker, model and Android version; it shows nothing about you.

## Change the code

1. Read the rules and traps in [CLAUDE.md](CLAUDE.md), and [architecture](docs/architecture.md).
2. Check before you push:

   ```bash
   npm ci && npm run check && npm test && npm run build
   ```

3. After a change in `data/` or in the picture records, renew the catalogue:

   ```bash
   npm run catalogue
   ```

4. Open a pull request into the default branch. CI must be green.

What will not be merged: runtime libraries, ads, tracking, a network permission, a picture without a licence record, any picture for an Islamic entry, promises of luck or cures.

There is no licence yet (see [Rights](README.md#rights)), so talk to the owner in an issue before a larger contribution.

This repository is public. Leave out names, e-mail addresses and keys.
