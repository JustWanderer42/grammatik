# Grammatik

A German grammar trainer web app (installable on iPhone and Android) for memorising conjugations, cases and the most common words with spaced repetition. The interface is in English.

## Features

- Conjugation engine covering 123 common verbs in 11 tenses, including Konjunktiv I/II, separable and reflexive verbs
- 36 grammar topics with drills and explanations
- Declension trainer: article + adjective + noun in all four cases
- Words test with the 500 most common German words, in both directions, plus a level check
- Sentences test: 240 everyday sentences in 6 levels to translate German ⇄ English, with near-misses marked and self-grading
- Practice modes: typing, multiple choice, flip cards and fill-in sentences
- Spaced repetition; progress synced across devices with Google sign-in

Plain JavaScript and Firebase (Hosting, Firestore, Auth). No build step.

## Setup

1. Create a Firebase project with Firestore and Google sign-in enabled (this app shares one with [Grammatica](https://github.com/JustWanderer42/grammatica) as a second hosting site; progress is stored under `users/{uid}/deChunks`).
2. Put your web config in `public/firebase-config.js`, the project id in `.firebaserc` and your hosting site in `firebase.json`.
3. Deploy:

```bash
firebase deploy --only hosting
```

## Credits

Created by [JustWanderer42](https://github.com/JustWanderer42), built with [Claude](https://claude.com/claude-code).
