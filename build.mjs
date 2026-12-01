// Copyright 2026 جمال أيمن (Gamal Ayman). SPDX-License-Identifier: Apache-2.0
import { build } from 'esbuild';
import fs from 'fs';
await build({ entryPoints: ['src/index.js'], outfile: 'dist/tafqeet.min.js', bundle: true, minify: true, format: 'iife', globalName: 'Tafqeet', target: 'es2018' });
await build({ entryPoints: ['src/index.js'], outfile: 'dist/tafqeet.esm.min.js', minify: true, format: 'esm', target: 'es2018' });
fs.copyFileSync('src/index.js', 'dist/tafqeet.esm.js');
for (const f of ['tafqeet.min.js','tafqeet.esm.min.js']) console.log(f, fs.statSync('dist/'+f).size,'bytes');
