/**
 * Conventional Commits: https://www.conventionalcommits.org
 *   <type>(<scope>): <subject>
 * Examples:
 *   feat(plan): generate settlement plan from active templates
 *   fix(auth): rotate refresh token on every refresh
 *   ci(security): add trivy image scan
 */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      [
        'feat',
        'fix',
        'docs',
        'style',
        'refactor',
        'perf',
        'test',
        'build',
        'ci',
        'chore',
        'revert',
        'security',
      ],
    ],
    'scope-enum': [
      1,
      'always',
      [
        'api',
        'web',
        'shared',
        'auth',
        'rbac',
        'profile',
        'plan',
        'tasks',
        'services',
        'providers',
        'moderation',
        'support',
        'notifications',
        'knowledge',
        'assistant',
        'officer',
        'admin',
        'audit',
        'db',
        'docker',
        'ci',
        'security',
        'deps',
        'docs',
        'release',
        'config',
      ],
    ],
    'subject-case': [2, 'never', ['sentence-case', 'start-case', 'pascal-case', 'upper-case']],
    'header-max-length': [2, 'always', 100],
    'body-max-line-length': [1, 'always', 100],
  },
};
