import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // GitHub Pages 部署配置
  // 如果部署到 GitHub Pages，需要设置 base URL
  // 例如：如果项目名称是 'a3de-blockly-test'，则 base 应该是 '/a3de-blockly-test/'
  // 如果部署到自定义域名，则 base 应该是 '/'
  base: process.env.GITHUB_PAGES ? '/a3de-blockly-test/' : '/',
})
