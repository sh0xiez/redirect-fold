# Redirect Fold

Turn a spreadsheet of redirects into a list of direct routes before a site migration.

[Download the ZIP](https://github.com/sh0xiez/redirect-fold/archive/refs/heads/main.zip), extract it and open **index.html**. Click **Try example** or paste two columns from Excel. Copy the result back into your sheet or download a TSV.

| Source | Original target | Direct target |
| --- | --- | --- |
| /summer | /sale | /shop |
| /sale | /outlet | /shop |
| /outlet | /shop | /shop |

Every old address still works as a source. Identical pairs appear once. Loops, conflicting targets and malformed rows block export and show the original line numbers.

## Input

Use one pair of site-relative paths per line, separated by whitespace. Blank lines and lines starting with `#` are ignored. Matching is exact, including case and trailing slashes. Use literal paths without query strings or fragments. There is no wildcard expansion or URL normalization.

The tool works entirely in the browser. It checks the mapping only and never requests the destination pages. Confirm that final targets exist before deploying.

## Development

Run `node --test` with Node.js 20+ from the project directory. No install step.

The resolver walks each chain iteratively and caches its destination, so shared tails only need to be traversed once.
