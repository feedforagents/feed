"use strict";

const fs = require("node:fs");
const path = require("node:path");

const rootPkg = JSON.parse(fs.readFileSync(path.join(__dirname, "package.json"), "utf8"));
const vibestackSpec = rootPkg.devDependencies?.vibestack ?? rootPkg.dependencies?.vibestack;

module.exports = {
  hooks: {
    readPackage(pkg) {
      if (vibestackSpec) {
        if (pkg.dependencies?.vibestack === "workspace:*") pkg.dependencies.vibestack = vibestackSpec;
        if (pkg.devDependencies?.vibestack === "workspace:*") pkg.devDependencies.vibestack = vibestackSpec;
      }
      return pkg;
    },
  },
};
