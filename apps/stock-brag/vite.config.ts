import { labViteConfig } from '@lab/core/vite';
import tailwindcss from '@tailwindcss/vite';

const base = labViteConfig();

export default { ...base, plugins: [...(base.plugins ?? []), tailwindcss()] };
