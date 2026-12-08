# [1.6.0](https://github.com/cubicecho/glances-cubeui/compare/v1.5.1...v1.6.0) (2026-12-08)

### Features

* **server:** read Glances 5 hosts, keeping Glances 4 ([faf284e](https://github.com/cubicecho/glances-cubeui/commit/faf284ef6823c548d242d311ec20e030fbce855f))

## [1.5.1](https://github.com/cubicecho/glances-cubeui/compare/v1.5.0...v1.5.1) (2026-12-02)

### Bug Fixes

* **web:** colour healthy usage rings positive, not neutral ([e5d2828](https://github.com/cubicecho/glances-cubeui/commit/e5d2828dbdce9082f56c13c57e60d0539afc42d2))

# [1.5.0](https://github.com/cubicecho/glances-cubeui/compare/v1.4.1...v1.5.0) (2026-12-02)

### Features

* **server:** make hostChanged usable as an upstream stream ([546132a](https://github.com/cubicecho/glances-cubeui/commit/546132ae6cbef9b1c23350711eb6ee4a022adf9a))

## [1.4.1](https://github.com/cubicecho/glances-cubeui/compare/v1.4.0...v1.4.1) (2026-11-09)


### Bug Fixes

* **cubeui:** reinstall radio-group for the 40px strip, and drop the touchTarget workaround ([07f369c](https://github.com/cubicecho/glances-cubeui/commit/07f369cae60985f788c142e373188ff9e6ed39b7)), closes [cubeui#540](https://github.com/cubeui/issues/540) [cubeui#541](https://github.com/cubeui/issues/541)

# [1.4.0](https://github.com/cubicecho/glances-cubeui/compare/v1.3.1...v1.4.0) (2026-10-07)


### Features

* add a dense view and allow sampling down to half a second ([f5832b2](https://github.com/cubicecho/glances-cubeui/commit/f5832b29fecedf6525eb38c5c3c57c7e31801205))

## [1.3.1](https://github.com/cubicecho/glances-cubeui/compare/v1.3.0...v1.3.1) (2026-10-07)


### Bug Fixes

* draw a chart's tooltip over its legend ([d84a54d](https://github.com/cubicecho/glances-cubeui/commit/d84a54d973acfa44f078fde2701ae38746a08eef))

# [1.3.0](https://github.com/cubicecho/glances-cubeui/compare/v1.2.0...v1.3.0) (2026-10-07)


### Features

* chart GPU use and GPU memory on hosts that report them ([8233e80](https://github.com/cubicecho/glances-cubeui/commit/8233e80948449675d0470f09565de98fa4b8413c))

# [1.2.0](https://github.com/cubicecho/glances-cubeui/compare/v1.1.0...v1.2.0) (2026-10-07)


### Features

* add detail levels for filesystems, interfaces and disks ([ccb981a](https://github.com/cubicecho/glances-cubeui/commit/ccb981a1aa49ef215a4519824b8f403c723f692c))
* add per-browser settings and an update interval ([e18530b](https://github.com/cubicecho/glances-cubeui/commit/e18530bcff33ed1ee95d637ab9575144e077d05d))
* pick a detail level and hide OS storage in settings ([d08b7cb](https://github.com/cubicecho/glances-cubeui/commit/d08b7cb506d61c3e779b90fdd16c96a41eb04778))

# [1.1.0](https://github.com/cubicecho/glances-cubeui/compare/v1.0.1...v1.1.0) (2026-10-07)


### Features

* **web:** show used and total memory inside the memory ring ([af71d48](https://github.com/cubicecho/glances-cubeui/commit/af71d4875c345faf85f343e75e4cddf709cd2d78))

## [1.0.1](https://github.com/cubicecho/glances-cubeui/compare/v1.0.0...v1.0.1) (2026-10-07)


### Bug Fixes

* **release:** stamp the released version into package.json ([2584547](https://github.com/cubicecho/glances-cubeui/commit/2584547ffb34e5fde1a3f6e458d287ae47ee425d))

# 1.0.0 (2026-10-07)


### Features

* move rings, figures and bars to new values over half the update interval ([40740a6](https://github.com/cubicecho/glances-cubeui/commit/40740a6fb9f0f53370507e16ef65d054310b8094))
* sample Glances hosts and serve them over GraphQL ([4d0726c](https://github.com/cubicecho/glances-cubeui/commit/4d0726c2f45e6164e8a2e34c44d98cd90e722e7f))
* show GPU usage, memory, temperature and fan per host ([bf77a07](https://github.com/cubicecho/glances-cubeui/commit/bf77a07d999c9ead2b37ef869149a2256a5412b9))
* show hosts live in a cubeui web app ([bede608](https://github.com/cubicecho/glances-cubeui/commit/bede608947196abb81fb62a27ecab152e977eded))
* usage rings on the overview card, a colour scale for usage, and the CubeUI Glances name ([b41691b](https://github.com/cubicecho/glances-cubeui/commit/b41691b7fe07c9660b53308bea65b0062b873f76))
