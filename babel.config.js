const fs = require('fs');
const path = require('path');

// Helper to manually parse the .env file to extract Supabase keys
function loadEnv() {
  const envPath = path.resolve(__dirname, '.env');
  const env = {};
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split('\n');
    for (const line of lines) {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        let key = match[1];
        let value = match[2] || '';
        // Strip wrapper quotes if they exist
        if (value.length > 0 && value.charAt(0) === '"' && value.charAt(value.length - 1) === '"') {
          value = value.substring(1, value.length - 1);
        }
        if (value.length > 0 && value.charAt(0) === "'" && value.charAt(value.length - 1) === "'") {
          value = value.substring(1, value.length - 1);
        }
        env[key] = value.trim();
      }
    }
  }
  return env;
}

const envVars = loadEnv();

module.exports = function (api) {
  api.cache(true);
  
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Direct inline environment variables replacement plugin to support Expo SDK 48 Web/Metro env inlining
      function inlineEnvPlugin({ types: t }) {
        return {
          visitor: {
            MemberExpression(path) {
              if (path.matchesPattern('process.env.EXPO_PUBLIC_SUPABASE_URL')) {
                const val = envVars.EXPO_PUBLIC_SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL || '';
                path.replaceWith(t.stringLiteral(val));
              }
              if (path.matchesPattern('process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY')) {
                const val = envVars.EXPO_PUBLIC_SUPABASE_ANON_KEY || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';
                path.replaceWith(t.stringLiteral(val));
              }
            },
          },
        };
      },
    ],
  };
};
