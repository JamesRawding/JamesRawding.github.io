
const { src, dest, watch, series, parallel } = require('gulp'),
      sourcemaps = require('gulp-sourcemaps'),
      sass = require('gulp-sass')(require('sass')),
      minifyCSS  = require('gulp-clean-css'),
      concat = require('gulp-concat'),
      terser = require('gulp-terser'),
      nunjucksRender = require('gulp-nunjucks-render'),
      changed = require('gulp-changed'),
      browserSync = require('browser-sync').create(),
      rename = require('gulp-rename');

const watchMe = {
    scssFirstLevel: 'app/scss/**/**/*.scss',
    scssSecondLevel: 'app/scss/**/**/**/*.scss',
    scssDesignSystem: 'app/design-system/scss/**/*.scss',
    jsPath: 'app/js/lib/*.js',
    nunjucksPath: 'app/**/*.nunjucks'
}

const mainCSSDestination = 'app/css/templates/';

const jsFolders = ['app/js/lib/']; // For merging


function scssCriticalTask() {
  return src('app/scss/templates/**/**/critical.scss')
    .pipe(sourcemaps.init()) // initialize sourcemaps first!
    .pipe(sass().on('error', sass.logError)) // Error log to keep session going when scss contains error
    .pipe(minifyCSS())
    .pipe(sourcemaps.write('.')) // Write sourcemap in current directory after minifying!
    .pipe(changed(mainCSSDestination, {hasChanged: changed.compareContents}))
    .pipe(dest(mainCSSDestination))
    .pipe(browserSync.stream());
}

function scssNonCriticalTask() {
  return src('app/scss/templates/**/**/non-critical.scss')
    .pipe(sourcemaps.init()) // Initialize sourcemaps first!
    .pipe(sass({outputStyle: 'compressed'}).on('error', sass.logError)) // Error log to keep session going when scss contains error
    .pipe(minifyCSS())
    .pipe(sourcemaps.write('.')) // Write sourcemap in current directory after minifying!
    .pipe(changed(mainCSSDestination, {hasChanged: changed.compareContents}))
    .pipe(dest(mainCSSDestination))
    .pipe(browserSync.stream());
}

function scssDesignSystemTask() {
  return src('app/design-system/scss/**/*.scss')
    .pipe(sourcemaps.init()) // Initialize sourcemaps first
    .pipe(sass().on('error', sass.logError)) // Error log to keep session going when scss contains error
    .pipe(minifyCSS())
    .pipe(sourcemaps.write('.')) // Write sourcemap in current directory after minifying!
    .pipe(dest('app/design-system/css'))
    .pipe(browserSync.stream());
}



function nunjucksTask(){
  const nunjucksDestination = 'app';
  return src('app/pages/**/*.+(html|nunjucks)')
    .pipe(nunjucksRender({
        path: ['app/templates']
      }))
    .pipe(changed(nunjucksDestination, {hasChanged: changed.compareContents}))
    .pipe(dest(nunjucksDestination))
    .pipe(browserSync.stream());
}

function highlightTask() {
  return src('app/css/a11y-dark.min.css')
    .pipe(dest('app/css'));
}

function highlightJsTask() {
  return src('app/js/highlight.min.js')
    .pipe(dest('app/js'));
}


function jsTask() {
  const jsDestination = 'app/js';
  return src('app/js/lib/*.js')
    .pipe(concat('main.js'))
    .pipe(dest(jsDestination))
    .pipe(terser())
    .pipe(rename({ basename: 'main-min' }))
    .pipe(dest('app/js'))
    .pipe(browserSync.stream());
}


function watchTask(done) {
  browserSync.init({
    server: {
      baseDir: "./app"
    },
    online: true
  });

  // Separate watch tasks for CSS - add as needed
  watch([watchMe.scssFirstLevel, watchMe.scssSecondLevel],
    parallel(scssCriticalTask, scssNonCriticalTask) // Parallel kicks both off at the same time
  );

  watch(watchMe.jsPath, series(jsTask)); // Series is a bit daft here but is the right way to do it

  watch(watchMe.nunjucksPath, series(nunjucksTask));

  watch(watchMe.scssDesignSystem, series(scssDesignSystemTask));

  done(); // Signal task completion

}
// Gulp first compile - all the tasks in parallel and then the watch
exports.default = series(parallel(scssCriticalTask, scssNonCriticalTask, scssDesignSystemTask, jsTask, nunjucksTask), watchTask);
exports.build = series(parallel(scssCriticalTask, scssNonCriticalTask, scssDesignSystemTask, jsTask, nunjucksTask, highlightTask, highlightJsTask));
