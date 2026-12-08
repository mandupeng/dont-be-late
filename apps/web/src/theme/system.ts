import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';

const customConfig = defineConfig({
  theme: {
    tokens: {
      fonts: {
        heading: {
          value:
            '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Pretendard Variable", "Pretendard", sans-serif'
        },
        body: {
          value:
            '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Pretendard Variable", "Pretendard", sans-serif'
        }
      },
      colors: {
        brand: {
          50: { value: '#e8f3ff' },
          100: { value: '#c7e0ff' },
          500: { value: '#0071e3' },
          600: { value: '#005bb5' },
          900: { value: '#00264d' }
        }
      }
    }
  }
});

export const system = createSystem(defaultConfig, customConfig);
