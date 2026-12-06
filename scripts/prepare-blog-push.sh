#!/usr/bin/env bash
set -euo pipefail

base=$(git rev-parse HEAD)
if [[ "$(git rev-parse --verify "refs/remotes/origin/$SOURCE_BRANCH" 2>/dev/null || true)" != "$SOURCE_SHA" ]] ||
   git merge-base --is-ancestor "$SOURCE_SHA" "$base"; then
  echo "This submission has already landed or has been superseded."
  exit 0
fi

articles=0
submitted_covers=()
diff=$(mktemp)
trap 'rm -f "$diff"' EXIT
git diff --raw --no-renames -z "$base...$SOURCE_SHA" > "$diff"
while IFS= read -r -d '' header && IFS= read -r -d '' file; do
  read -r oldmode newmode oldblob newblob status <<< "$header"
  if [[ "$newmode" != 100644 || ( "$status" != A && "$status" != M ) ]]; then
    echo "Automatic publication supports additions and edits to regular files only." >&2
    exit 1
  fi
  case "$file" in
    content/blog/*.md)
      [[ "$file" =~ ^content/blog/[0-9]{4}-[0-9]{2}-[0-9]{2}-[a-z0-9-]+\.md$ ]] || exit 1
      articles=$((articles + 1)) ;;
    content/blog/images/*)
      [[ "$file" =~ ^content/blog/images/[a-zA-Z0-9_.-]+\.(jpe?g|png|webp)$ ]] || exit 1 ;;
    public/images/blog/*)
      [[ "$file" =~ ^public/images/blog/[a-z0-9-]+\.webp$ ]] || exit 1
      submitted_covers+=("$file") ;;
    src/data/blog-content.json|src/data/public-route-paths.json) ;;
    *) echo "Changes outside blog sources require ordinary review." >&2; exit 1 ;;
  esac
done < "$diff"
[[ "$articles" -gt 0 ]] || { echo "No article changes in this submission."; exit 0; }

git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
if ! git merge --no-ff --no-commit "$SOURCE_SHA"; then
  git rev-parse --verify MERGE_HEAD >/dev/null
fi
# Regenerate both indexes from the current production data, including concurrent posts.
git restore --source="$base" --staged --worktree -- src/data/blog-content.json src/data/public-route-paths.json public/images/blog
if [[ -n "$(git ls-files -u)" ]]; then
  echo "A blog source conflicts with main. Merge main into the editorial branch and push again." >&2
  exit 1
fi
npm ci --ignore-scripts --no-audit
node scripts/publish-blog-posts.mjs --editorial
git add -- src/data/blog-content.json src/data/public-route-paths.json public/images/blog
for cover in "${submitted_covers[@]}"; do
  git diff --cached --quiet "$SOURCE_SHA" -- "$cover" || {
    echo "Commit the original image in content/blog/images/ so the publisher can reproduce $cover." >&2
    exit 1
  }
done
git commit -m "Publish blog articles from $SOURCE_BRANCH"
echo "ready=true" >> "$GITHUB_OUTPUT"
