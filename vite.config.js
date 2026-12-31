import{defineConfig}from'vite';
// base relativa: o mesmo pacote serve na raiz de um dominio ou numa subpasta do GitHub Pages.
// SITE e usado so na previa das redes sociais. Com dominio proprio: SITE=https://seu.dominio/ npm run build
const SITE=process.env.SITE??'https://marcusvrom.github.io/GolfynWebsite/';
export default defineConfig({base:'./',plugins:[{name:'site',transformIndexHtml:{order:'pre',handler:h=>h.replaceAll('%SITE%',SITE)}}],build:{target:'es2022',assetsInlineLimit:0,chunkSizeWarningLimit:900}});
