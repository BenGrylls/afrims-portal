import type { Config } from 'tailwindcss'

// สีทั้งหมดอ้างอิงตัวแปร CSS (ค่า RGB) เพื่อให้โหมดสีตัดกันสูงสลับได้ทั้งเว็บ
// และยังใช้ตัวปรับความโปร่งใสของ Tailwind ได้ เช่น bg-brand/10
const token = (name: string) => `rgb(var(--c-${name}) / <alpha-value>)`

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        page: token('page'),
        surface: token('surface'),
        tint: token('tint'),
        line: token('line'),
        ink: token('ink'),
        muted: token('muted'),
        brand: { DEFAULT: token('brand'), hover: token('brand-hover'), fg: token('on-brand') },
        dark: { DEFAULT: token('dark'), fg: token('on-dark'), muted: token('on-dark-muted') },
        accent: { DEFAULT: token('accent'), fg: token('on-accent'), ink: token('accent-ink'), soft: token('accent-soft') },
        danger: { DEFAULT: token('danger'), soft: token('danger-soft') },
      },
      fontFamily: {
        sans: ['Sarabun', 'Prompt', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        heading: ['Prompt', 'Sarabun', 'system-ui', 'sans-serif'],
      },
      maxWidth: { site: '76rem' },
    },
  },
  plugins: [],
}

export default config
