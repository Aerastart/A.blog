import {defineConfig} from 'astro/config';
import node from '@astrojs/node';
export default defineConfig({devToolbar:{enabled:false},output:'server',adapter:node({mode:'standalone'}),server:{host:'127.0.0.1',port:3501}});
