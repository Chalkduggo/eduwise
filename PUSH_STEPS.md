# Push to GitHub

Unzip `eduwise.zip`, then from inside the unzipped `eduwise` folder:

```
git init
git add .
git commit -m "Initial import of eduwise Explorer courses"
git branch -M main
git remote add origin https://github.com/Chalkduggo/eduwise.git
git push -u origin main
```

If the repo is not empty (for example it has a README), use `git pull origin main --allow-unrelated-histories` before pushing, or `git push -u origin main --force` only if you are sure you want to overwrite it.

## Turn on GitHub Pages

1. Open the repo on GitHub, then Settings, then Pages.
2. Under "Build and deployment", Source: **Deploy from a branch**.
3. Branch: **main**, folder: **/ (root)**, then Save.
4. After a minute the site is at `https://chalkduggo.github.io/eduwise/` (Atlas), and each course at `https://chalkduggo.github.io/eduwise/courses/<name>/`.

## Updating later

1. Edit a course's source under `courses/<name>/src/`, then run `sh build.sh <name>` to rebuild `courses/<name>/index.html`.
2. For shared engine changes, edit `shared/` and run `shared/sync.sh` to copy it into the courses, then rebuild them.
3. Commit on a branch, open a pull request, merge it into `main`. GitHub Pages redeploys in about a minute.
