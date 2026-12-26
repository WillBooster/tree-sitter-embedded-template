# @willbooster/tree-sitter-embedded-template

[![npm version](https://img.shields.io/npm/v/@willbooster/tree-sitter-embedded-template.svg)](https://www.npmjs.com/package/@willbooster/tree-sitter-embedded-template)
[![license](https://img.shields.io/npm/l/@willbooster/tree-sitter-embedded-template.svg)](https://www.npmjs.com/package/@willbooster/tree-sitter-embedded-template)
[![Test](https://github.com/WillBooster/tree-sitter-embedded-template/actions/workflows/test.yml/badge.svg)](https://github.com/WillBooster/tree-sitter-embedded-template/actions/workflows/test.yml)
[![Test rust](https://github.com/WillBooster/tree-sitter-embedded-template/actions/workflows/test-rust.yml/badge.svg)](https://github.com/WillBooster/tree-sitter-embedded-template/actions/workflows/test-rust.yml)
[![semantic-release](https://img.shields.io/badge/%20%20%F0%9F%93%A6%F0%9F%9A%80-semantic--release-e10079.svg)](https://github.com/semantic-release/semantic-release)
[![wbfy](https://img.shields.io/badge/wbfy-22.13.0-1e90ff.svg)](https://github.com/WillBooster/shared/tree/main/packages/wbfy)
[![crates.io](https://img.shields.io/crates/v/willbooster-tree-sitter-embedded-template.svg)](https://crates.io/crates/willbooster-tree-sitter-embedded-template)

Embedded template grammar for [tree-sitter](https://github.com/tree-sitter/tree-sitter), forked from
[tree-sitter/tree-sitter-embedded-template](https://github.com/tree-sitter/tree-sitter-embedded-template). We are grateful
to its authors and contributors. This is not an official release of that project.

It parses templating languages such as ERB and EJS, in which scripting code is embedded in text with the delimiters
`<%` and `%>`. This fork extends upstream's version 0.25.0 grammar with EJS output-tag whitespace slurping,
trimming closers on comments, and the `=%>` closer on statements. It parses the `<%graphql` sections that the graphql-client
gem preprocesses as ordinary directives. The Eta grammar parses `<%~ it.html %>` as raw output. In ERB
and EJS, the same tilde belongs to the code inside a statement.
In the ERB and EJS grammar, a directive's delimiters are anonymous nodes named `<%`, `<%=`, `<%#`, and `%>` in every variant (`<%-` is a `<%=` node, `-%>` a `%>` node); the node's text tells the variants apart.
It generates the parser with the
[WillBooster/tree-sitter](https://github.com/WillBooster/tree-sitter) generator (ABI `0x57420015`). The parser loads only
with that fork's runtime ([willbooster-tree-sitter](https://crates.io/crates/willbooster-tree-sitter),
[@willbooster/web-tree-sitter](https://www.npmjs.com/package/@willbooster/web-tree-sitter)); upstream's runtime rejects it.
This package supports versions 33.4.0 through 33.x, 36.0.3 through 36.x, 38.x, 52.0.2 through 52.x, 53.x, 54.x, or 56.x and is tested with 54.0.0.

## Support Scope

This fork maintains only full parsing of open-source code, optimized for binary size and parse speed. The goal is a
correct tree, in linear time, for the open-source files that `script/parse-examples` pins. Syntax that none of those
files contains is out of scope and may yield `ERROR` or `MISSING` nodes or an incorrect tree; to get it supported, open
an issue that cites open-source code using it (repository, commit, path, and line). Any input parses without crashing or
failing to terminate. Invalid input may parse without `ERROR` or `MISSING` nodes. Incremental parsing is not supported,
and no queries (highlights, locals, injections, tags) are shipped. Node types, field names, and the trees that error
recovery produces may change; such changes are released as new major versions.

## Usage

The npm package ships `tree-sitter-embedded_template.wasm` for
[@willbooster/web-tree-sitter](https://www.npmjs.com/package/@willbooster/web-tree-sitter) version 33.4.0 through 33.x, 36.0.3 through 36.x, 38.x, 52.0.2 through 52.x, 53.x, 54.x, or 56.x, which runs in Node.js, Bun, browsers, and Cloudflare Workers.
In Node.js and Bun, load the grammar from its path:

```js
import { fileURLToPath } from 'node:url';

import { Language, Parser } from '@willbooster/web-tree-sitter';

await Parser.init();
const parser = new Parser();
const wasmPath = fileURLToPath(
  import.meta.resolve('@willbooster/tree-sitter-embedded-template/tree-sitter-embedded_template.wasm')
);
parser.setLanguage(await Language.load(wasmPath));
const tree = parser.parse('<ul><% items.each do |item| %><li><%= item %></li><% end %></ul>\n');
```

In browsers, serve both `.wasm` files and load them by URL (the example uses Vite's `?url` imports):

```js
import grammarUrl from '@willbooster/tree-sitter-embedded-template/tree-sitter-embedded_template.wasm?url';
import { Language, Parser } from '@willbooster/web-tree-sitter';
import runtimeUrl from '@willbooster/web-tree-sitter/web-tree-sitter.wasm?url';

await Parser.init({ locateFile: () => runtimeUrl });
const parser = new Parser();
parser.setLanguage(await Language.load(grammarUrl));
```

Cloudflare Workers do not allow compiling Wasm at run time, so import both `.wasm` files as modules, with or without
Node.js compatibility:

```js
import grammar from '@willbooster/tree-sitter-embedded-template/tree-sitter-embedded_template.wasm';
import { Language, Parser } from '@willbooster/web-tree-sitter';
import runtime from '@willbooster/web-tree-sitter/web-tree-sitter.wasm';

await Parser.init({ wasmModule: runtime });
const parser = new Parser();
parser.setLanguage(await Language.load(grammar));
```

For Eta, load `tree-sitter-eta.wasm` and use the node types in `eta/src/node-types.json`. From a checkout, run `script/tree-sitter parse --grammar-path eta file.eta`. The CLI can select Eta by file extension when its parser directories include this grammar.

The package also ships `grammar.js` and the node types in `src/node-types.json`.

In Rust, depend on the [crate](https://crates.io/crates/willbooster-tree-sitter-embedded-template) and on
[willbooster-tree-sitter](https://crates.io/crates/willbooster-tree-sitter), the runtime this package is tested and
fuzzed with:

```sh
cargo add willbooster-tree-sitter@54.0.0 --rename tree-sitter
cargo add willbooster-tree-sitter-embedded-template --rename tree-sitter-embedded-template
```

```rust
let mut parser = tree_sitter::Parser::new();
parser.set_language(&tree_sitter_embedded_template::LANGUAGE.into())?;
```

For Eta in Rust, select `tree_sitter_embedded_template::LANGUAGE_ETA`.

## Development

```sh
mise install
bun install --frozen-lockfile
bun run test/ci-setup # installs Chromium for the browser test
bun run build/ci
bun run test
script/parse-examples
cargo test
```

The scripts and tests generate, build, test, and parse with `script/tree-sitter`, the tree-sitter CLI of the
WillBooster/tree-sitter runtime version locked in `Cargo.lock`, since the generator and the runtime of upstream's CLI are
not the ones this package ships with. Its first run downloads that CLI from the runtime's GitHub Release, or builds it
with `cargo` (whose build runs the CMake that `mise.toml` pins) when the download fails or the release has no binary that runs here. Run other CLI commands through it as
well (e.g. `script/tree-sitter parse --grammar-path . file.erb`).

`bun run generate` records a fresh generation profile from the applicable `test/corpus` cases, then generates
compact parser tables. It would also profile files tracked in `examples/`, but this repository tracks none: the
directory holds only the clones `script/parse-examples` makes. The parser also embeds metadata from `tree-sitter.json`.
After changing a grammar, `tree-sitter.json`, or a corpus case, run `bun run generate` and commit the changed files in `src/` and `eta/src/`.
Profiles in `.tmp/generation-profiles/` are temporary and must not be committed. `bun run build-wasm`, `bun run build/ci`,
and the release build regenerate the parsers before compiling them.

`bun run test` runs:

- the corpus in `test/corpus`, with the native build and with the Wasm build (the first run downloads the WASI SDK);
- a check that the real-world ERB, EJS, and Eta templates in `examples/` fail to parse exactly as listed in
  `script/known-failures.txt`, which is empty now. The first run clones the repositories. The example repositories are pinned to commits in
  `script/parse-examples`. After a grammar change or a moved pin alters that list, `script/parse-examples` rewrites it;
  review its diff before committing;
- performance checks (`test/unit/performance.test.ts`) that templates ending in an unclosed directive or containing
  long runs of delimiter prefix characters parse in linear time. It loads the Wasm build through
  @willbooster/web-tree-sitter, which `bun run build/ci` rebuilds after regenerating the parser;
- a check (`test/unit/runtimeVersion.test.ts`) that `@willbooster/web-tree-sitter` in `package.json` and
  `willbooster-tree-sitter` in `Cargo.lock` are the same version, since the Wasm tests run on the former and the Rust
  tests, the fuzzer, and the CLI on the latter;
- tests that load the Wasm build with @willbooster/web-tree-sitter in Chromium (`test/e2e/browser.test.ts`) and in
  Cloudflare Workers with and without Node.js compatibility (`test/e2e/workers.test.ts`).

The tests and `script/parse-examples` compile the parser into `.tmp/tree-sitter-lib` rather than the CLI's cache shared
by every checkout.

CI also runs these tests on Linux arm64, where the CLI compiles the parser natively, and uses libFuzzer with parser coverage from the pinned runtime.
AddressSanitizer and UndefinedBehaviorSanitizer instrument the generated grammars and their harness (`.github/workflows/robustness.yml`).

### References

- [ERB Documentation](https://docs.ruby-lang.org/en/master/ERB.html)
- [EJS Documentation](https://ejs.co/#docs)
- [etlua Documentation](https://github.com/leafo/etlua)
- [Eta Documentation](https://eta.js.org/docs)
- [EP Documentation](https://docs.mojolicious.org/Mojo/Template)
