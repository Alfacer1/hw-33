const { src, dest, watch, series, parallel } = require('gulp');
const sass = require('gulp-sass')(require('sass'));
const sourcemaps = require('gulp-sourcemaps');
const postcss = require('gulp-postcss');
const autoprefixer = require('autoprefixer');
const cleanCSS = require('gulp-clean-css');
const rename = require('gulp-rename');
const browserSync = require('browser-sync').create();
const cssbeautify = require('gulp-cssbeautify');
const del = require('del');
const path = {
  src: {
    scss: 'src/scss/**/*.scss',
    html: 'src/**/*.html',
    js: 'src/js/**/*.js'
  },
  dist: {
    base: 'dist',
    css: 'dist/css',
    js: 'dist/js'
  }
};

function clean() {
  return del.deleteAsync(['dist']);
}

function stylesDev() {
  return src('src/scss/main.scss')
    .pipe(sourcemaps.init())
    .pipe(sass().on('error', sass.logError))
    .pipe(postcss([autoprefixer()]))
    .pipe(cssbeautify({ indent: '  ' }))
    .pipe(sourcemaps.write('.'))
    .pipe(dest(path.dist.css))
    .pipe(browserSync.stream());
}

function stylesBuild() {
  return src('src/scss/main.scss')
    .pipe(sass().on('error', sass.logError))
    .pipe(postcss([autoprefixer()]))
    .pipe(dest(path.dist.css))
    .pipe(cleanCSS({ level: 2 }))
    .pipe(rename({ suffix: '.min' }))
    .pipe(dest(path.dist.css));
}

function html() {
  return src(path.src.html)
    .pipe(dest(path.dist.base))
    .pipe(browserSync.stream());
}

function scripts() {
  return src(path.src.js)
    .pipe(dest(path.dist.js))
    .pipe(browserSync.stream());
}

function serve() {
  browserSync.init({
    server: {
      baseDir: path.dist.base
    },
    notify: false,
    open: false
  });

  watch(path.src.scss, stylesDev);
  watch(path.src.html, html);
  watch(path.src.js, scripts);
}

const build = series(clean, parallel(stylesBuild, html, scripts));

const dev = series(clean, parallel(stylesDev, html, scripts), serve);

exports.clean = clean;
exports.stylesDev = stylesDev;
exports.stylesBuild = stylesBuild;
exports.html = html;
exports.scripts = scripts;
exports.build = build;
exports.default = dev;
