#!/usr/bin/env node
/**
 * Branch naming policy (enforced by the pre-push hook and in CI).
 *
 *   main | develop                          long-lived branches
 *   <type>/<issue?>-<short-kebab-summary>   work branches
 *   release/v<semver>                       release branches
 *
 * <type> is one of: feature, fix, hotfix, chore, docs, refactor, test, ci, perf, build, security
 *
 * Examples:  feature/42-student-onboarding   fix/login-lockout   release/v1.0.0
 *
 * Usage: node scripts/validate-branch-name.mjs [branch-name]
 * When no argument is given the current git branch (or GITHUB_HEAD_REF / GITHUB_REF_NAME) is used.
 */
import { execSync } from 'node:child_process';

const TYPES = [
  'feature',
  'fix',
  'hotfix',
  'chore',
  'docs',
  'refactor',
  'test',
  'ci',
  'perf',
  'build',
  'security',
];

// Static patterns; input length is capped at 60 characters before matching.
/* eslint-disable security/detect-non-literal-regexp, security/detect-unsafe-regex */
const PATTERNS = [
  /^(main|develop)$/,
  new RegExp(`^(${TYPES.join('|')})/([0-9]+-)?[a-z0-9]+(?:-[a-z0-9]+)*$`),
  /^release\/v\d+\.\d+\.\d+(?:-[0-9a-z.]+)?$/,
  // automation branches
  /^dependabot\/.+$/,
  /^release-please--.+$/,
];
/* eslint-enable security/detect-non-literal-regexp, security/detect-unsafe-regex */

function currentBranch() {
  if (process.env.GITHUB_HEAD_REF) return process.env.GITHUB_HEAD_REF;
  if (process.env.GITHUB_REF_TYPE === 'tag') return null;
  if (process.env.GITHUB_REF_NAME) return process.env.GITHUB_REF_NAME;
  try {
    return execSync('git rev-parse --abbrev-ref HEAD', { encoding: 'utf8' }).trim();
  } catch {
    return null;
  }
}

const branch = process.argv[2] ?? currentBranch();

if (!branch || branch === 'HEAD') {
  console.log('validate-branch-name: detached HEAD or tag build, skipping.');
  process.exit(0);
}

if (branch.length > 60) {
  console.error(`✖ Branch name "${branch}" is longer than 60 characters.`);
  process.exit(1);
}

if (PATTERNS.some((pattern) => pattern.test(branch))) {
  console.log(`✔ Branch name "${branch}" follows the naming policy.`);
  process.exit(0);
}

console.error(`✖ Branch name "${branch}" does not follow the naming policy.

  Expected one of:
    main | develop
    <type>/<optional-issue-number>-<short-kebab-summary>
    release/v<major>.<minor>.<patch>

  <type>: ${TYPES.join(', ')}

  Examples:
    feature/42-student-onboarding
    fix/refresh-token-rotation
    release/v1.0.0

  Rename with: git branch -m <new-name>
`);
process.exit(1);
