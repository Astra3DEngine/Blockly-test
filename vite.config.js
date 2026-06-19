import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // GitHub Pages 部署配置
  // 如果使用自定义域名，base 应该是 '/'
  // 如果不使用自定义域名，base 应该是 '/仓库名/'
  base: '/',
})
