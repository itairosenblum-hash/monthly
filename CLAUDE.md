# Monthly report editor (מחלקת תאו"ל)

- After every change in this folder: commit and push to `origin main` (https://github.com/itairosenblum-hash/monthly). The owner asked for updates to be pushed automatically.
- After changing anything in `template/` or `app/standalone-src.html`, run `node app/build-standalone.js` so `עורך דוח חודשי.html` stays in sync, and commit it too.
- Never commit `data/`, `archive/` or `PDF/` (monthly content and outputs stay local).
- Report rules: no percentages, no issue number, no branch-head names.
