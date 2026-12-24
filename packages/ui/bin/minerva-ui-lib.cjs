#!/usr/bin/env node
/*
 * Starts the CLI. It checks the Node.js version before it loads the real one, which an old Node.js
 * could not even read (spec 11.1). Keep this file CommonJS and without modern syntax.
 */
'use strict'

const prerequisites = require('./check-prerequisites.cjs')

const args = process.argv.slice(2)
const current = prerequisites.parse(process.version)
const needed = prerequisites.parse(prerequisites.NEEDS.node.min)

if (args[0] === 'check') prerequisites.main(args.slice(1))
else if (!prerequisites.atLeast(current, needed)) prerequisites.main([])
else {
  require('../dist/cli/index.mjs')
    .main(args, process.cwd())
    .then(function (code) {
      process.exitCode = code
    })
}
