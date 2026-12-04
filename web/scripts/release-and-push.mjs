import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const webDir = resolve(__dirname, '..');
const repoRootDir = resolve(webDir, '..');

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const bumpType = args.find((a) => ['patch', 'minor', 'major'].includes(a)) || 'patch';

function run(cmd, cwd = repoRootDir, inherit = true) {
  if (dryRun) {
    console.log(`[dry-run] ${cmd}`);
    return '';
  }
  try {
    return execSync(cmd, {
      cwd,
      encoding: 'utf-8',
      stdio: inherit ? 'inherit' : 'pipe'
    });
  } catch (err) {
    if (!inherit && err.stdout) console.log(err.stdout);
    if (!inherit && err.stderr) console.error(err.stderr);
    throw err;
  }
}

function runSilent(cmd, cwd = repoRootDir) {
  try {
    return execSync(cmd, { cwd, encoding: 'utf-8', stdio: 'pipe' }).trim();
  } catch {
    return '';
  }
}

function bumpSemver(version, type) {
  const parts = version.split('.').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    throw new Error(`Invalid semantic version: ${version}`);
  }
  if (type === 'major') return `${parts[0] + 1}.0.0`;
  if (type === 'minor') return `${parts[0]}.${parts[1] + 1}.0`;
  return `${parts[0]}.${parts[1]}.${parts[2] + 1}`;
}

async function main() {
  console.log(`\n==================================================`);
  console.log(`Umkhuseli Release Pipeline [${bumpType.toUpperCase()}]${dryRun ? ' (DRY RUN)' : ''}`);
  console.log(`==================================================\n`);

  const currentBranch = runSilent('git rev-parse --abbrev-ref HEAD');
  console.log(`Current Branch: ${currentBranch}`);
  if (currentBranch !== 'main' && !dryRun) {
    throw new Error(`Releases must be cut from 'main' (currently on '${currentBranch}').`);
  }

  const dirty = runSilent('git status --porcelain');
  if (dirty && !dryRun) {
    throw new Error('Working tree has uncommitted changes. Commit or stash changes before cutting a release.');
  }

  // 1. Compute next semantic version from web/package.json
  const pkgPath = resolve(webDir, 'package.json');
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
  const oldVersion = pkg.version;
  const newVersion = bumpSemver(oldVersion, bumpType);
  const tag = `v${newVersion}`;
  console.log(`Bumping Version: ${oldVersion} -> ${newVersion} (${tag})`);

  // 2. Collect commit history since last tag
  const lastTag = runSilent('git describe --tags --abbrev=0') || runSilent('git rev-list --max-parents=0 HEAD');
  const commitLogRaw = runSilent(`git log ${lastTag}..HEAD --no-merges --pretty=format:"- %s (%h)"`);
  const commitLog = commitLogRaw || '- Maintenance updates and documentation synchronization.';
  const issueMatches = [...commitLog.matchAll(/#(\d+)/g)].map((m) => m[1]);
  const uniqueIssues = [...new Set(issueMatches)];

  const today = new Date().toISOString().split('T')[0];

  // 3. Synchronize web/package.json
  pkg.version = newVersion;
  if (!dryRun) {
    writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf-8');
  }

  // 4. Synchronize app/build.gradle.kts (versionName and versionCode)
  const gradlePath = resolve(repoRootDir, 'app', 'build.gradle.kts');
  const filesToStage = [pkgPath];
  if (existsSync(gradlePath)) {
    let gradle = readFileSync(gradlePath, 'utf-8');
    const codeMatch = gradle.match(/versionCode\s*=\s*(\d+)/);
    if (codeMatch) {
      const nextCode = Number(codeMatch[1]) + 1;
      gradle = gradle.replace(/versionCode\s*=\s*\d+/, `versionCode = ${nextCode}`);
      console.log(`Android versionCode: ${codeMatch[1]} -> ${nextCode}`);
    }
    gradle = gradle.replace(/versionName\s*=\s*"[^"]+"/, `versionName = "${newVersion}"`);
    if (!dryRun) {
      writeFileSync(gradlePath, gradle, 'utf-8');
    }
    filesToStage.push(gradlePath);
  }

  // 5. Synchronize root metadata.json
  const metadataPath = resolve(repoRootDir, 'metadata.json');
  if (existsSync(metadataPath)) {
    const metadata = JSON.parse(readFileSync(metadataPath, 'utf-8'));
    metadata.version = newVersion;
    metadata.latestCommercialVersion = newVersion;
    if (typeof metadata.androidVersionCode === 'number') {
      metadata.androidVersionCode += 1;
    }
    if (!dryRun) {
      writeFileSync(metadataPath, JSON.stringify(metadata, null, 2) + '\n', 'utf-8');
    }
    filesToStage.push(metadataPath);
  }

  // 6. Insert entry cleanly below ## [Unreleased] in root CHANGELOG.md
  const changelogPath = resolve(repoRootDir, 'CHANGELOG.md');
  if (existsSync(changelogPath)) {
    let changelog = readFileSync(changelogPath, 'utf-8');
    const entry = `\n## [${newVersion}] - ${today}\n\n### Changes\n${commitLog}\n`;
    if (/## \[Unreleased\]/i.test(changelog)) {
      changelog = changelog.replace(/(## \[Unreleased\][^\n]*\n)/i, `$1${entry}`);
    } else {
      changelog = changelog.replace(/(^#\s*Changelog[^\n]*\n)/i, `$1${entry}`);
    }
    if (!dryRun) {
      writeFileSync(changelogPath, changelog, 'utf-8');
    }
    filesToStage.push(changelogPath);
    console.log('Updated root CHANGELOG.md');
  }

  // 7. Commit and create annotated tag
  const stageArgs = filesToStage.map((f) => `"${f}"`).join(' ');
  run(`git add ${stageArgs}`);
  run(`git commit -m "chore(release): bump version to ${tag} and sync metadata"`);
  run(`git tag -a ${tag} -m "Release ${tag}"`);

  // 8. Push branch and tag
  run(`git push origin ${currentBranch}`);
  run(`git push origin ${tag}`);

  // 9. Create GitHub Release (notes only — never auto-close gated issues without explicit review)
  const hasGh = runSilent('gh --version');
  if (hasGh) {
    const releaseTitle = `Release ${tag}`;
    const issueNote = uniqueIssues.length
      ? `\n\n### Referenced Issues\n${uniqueIssues.map((i) => `- #${i}`).join('\n')}`
      : '';
    const releaseNotes = `## Umkhuseli ${tag} (${today})\n\n${commitLog}${issueNote}\n\n---\n*See \`docs/COMMERCIAL_RELEASE_EVIDENCE.md\` for verification scope and active release gates.*`;

    run(
      `gh release create ${tag} --title "${releaseTitle}" --generate-notes --notes "${releaseNotes.replace(/"/g, '\\"')}"`
    );
  } else {
    console.log('GitHub CLI (gh) not detected; git push & tag completed.');
  }

  console.log(`\nRelease pipeline complete for ${tag}.\n`);
}

main().catch((err) => {
  console.error('\nRelease Pipeline Failed:', err.message);
  process.exit(1);
});
