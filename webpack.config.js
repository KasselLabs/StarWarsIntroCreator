const HtmlWebpackPlugin = require('html-webpack-plugin');
const path = require('path');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const Dotenv = require('dotenv-webpack');

module.exports = {
  devServer: {
    host: '0.0.0.0',
    static: { directory: path.join(__dirname, 'dist') },
    host: '127.0.0.1',
    port: 8080,
  },
  entry: { index: path.resolve(__dirname, 'src', 'js', 'index.js') },
  module: {
    rules: [
      {
        test: /\.(png|jpe?g|svg|ttf|woff2?|mp3|ogg)$/,
        type: 'asset/resource',
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
      {
        test: /\.styl$/,
        use: ['style-loader', 'css-loader', 'stylus-loader'],
      },
      {
        test: /\.html$/,
        loader: 'html-loader',
      },
      {
        test: /\.js$/,
        exclude: /node_modules/,
        use: ['babel-loader'],
      },
    ],
  },
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[fullhash].js',
  },
  plugins: [
    new Dotenv({
      systemvars: true,
    }),
    new HtmlWebpackPlugin({
      template: path.resolve(__dirname, 'src', 'index.html'),
    }),
    new CopyWebpackPlugin({
      patterns: [
        { from: 'static' },
        { from: 'src/assets/preview.png', to: 'assets/preview.png' },
      ],
    }),
  ],
};
