import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // GitHub Pages 部署配置
  // 仓库名为 Blockly-test，所以 base URL 应该是 /Blockly-test/
  base: '/Blockly-test/',
})
