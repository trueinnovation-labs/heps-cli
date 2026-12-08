# @trueinnovation/heps-starters

The starters and component templates of **HEPS Prism** (preview). You do not install this package yourself —
`@trueinnovation/heps-cli` uses it when you create a project:

```bash
npx @trueinnovation/heps-cli@preview create project my-shop
```

**Documentation:** <https://trueinnovation-labs.github.io/heps-cli/> —
[Choose your starter](https://trueinnovation-labs.github.io/heps-cli/get-started/more/choose-starter).

## What it contains

| Starter | Templates |
|---|---|
| Full Storefront Starter | **Starter storefront** (preselected: a ready-made shop design in the style of the Magento Luma demo store — home, category and product pages), **Empty storefront** (header, navigation, footer and a home page without a design), `--template empty-storefront` (all shop pages with neutral values) |
| Experience Starter | campaign and landing pages for an existing storefront |
| Blank Starter | one package with one example component |

Plus the component templates for `heps create component`.

## Licence

Apache License 2.0, except the Starter storefront's sample images (Magento 2 sample data, Open Software License 3.0)
and its Open Sans font files (Apache License 2.0, © Google). `THIRD_PARTY_NOTICES` and
`storefronts/luma/ASSET-LICENSES.json` list every file with its source and checksum. No trademark rights are granted;
the original Luma logo is not included.
