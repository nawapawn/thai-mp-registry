import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteImageProcessingPlugin } from './server/viteImagePlugin';

export default defineConfig({
  plugins: [react(), tailwindcss(), viteImageProcessingPlugin()],
});
