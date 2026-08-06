@echo off
if not exist build mkdir build
git config user.name "The Journey" > build/gitlog.txt 2>&1
git config user.email "dev@thejourney.local" >> build/gitlog.txt 2>&1
git add .gitignore README.md components.json docs eslint.config.mjs next.config.ts package.json pnpm-lock.yaml postcss.config.mjs prettier.config.mjs src tsconfig.json public >> build/gitlog.txt 2>&1
git commit -m "feat: milestone 1 - project foundation (setup, theme, navigation, landing)" >> build/gitlog.txt 2>&1
git log --oneline -1 >> build/gitlog.txt 2>&1
git rev-parse --short HEAD >> build/gitlog.txt 2>&1
echo COMMIT-BAT-DONE >> build/gitlog.txt
</arg_value></tool_call>