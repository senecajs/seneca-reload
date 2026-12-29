![Seneca](http://senecajs.org/files/assets/seneca-logo.png)
> A [Seneca.js](http://senecajs.org) plugin

# @seneca/reload

[![npm version](https://img.shields.io/npm/v/@seneca/reload.svg)](https://npmjs.com/package/@seneca/reload)
[![build](https://github.com/senecajs/seneca-reload/actions/workflows/build.yml/badge.svg)](https://github.com/senecajs/seneca-reload/actions/workflows/build.yml)
[![Known Vulnerabilities](https://snyk.io/test/github/senecajs/seneca-reload/badge.svg)](https://snyk.io/test/github/senecajs/seneca-reload)
[![Coverage Status](https://coveralls.io/repos/github/senecajs/seneca-reload/badge.svg?branch=main)](https://coveralls.io/github/senecajs/seneca-reload?branch=main)
[![DeepScan grade](https://deepscan.io/api/teams/5016/projects/21053/branches/593473/badge/grade.svg)](https://deepscan.io/dashboard#view=project&tid=5016&pid=21053&bid=593473)
[![Maintainability](https://api.codeclimate.com/v1/badges/0645ba5ef0d1595f61f3/maintainability)](https://codeclimate.com/github/senecajs/seneca-reload/maintainability)

| ![Voxgig](https://www.voxgig.com/res/img/vgt01r.png) | This open source module is sponsored and supported by [Voxgig](https://www.voxgig.com). |
|---|---|

## Install

```sh
npm install seneca@^4 @seneca/reload
```

Version 0.6 needs Seneca 4 and Node.js 24 or later. For Seneca 3, use
`@seneca/reload@0.5`.

## Quick Example

```js
require('seneca')()
  .use('@seneca/reload')
```

## More Examples

See [test/](test/) for more usage examples.

## Motivation

A [Seneca.js](http://senecajs.org) plugin.

## Support

If you're using this module and need help, you can:

- Post a [github issue](https://github.com/senecajs/seneca-reload/issues)
- Tweet to [@senecajs](http://twitter.com/senecajs)
- Ask on the [Gitter](https://gitter.im/senecajs/seneca)

## API

Action factories loaded through `seneca.export('reload/make')(require)` can
use either `module.exports = make` or a TypeScript `export default make`
compiled to CommonJS. If the module itself is callable, it takes precedence
over its `default` property.

See [source](https://github.com/senecajs/seneca-reload) for API details.

## Contributing

The [Senecajs org](https://github.com/senecajs/) encourages open participation. If you feel you can help in any way, be it with documentation, examples, extra testing, or new features please get in touch.

### Running tests

The tests run on the Node.js test runner (`node:test`) with
`node:assert/strict`, on Node.js 24 or later (`.nvmrc` selects 24):

```sh
npm install
npm test
```

The tests are TypeScript. `npm test` compiles them with `src/` into
`dist-test/` with `tsc -p test`, runs them and prints a coverage report
of `src/`. Run the tests whose names match a pattern with
`TEST_PATTERN='happy' npm run test-some`.

The `reload-on-change` test runs `test/reload-child.js`, which loads the
plugin from `dist/`, so build first.

## Background

Part of the [Senecajs org](https://github.com/senecajs/).
