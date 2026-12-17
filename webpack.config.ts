import { basename, dirname, join } from "path";

import ReactRefreshWebpackPlugin from "@pmmmwh/react-refresh-webpack-plugin";
import CopyWebpackPlugin from "copy-webpack-plugin";
import dotenv from "dotenv";
import ForkTsCheckerWebpackPlugin from "fork-ts-checker-webpack-plugin";
import ReactRefreshTypeScript from "react-refresh-typescript";
import webpack from "webpack";
import ZipWebpackPlugin from "zip-webpack-plugin";

import "webpack-dev-server";

class UnusedAssetsPlugin {
  apply(compiler: webpack.Compiler) {
    if (compiler.options.mode && compiler.options.mode !== "production") return;

    compiler.hooks.compilation.tap(
      "UnusedAssetsPlugin",
      (compilation: webpack.Compilation) => {
        compilation.hooks.processAssets.tap(
          {
            name: "UnusedAssetsPlugin",
            stage: webpack.Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_TRANSFER,
            before: ZipWebpackPlugin.name,
          },
          () => {
            if (compilation.compiler.isChild()) return;

            // Get all JS source code
            const jsSource = Object.entries(compilation.assets)
              .filter(
                ([name]) => name.endsWith(".js") && !name.endsWith(".map"),
              )
              .map(([, source]) => source.source().toString())
              .join("\n");

            // Find all asset modules and check if they're referenced in the final JS
            const unusedAssets = Array.from(compilation.modules)
              .filter((module) => /^asset(\/.+)?$/.test(module.type))
              .map((module) => module.buildInfo?.filename)
              .filter(
                (filename): filename is string =>
                  !!filename && !jsSource.includes(filename),
              );
            if (unusedAssets.length === 0) return;

            // Remove unused assets from the compilation
            unusedAssets.forEach((asset) => {
              compilation.deleteAsset(asset);
            });
            console.warn(
              [
                "",
                `UnusedAssetsPlugin: Removed ${unusedAssets.length} unused assets:`,
                ...unusedAssets.slice(0, 10).map((asset) => ` - ${asset}`),
                ...(unusedAssets.length > 10
                  ? [` ...and ${unusedAssets.length - 10} more`]
                  : []),
                "",
              ].join("\n"),
            );
          },
        );
      },
    );
  }
}

type Env = {
  [key: string]: true | string | Env;
};

const config = (env: Env): webpack.Configuration => {
  const isDev = !!env.WEBPACK_SERVE;
  const envVars = {
    ...dotenv.config({ path: "./.env" }).parsed,
    ...(isDev && dotenv.config({ path: "./.env.development" }).parsed),
  };

  return {
    // Set the mode based on the environment
    mode: isDev ? "development" : "production",
    devtool: isDev ? "cheap-module-source-map" : "source-map",
    // Create a development server (using https to allow chat connection)
    devServer: {
      open: true,
      hot: true,
      server: {
        type: "https",
      },
      client: {
        overlay: {
          errors: true,
          warnings: true,
          // No overlay for runtime errors, like chat connections being killed
          runtimeErrors: false,
        },
      },
    },
    // Don't watch node_modules in development (too many files)
    // FIXME: https://github.com/TypeStrong/fork-ts-checker-webpack-plugin/issues/859
    watchOptions: {
      ignored: /node_modules/,
    },
    // We need three entry points, and three outputs w/ html
    entry: {
      panel: "./src/template.html?entry=./pages/panel/index.tsx",
      mobile: "./src/template.html?entry=./pages/panel/index.tsx",
      video_overlay: "./src/template.html?entry=./pages/overlay/index.tsx",
    },
    plugins: [
      // Include the public directory
      new CopyWebpackPlugin({
        patterns: [{ from: "public", to: "." }],
      }),
      // Load environment variables as a single object
      new webpack.DefinePlugin({
        "process.env": JSON.stringify(envVars),
      }),
      // Enforce type checking on a separate process
      new ForkTsCheckerWebpackPlugin(),
      // Remove any unused assets after code optimization
      new UnusedAssetsPlugin(),
      // Enable react hot reloading in development
      isDev &&
        new ReactRefreshWebpackPlugin({
          overlay: false,
          // HTML entries end in `?entry=*.tsx`, which would match the default include
          exclude: [/node_modules/i, /\.html\?/i],
        }),
      // Zip the build for easy distribution
      !isDev &&
        new ZipWebpackPlugin({
          filename: "build.zip",
        }),
    ].filter(Boolean),
    output: {
      path: join(process.cwd(), "build"),
      filename: isDev
        ? "static/js/[name].js"
        : "static/js/[name].[contenthash:8].js",
      chunkFilename: isDev
        ? "static/js/[name].chunk.js"
        : "static/js/[name].[contenthash:8].chunk.js",
      cssFilename: isDev
        ? "static/css/[name].css"
        : "static/css/[name].[contenthash:8].css",
      cssChunkFilename: isDev
        ? "static/css/[name].chunk.css"
        : "static/css/[name].[contenthash:8].chunk.css",
      assetModuleFilename: "static/media/[name].[hash][ext]",
      publicPath: isDev ? "auto" : "./",
      clean: !isDev,
      // Name each HTML page after its entry, not the template file
      htmlFilename: "[runtime].html",
    },
    // Ensure compatibility based on browserslist
    target: "browserslist",
    // Enable Webpack's native CSS + HTML support
    experiments: {
      css: true,
      html: true,
    },
    // Setup loaders for all our file types
    module: {
      parser: {
        html: {
          // Inject the entry's script (from `?entry=`) and env vars into the template
          template: (source, { resource }) => {
            const entry = new URLSearchParams(resource.split("?")[1]).get(
              "entry",
            );
            if (!entry) {
              throw new Error(`Missing ?entry= for HTML template: ${resource}`);
            }

            return source
              .replace("%REACT_APP_ENTRY_POINT%", entry)
              .replace(
                "%REACT_APP_CHUNK_NAME%",
                // Suffixed as chunk names can't reuse an entry name (e.g. `panel`)
                `${basename(dirname(entry))}-app`,
              )
              .replace(
                "%REACT_APP_API_BASE_URL%",
                envVars.REACT_APP_API_BASE_URL ?? "",
              );
          },
        },
      },
      rules: [
        // Load typescript
        {
          test: /\.tsx?$/,
          exclude: /node_modules/,
          use: {
            loader: "ts-loader",
            options: {
              getCustomTransformers: () => ({
                before: [isDev && ReactRefreshTypeScript()].filter(Boolean),
              }),
              transpileOnly: true,
            },
          },
        },
        // Load tailwind
        {
          test: /\.css$/i,
          exclude: /node_modules/,
          use: {
            loader: "postcss-loader",
            options: {
              postcssOptions: {
                plugins: [["@tailwindcss/postcss", { optimize: true }]],
              },
              sourceMap: true,
            },
          },
          type: "css",
        },
        // Load images
        {
          test: /\.(png|jpe?g|gif|svg)$/i,
          exclude: [
            /node_modules/,
            join(process.cwd(), "src", "assets", "winston.png"),
          ],
          type: "asset",
        },
        // Load ambassador images in @alveusgg packages (and Winston)
        {
          test: /\.(png|jpe?g)$/,
          include: [
            new RegExp(
              join(
                "node_modules",
                "@alveusgg",
                "data",
                "build",
                "assets",
                "ambassadors",
              ).replace(/\\/g, "\\\\"),
            ),
            join(process.cwd(), "src", "assets", "winston.png"),
          ],
          type: "asset",
          generator: {
            filename: (pathData: webpack.PathData) => {
              if (!pathData.filename) return "";
              const dir = basename(dirname(pathData.filename));
              return `static/media/ambassadors/${dir}/[name].[contenthash][ext]`;
            },
          },
          use: [
            {
              loader: "webpack-image-resize-loader",
              options: {
                width: 550,
              },
            },
          ],
        },
      ],
    },
    resolve: {
      extensions: [".tsx", ".ts", ".jsx", ".js"],
    },
    optimization: {
      minimize: !isDev && { html: { collapseWhitespace: "smart" } },
    },
  };
};

export default config;
