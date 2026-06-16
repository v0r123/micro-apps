const HtmlWebpackPlugin = require('html-webpack-plugin');
const { ModuleFederationPlugin } = require('@module-federation/enhanced/webpack');
const path = require('path');
const deps = require('./package.json').dependencies;

module.exports = (env, argv) => {
  const isProduction = argv.mode === 'production';

  return {
    entry: './src/index.ts',
    mode: isProduction ? 'production' : 'development',
    devServer: {
      port: 3000,
      historyApiFallback: true,
      headers: {
        'Access-Control-Allow-Origin': '*',
      },
      static: [
        {
          directory: path.resolve(__dirname, "src/shared/i18n/locales"),
          publicPath: "/locales",
          watch: true,
        },
      ],
    },
    output: {
      publicPath: 'auto',
      clean: true,
    },
    optimization: isProduction ? {
      runtimeChunk: 'single',
      splitChunks: {
        chunks: 'all',
        minSize: 20000,
        cacheGroups: {
          vendors: {
            test: /[\\/]node_modules[\\/]/,
            name: 'vendors',
            chunks: 'all',
            priority: 10,
          },
          default: {
            minChunks: 2,
            priority: -10,
            reuseExistingChunk: true,
          },
        },
      },
    } : undefined,
    resolve: {
      extensions: ['.ts', '.tsx', '.js', '.jsx'],
      alias: {
        '@mdm/types': path.resolve(__dirname, '../packages/types/src'),
        app: path.resolve(__dirname, 'src/app'),
        processes: path.resolve(__dirname, 'src/processes'),
        pages: path.resolve(__dirname, 'src/pages'),
        widgets: path.resolve(__dirname, 'src/widgets'),
        features: path.resolve(__dirname, 'src/features'),
        entities: path.resolve(__dirname, 'src/entities'),
        shared: path.resolve(__dirname, 'src/shared'),
        core: path.resolve(__dirname, 'src/core'),
      },
    },
    module: {
      rules: [
        {
          test: /\.tsx?$/,
          use: [
            {
              loader: 'ts-loader',
              options: {
                transpileOnly: true,
              },
            },
          ],
          exclude: /node_modules/
        },
      ],
    },
    plugins: [
      new ModuleFederationPlugin({
        name: 'shell',
        filename: 'remoteEntry.js',
        remotes: {
          // mfUsers: 'mfUsers@http://localhost:3001/remoteEntry.js',
          // mfProducts: 'mfProducts@http://localhost:3002/remoteEntry.js',
          // mfPluginSystem: 'mfPluginSystem@http://localhost:3003/remoteEntry.js', 
        },
        shared: {
          react: {
            singleton: true,
            requiredVersion: '^18.2.0',
            eager: true,
          },
          'react-dom': {
            singleton: true,
            requiredVersion: '^18.2.0',
            eager: true,
          },
          'react-router-dom': {
            singleton: true,
            eager: false,
          },
          zustand: {
            singleton: true,
            eager: false,
          },
          'i18next': {
            singleton: true,
            requiredVersion: "^25.7.3",
          },
          'react-i18next': {
            singleton: true,
            requiredVersion: "^16.5.1",
          },
          'i18next-browser-languagedetector': {
            singleton: true,
            requiredVersion: "^8.2.0",
          },
        },
        exposes: {
          './ShellAPI': './src/shared/api/shellAPI.ts',
        },
      }),
      new HtmlWebpackPlugin({
        template: './public/index.html',
        publicPath: '/'
      }),
    ],
  }
};