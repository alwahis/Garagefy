const fs = require('fs');
const os = require('os');
const path = require('path');
const webpack = require('webpack');

const frontendDir = path.resolve(__dirname, '..');
const buildDir = path.join(frontendDir, 'build');
const templatePath = path.join(buildDir, 'index.html');
const spaFallbackPath = path.join(buildDir, '200.html');

function compileSsrBundle(outputDir) {
  return new Promise((resolve, reject) => {
    const bundleFilename = 'ssr-bundle.cjs';
    const compiler = webpack({
      mode: 'production',
      target: 'node',
      entry: path.join(frontendDir, 'src', 'ssrEntry.js'),
      output: {
        path: outputDir,
        filename: bundleFilename,
        libraryTarget: 'commonjs2',
      },
      resolve: {
        extensions: ['.js', '.jsx', '.json'],
      },
      module: {
        rules: [
          {
            test: /\.(js|jsx)$/,
            include: path.join(frontendDir, 'src'),
            use: {
              loader: require.resolve('babel-loader'),
              options: {
                babelrc: false,
                configFile: false,
                presets: [
                  [
                    require.resolve('babel-preset-react-app'),
                    { runtime: 'automatic' },
                  ],
                ],
                cacheDirectory: false,
              },
            },
          },
          {
            test: /\.css$/,
            use: path.join(__dirname, 'empty-module-loader.js'),
          },
        ],
      },
      plugins: [
        new webpack.DefinePlugin({
          'process.env.NODE_ENV': JSON.stringify('production'),
          'process.env.REACT_APP_API_URL': JSON.stringify(
            process.env.REACT_APP_API_URL || ''
          ),
        }),
        // Leaflet is dynamically imported inside useEffect only; never bundle it for Node SSR
        new webpack.IgnorePlugin({
          resourceRegExp: /^leaflet$/,
        }),
      ],
      optimization: {
        minimize: false,
      },
      stats: 'errors-only',
    });

    compiler.run((err, stats) => {
      compiler.close((closeErr) => {
        if (err) return reject(err);
        if (closeErr) return reject(closeErr);
        if (stats && stats.hasErrors()) {
          return reject(new Error(stats.toString({ colors: false, errors: true })));
        }
        return resolve(path.join(outputDir, bundleFilename));
      });
    });
  });
}

function writeRouteHtml(template, route, html, styleTags) {
  const rootPattern = /<div\s+id=["']root["']\s*><\/div>/i;
  const headClosePattern = /<\/head>/i;
  const noscriptPattern = /<noscript>[^<]*enable JavaScript[^<]*<\/noscript>/i;

  if (!rootPattern.test(template)) {
    throw new Error('Could not find empty <div id="root"></div> in build/index.html');
  }
  if (!headClosePattern.test(template)) {
    throw new Error('Could not find </head> in build/index.html');
  }

  let output = template.replace(noscriptPattern, '');
  if (styleTags) {
    output = output.replace(headClosePattern, () => `${styleTags}</head>`);
  }
  output = output.replace(rootPattern, () => `<div id="root">${html}</div>`);

  const targetPath =
    route === '/'
      ? path.join(buildDir, 'index.html')
      : path.join(buildDir, route.replace(/^\/+/, ''), 'index.html');

  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, output, 'utf8');
}

async function run() {
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Missing build template at ${templatePath}. Run react-scripts build first.`);
  }

  process.env.BABEL_ENV = 'production';
  process.env.NODE_ENV = 'production';

  const template = fs.readFileSync(templatePath, 'utf8');

  // Preserve the untouched CRA SPA shell for Netlify fallback (404 / non-prerendered routes)
  fs.writeFileSync(spaFallbackPath, template, 'utf8');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'garagefy-ssr-'));
  try {
    const bundlePath = await compileSsrBundle(tmpDir);
    const { PUBLIC_ROUTES, renderRoute } = require(bundlePath);

    for (const route of PUBLIC_ROUTES) {
      const { html, styleTags } = renderRoute(route);
      writeRouteHtml(template, route, html, styleTags);
    }

    console.log(
      `Pre-rendered ${PUBLIC_ROUTES.length} public routes into ${path.relative(process.cwd(), buildDir)}/`
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

run().catch((err) => {
  console.error('Pre-rendering failed:', err);
  process.exit(1);
});
