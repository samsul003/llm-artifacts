const SECRET_PATTERNS = [
  /Bearer\s+\S{20,}/,
  /[0-9a-f]{40,}/,
  /[A-Za-z0-9+/]{40,}={0,2}/,
];

module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'header-max-length': [2, 'always', 200],
    'subject-case': [0],
    'subject-starts-lowercase': [2, 'always'],
    'no-secrets-in-header': [2, 'always'],
  },
  plugins: [
    {
      rules: {
        'subject-starts-lowercase': ({ subject }) => {
          const valid = subject && /^[a-z]/.test(subject);
          return [valid, 'subject must start with a lowercase letter'];
        },
        'no-secrets-in-header': ({ header }) => {
          const matched = SECRET_PATTERNS.find((p) => p.test(header));
          return [!matched, 'commit message appears to contain a secret or token'];
        },
      },
    },
  ],
};
