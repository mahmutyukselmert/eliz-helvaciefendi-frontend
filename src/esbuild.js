import esbuild from 'esbuild';

const options = {
  entryPoints: ['src/main.js'],
  bundle: true,
  format: 'esm',
  splitting: process.argv.includes('--watch'),
  minify: !process.argv.includes('--watch'),
  outdir: 'dist/assets/js',
  sourcemap: process.argv.includes('--watch'),
};

if (process.argv.includes('--watch')) {
  const context = await esbuild.context(options);
  await context.watch();
  console.log('JS izleniyor.');
} else {
  await esbuild.build(options);
}
