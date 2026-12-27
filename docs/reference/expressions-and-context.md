---
title: Expressions and public context
sidebar_position: 4
---

# Expressions and public context

## Expressions

Values starting with `=` are expressions. Exactly eight constructs:

| Construct | Example |
|---|---|
| path | `=input.title`, `=settings.showLink`, `=item.name`, `=context.routes.category` |
| `formatMoney` | `=formatMoney(input.product.price)` |
| `t` | `=t("Read more")` |
| `asset` | `=asset(input.image)` |
| `==` / `!=` against a literal | `=input.variant == "dark"`, `=context.product.comparePrice != null` |
| `and` | `=input.image and settings.showImage` |
| `not` | `=not settings.compact` |
| presence test | `if: =input.image` |

Not available: `length`, `concat`, `or`, index access such as `media[0]`, `<`, `>`, `<=`, `>=`, comparing two paths, a `state` root. Instead use a
field the data already provides (e.g. `comparePrice` instead of comparing two prices), adjacent `text` nodes,
`if/else` or the presence test. Inside an `each` loop the current entry is the variable you name with `as` (e.g. `as: item` → `=item.name`), and `=each.index` is its zero-based position ([example](/develop/create-component#from-html-to-the-view)). A path outside the context type gives
`E_BINDING_TYPE`.

### Two condition forms — do not mix them up

| Write | True when | False for | Use it for |
|---|---|---|---|
| `=x` (presence test, the bare path) | the value is present and meaningful | `false`, `0`, `""`, `null`, a missing value, `[]` | toggles (`if: =settings.showColors`), optional text or images (`if: =input.image`) |
| `=x != null` | the value is anything but null | only `null` and a missing value | values where `0` or `""` is meaningful: prices, stock, counters, ratings (`if: =input.product.comparePrice != null`) |

`not <path>` is the inverse of the presence test. **Rule:** where `0`, `false` or `""` is a real value, use `!= null`,
never the bare path. Missing optional data needs such a guard (or a default); missing required data fails with a
diagnostic.

## Public context per surface

| Surface | Context type | Fields |
|---|---|---|
| `home` | `HomeContext` | `routes`, `navigation` (list of `{ label, href, children }`), `selectedProducts` (list of `Product`) |
| `category` | `CategoryContext` | `routes`, `category` (`title`, `description`), `listing` (opaque session) |
| `product-detail` | `ProductContext` | `routes`, `product`, `productSession` (opaque), `relatedProducts` |
| `checkout` | `CheckoutContext` | `routes`, `checkout` (opaque session) |
| `experience-landing` | `HomeContext` | as `home` |
| `cart` | `CartContext` | `routes`, `cart` (opaque `CartSession`) |
| `search` | `SearchContext` | `routes`, `listing` (opaque `ListingSession`) |
| `order-confirmation` | `OrderConfirmationContext` | `routes`, `checkout` (opaque `CheckoutSession`) |

The last three surfaces describe the development HUB's contract additions; use them only with a matching released core/catalog. An opaque session is a handle for a Commerce capability, not a record your component can inspect or change. For example, `cart.items` takes `session: =context.cart`, `listing.items` on search takes `session: =context.listing`, and `checkout.confirmation` takes `session: =context.checkout`. Never extract private session fields or substitute an independently fetched cart or order.

Every context also has `routes` — `home`, `category`, `product`, `cart`, `account`, `signIn`, `search`, `filteredCategory` (URLs; the names after `product` are provisional in this version) — and `navigation`. **Preview:** the offline preview knows `routes.home`, `routes.category` and `routes.product` (they point to your preview pages); the other route names show `E_BINDING_TYPE` in the preview until they are published.

:::note `routes.category` on a HUB home page
The home page has no category context yet, so on the HUB `=context.routes.category` has no target there: the HUB
leaves such a button out and reports "no category context on the home surface". The offline preview links it to your
project's category page; on a category page the route is that page's category. The target on the home page is not yet
defined by the contract — this example keeps the route until it is.
:::

`Product`: `id`, `title`, `url`, `primaryImage` (`asset`, `alt`), `media` (at least one), `price` (`amount`, `currency`),
`comparePrice?`, `colors`, `description`. Use `primaryImage` for one image; there is no index access such as `media[0]`.

There is **no audience field** and **no category id** — audiences and categories are assigned in the HUB.

:::info Preview
The preview engine does not yet check expression paths against the context type; the production validator reports
them with `E_BINDING_TYPE`. Use only the fields above.
:::
