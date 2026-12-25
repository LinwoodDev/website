# Linwood Website

[Visit the website](https://linwood.dev)

## Project Structure

All data can be found in `content`.
The blog entries are in `content/blog`.
Find all projects in `content/projects`.

## Building

Install all dependencies with `pnpm install`.

To run the dev server run `pnpm dev`.

To build the website run `pnpm build`.

### Preview local Linwood Style changes

Clone [Linwood Style](https://github.com/LinwoodDev/style) next to this
repository as `../style`. Set `LINWOOD_STYLE_LOCAL=1` before running
`pnpm dev` or `pnpm build` to use its SCSS sources. Leave the variable
unset to use the installed package.

## License

The code of this website is licensed under the [Apache 2.0 License](LICENSE).
