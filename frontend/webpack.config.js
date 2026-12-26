const path = require("path");
const webpack = require("webpack");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");

module.exports = (env, argv) => {
  const isProd = argv.mode === "production";
  const apiBaseUrl = process.env.REACT_APP_API_URL || "/api";

  return {
    entry: path.resolve(__dirname, "src", "index.js"),
    output: {
      path: path.resolve(__dirname, "dist"),
      filename: isProd ? "js/[name].[contenthash:8].js" : "js/[name].js",
      chunkFilename: isProd ? "js/[name].[contenthash:8].chunk.js" : "js/[name].chunk.js",
      assetModuleFilename: "assets/[name].[hash:8][ext]",
      publicPath: "/",
      clean: true,
    },
    resolve: {
      extensions: [".js", ".jsx", ".json"],
      alias: {
        "@": path.resolve(__dirname, "src"),
      },
    },
    module: {
      rules: [
        {
          test: /\.(js|jsx)$/,
          exclude: /node_modules/,
          use: {
            loader: "babel-loader",
          },
        },
        {
          test: /\.css$/,
          use: [
            isProd ? MiniCssExtractPlugin.loader : "style-loader",
            "css-loader",
          ],
        },
        {
          test: /\.(png|jpe?g|webp|gif|svg|woff2?|eot|ttf)$/i,
          type: "asset/resource",
        },
      ],
    },
    plugins: [
      new HtmlWebpackPlugin({
        template: path.resolve(__dirname, "public", "index.html"),
        inject: "body",
      }),
      new webpack.DefinePlugin({
        "process.env.REACT_APP_API_URL": JSON.stringify(apiBaseUrl),
      }),
      ...(isProd
        ? [
            new MiniCssExtractPlugin({
              filename: "css/[name].[contenthash:8].css",
              chunkFilename: "css/[name].[contenthash:8].chunk.css",
            }),
          ]
        : []),
    ],
    optimization: {
      splitChunks: {
        chunks: "all",
        cacheGroups: {
          threeVendor: {
            test: /[\\/]node_modules[\\/](three|@react-three)[\\/]/,
            name: "vendor-three",
            chunks: "all",
            priority: 20,
          },
          motionVendor: {
            test: /[\\/]node_modules[\\/](gsap|framer-motion|lenis)[\\/]/,
            name: "vendor-motion",
            chunks: "all",
            priority: 15,
          },
          vendors: {
            test: /[\\/]node_modules[\\/]/,
            name: "vendors",
            chunks: "all",
            priority: 10,
          },
        },
      },
    },
    devServer: {
      port: 3000,
      host: "127.0.0.1",
      hot: true,
      historyApiFallback: true,
      client: {
        overlay: {
          errors: true,
          warnings: false,
        },
      },
      proxy: [
        {
          context: ["/api", "/media"],
          target: "http://127.0.0.1:8000",
          changeOrigin: true,
        },
      ],
    },
    performance: {
      hints: false,
    },
    devtool: isProd ? "source-map" : "eval-cheap-module-source-map",
  };
};
