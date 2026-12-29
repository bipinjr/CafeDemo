// npm run build ends here: only the site and the 3D room are published, the lab pages stay out
import fs from 'fs';
fs.rmSync('dist', { recursive: true, force: true });
for (const d of ['site', 'view']) fs.cpSync(`pages/${d}`, `dist/${d}`, { recursive: true });
