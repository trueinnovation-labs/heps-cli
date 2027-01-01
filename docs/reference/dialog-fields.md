---
title: Dialog fields and parameters
sidebar_position: 4
---

# Dialog fields and parameters

The complete reference for the fields of a component (`components.yaml` `inputs` and `settings`), reusable fragments
(`fragments.yaml`) and dialog arrangements (`dialogs.yaml`), contract `prism/1.2`. The guide with a worked example is
[Editor dialogs](/develop/editor-dialogs).

Two questions are kept apart on this page:

- **Contract:** what the field schema allows. Field definitions outside the schema are rejected by `heps check` and
  the HUB install; the values a placement gives a field are checked the same way at `heps check`, installation and
  when an editor saves ([What is checked](#what-is-checked)).
- **Studio:** which editor control the HUB offers today, and which rules it enforces on save.

## Field notation

A field is written as a short form or as an object; for inputs the two forms mean the same. **Settings** are always
written in the object form (with `label` and `default`); a short form like `tone: String` is rejected for a setting.

| Short form | Object form | Meaning |
|---|---|---|
| `title: String` | `title: { type: String }` | required input |
| `image: Asset?` | `image: { type: Asset, required: false }` | optional input |
| — | `tags: { type: list, items: String }` | list |
| — | `cta: { type: object, fields: { label: String, href: URL } }` | object (group of members) |
| — | `cta: { fragment: cta, label: Call to action }` | field defined by a fragment |

- **Inputs** are content. They are required unless marked optional, and they have no default.
- **Settings** are presentation. They always have a `default` (an object setting takes its members' defaults) and
  never `required`.
- **Field names** start with a letter and contain letters, digits and `_`. Do not use the same name for an input and a
  setting of one component.

## Field types

### Inputs

| Type | Value | Studio control |
|---|---|---|
| `String` | one line of text | text field |
| `Text` | several lines of text (line breaks are kept) | multi-line text field |
| `RichText` | [restricted HTML](#rich-text) | rich-text field |
| `Integer` | whole number | number field |
| `Number` | decimal number | number field |
| `Boolean` | true / false | Yes / No |
| `Color` | colour value (CSS colour, e.g. `#0f766e`) | text field |
| `URL` | link within the [URL policy](#url-policy) | link field |
| `Asset` | an image or file from the asset library | asset picker (images) |
| `Asset<image>` | an image | asset picker, images only |
| `Asset<video>` | a video | asset picker, videos only |
| `ProductRef` | a product reference | product picker |
| `CategoryRef` | a category reference | category picker |
| `ContentRef` | a CMS content reference | CMS content picker |
| `ComponentRef` | another component `{ component, preset?, settings? }` with its own fields | not offered yet |
| `Product` | a product, resolved by the HUB | product picker (one product field per component) |
| `Category` | a category, resolved by the HUB | not offered yet |
| `Media` | a media object | not offered yet |
| `Money` | an amount with currency | not offered yet |
| `NavigationEntry` | a navigation entry | not offered yet |
| `ListingSession` | the listing context of a category page (bound by the HUB) | not editable |
| `ProductSession` | the product context of a product page (bound by the HUB) | not editable |
| `CheckoutSession` | the checkout context (bound by the HUB) | not editable |
| `list` | a list; `items` describes one entry | product list (`list` of `Product`, one product field per component); other lists are not offered yet |
| `object` | a group; `fields` describes the members | one control per member, labelled "object · member" |

### Settings

| Type | Value | Studio control |
|---|---|---|
| `String` | text, usually with `enum` | selection (with `enum`), else text field |
| `Integer`, `Number` | number | number field (a numeric `enum` is not offered yet) |
| `Boolean` | true / false | Yes / No |
| `Color` | colour value | not offered yet |
| `Length` | a CSS length | not offered yet |
| `ResponsiveColumns` | columns per viewport | not offered yet |
| `object` | a group of member settings, each with its own default | one control per member |

A component with an input of a type marked "not offered yet" is still rendered where other components nest it, but it
is not offered for placement in Studio.

### URL policy

One policy for every `URL` value and every URL attribute: accepted are `https:`, `mailto:`, `tel:` and same-site
relative links (`/sale`, `#top`); rejected are `javascript:` in any spelling, `data:`, `http:`, protocol-relative
`//host` and `/\host`, and links to other sites without `https:`.

A `URL` value (a placement's input, an editor's save) is checked against this policy at `heps check`, installation and
save. A link written directly in a view attribute (`href: "…"`), and disallowed elements or attributes in a view,
are refused by the HUB install and blocked by `heps dev` with a red error; `heps check` does not report those yet.

### Rich text

`RichText` is restricted HTML: the elements `p strong em a ul ol li br` and `href` on `a`. Everything else (`div`,
headings, `style`/`class`/`id`/`data-*`, `target`/`rel`, scripts, SVG, comments, empty or nested links) is rejected with
a position (`E_ALLOWLIST` with the node path), never silently cleaned; the value must be written canonically (for
example `<br>`, not `<br/>`), otherwise the first differing position is reported. Limits: 20,000 bytes, depth 12,
2,000 nodes, 100 links. The same check runs at `heps check`, installation and when an editor saves. Only a `RichText`
input renders as HTML, and only as the sole child of a `div` in your view (`- element: div` with `children: [ { text: =input.body } ]`);
every other binding stays text. Long editorial content belongs in a `ContentRef`.

## Parameters

Every parameter below is a key of a field definition. Nothing else is allowed (`E_UNKNOWN_FIELD`), and there is no
`$ref`, no code and no custom validation.

### type

| | |
|---|---|
| Data type | one of the type names above |
| Required | yes (the short form is the type itself) |
| Use | every field |

### label

| | |
|---|---|
| Data type | English plain text, at least one character |
| Required | settings: yes; inputs: no (Studio derives one from the name) |
| Behaviour | the field's name in the dialog; translations come from `locales.yaml`, keyed by this text. Studio and Experience Setup show the translation for the editor's language (e.g. `de`) for labels, help and option labels, and the English text when there is none |

```yaml
title: { type: String, label: Title }
```

### required

| | |
|---|---|
| Data type | `true` / `false` |
| Default | `true` |
| Use | inputs only (settings always have a default) |
| Behaviour | a missing required input is `E_INPUT_MISSING` |
| Studio | enforced for asset, number, Yes/No, selection and product fields: a changed component with such an empty field is not published; text and link fields may be left empty (only their presence counts); product lists are never required |

### requiredIf

| | |
|---|---|
| Data type | a [condition](#conditions) |
| Use | inputs, together with `required: true`; inside an object it names a sibling member |
| Studio | enforced on save: while the condition holds, an empty field refuses the publish or the Experience Setup save; `heps check` and installation report a placement that leaves it empty |
| Behaviour | the field is required only while the condition holds |

### default

| | |
|---|---|
| Data type | a value of the field's type |
| Required | settings: yes (except an `object` setting); inputs: not allowed |
| Behaviour | the value used until an editor or a preset sets another; an object setting's default is the object of its members' defaults |

```yaml
tone: { type: String, enum: [light, dark], default: light, label: Tone }
```

### examples

| | |
|---|---|
| Data type | a list of values of the field's type |
| Use | inputs only |
| Behaviour | fills the isolated component preview (`heps dev`), never a page and never content |

### enum

| | |
|---|---|
| Data type | a list of unique strings or numbers |
| Use | `String`, `Integer`, `Number`, and `list` items |
| Behaviour | the only allowed values; there is no `type: enum` |
| Studio | string values only, shown as a selection; a numeric `enum` is not offered yet (the component is then not offered in Studio) |

```yaml
autoplay: { type: String, enum: [off, muted], default: off, label: Autoplay }
```

### minLength / maxLength

| | |
|---|---|
| Data type | a non-negative integer (`0`, `40`, `500` …) |
| Invalid | `-1`, `null`, `.inf`, decimals |
| Default | none: **without `maxLength` there is no declared length limit** |
| Use | `String`, `Text` (contract) |
| Studio | `maxLength` on a `String` is shown while typing (*… must be at most 40 characters (46/40)*); `minLength` and `maxLength` on `String` and `Text` are enforced on save; nothing is cut off |

```yaml
buttonLabel: { type: String, maxLength: 40, label: Button text }
```

### pattern

| | |
|---|---|
| Data type | an ECMAScript regular expression, at most 200 characters |
| Use | `String` |
| Behaviour | the whole value must match; at most 256 characters; a pattern with a nested quantifier (for example `(a+)+`) is refused at `heps check` and installation; values over 1,000 characters are refused for a pattern |

### format

| | |
|---|---|
| Values | `date`, `date-time` |
| Use | `String` |
| Behaviour | `date-time` needs an explicit offset (`2026-12-01T10:00:00+01:00`) |

### minimum / maximum / multipleOf

| | |
|---|---|
| Data type | number; `multipleOf` greater than 0 |
| Use | `Integer`, `Number` |
| Behaviour | `multipleOf: 0.01` accepts `19.99` and rejects `19.995` (decimal-safe) |

### items / minItems / maxItems / uniqueItems

| | |
|---|---|
| Use | `list` only (`items` is required for a list and not allowed elsewhere) |
| `items` | the definition of one entry (any field definition, also a fragment use) |
| `minItems` / `maxItems` | number of entries; checked at `heps check`, installation and save |
| `uniqueItems` | `true`: no entry twice |

```yaml
tags: { type: list, items: { type: String, enum: [new, sale] }, maxItems: 3, uniqueItems: true }
```

### fields

| | |
|---|---|
| Use | `object` only (required there, not allowed elsewhere) |
| Behaviour | the members of the object; each member is a field definition; in settings every member needs a `default` and lists are not allowed |
| Studio | each member is its own field, named `object.member` (`cta.label`) in dialogs and policies |

```yaml
cta:
  type: object
  label: Call to action
  fields:
    label: { type: String, maxLength: 40, label: Link text }
    href: { type: URL, label: Link }
```

### visibleIf (object members)

| | |
|---|---|
| Data type | a [condition](#conditions) naming a **sibling member** of the same object |
| Use | members of an object (directly or from a fragment); not on top-level fields and not on a one-field fragment |
| Behaviour | the member is shown only while the condition holds; visibility never changes validity |

## What is checked

One value check runs at `heps check`, at installation and when an editor saves in Studio or Experience Setup:
the type, `enum`, `minLength` / `maxLength`, `pattern`, `minimum` / `maximum`, `multipleOf` (decimal-safe),
`format: date` / `date-time` (`date-time` needs an explicit offset, e.g. `+01:00` or `Z`), `URL` (the
[URL policy](#url-policy)), lists (`minItems`, `maxItems`, `uniqueItems`, each item), object members and
[rich text](#rich-text). A value that fails is reported with its path (`E_SCHEMA_INVALID`, rich text `E_ALLOWLIST`) and
the save is refused — the stored value stays. A `String` with `format: date-time` uses the date-and-time field; a list of
`enum` values has no Studio control yet.

## Conditions

`visibleIf` and `requiredIf` use one condition shape: `field` plus exactly one operator.

| Key | Meaning |
|---|---|
| `field` | the field the condition reads (inside an object: a sibling member) |
| `equals` | the value equals a string, number or boolean |
| `notEquals` | the value differs |
| `truthy: true` | the value is set and not empty / false |
| `falsy: true` | the value is empty or false |

```yaml
fields:
  mode: { type: String, enum: [link, none], label: Mode }
  href: { type: URL, required: false, label: Link, visibleIf: { field: mode, equals: link }, requiredIf: { field: mode, equals: link } }
```

## Fragments (`fragments.yaml`)

| Key | Meaning |
|---|---|
| `kind` | `inputs` (content, no defaults) or `settings` (presentation, with defaults) — required |
| `field` | one field definition: the field that uses it gets this type and these rules |
| `fields` | a group: the field that uses it becomes an `object` with these members |

A fragment has exactly one of `field` and `fields`. A **use** is written at a field:

| Key at the use | Meaning |
|---|---|
| `fragment` | the fragment id: an own one (`cta`), `<package>:<id>` of the same package, or `hub.video` / `hub.playback` |
| `label` | the label shown to the editor (required for a settings group) |
| `required` | inputs only: `false` makes the field optional; optionality is set only at the use |

| Rule | Diagnostic |
|---|---|
| unknown fragment, fragment of another package, `hub.*` not in the pinned catalog | `E_REF_UNRESOLVED` with the include chain |
| cycle | `E_SCHEMA_INVALID` ("fragment cycle") with the chain |
| inputs fragment in settings, or the reverse | `E_SCHEMA_INVALID` |
| more than 256 expanded fields in one component | `E_SCHEMA_INVALID` (size bound) |
| more than 50,000 expanded fields in one project | `E_SCHEMA_INVALID` (project bound) |

The HUB fragments:

| Fragment | Kind | Fields |
|---|---|---|
| `hub.video` | inputs | `asset` (`Asset<video>`, required), `poster` (`Asset<image>`, optional) |
| `hub.playback` | settings | `autoplay` (`off` / `muted`, default `off`), `muted` (default `true`, applies to click-to-play), `loop` (default `false`), `controls` (default `true`), `playsInline` (default `true`) |

An autoplaying video is always muted, whatever a view binds for `muted`.

## Dialog arrangements (`dialogs.yaml`)

Keyed by component id. An arrangement only groups and explains; it never changes fields, rules, defaults or rights.

| Key | Meaning |
|---|---|
| `groups` | the list of groups (at least one) |
| `groups[].label` | the group's title (required) |
| `groups[].help` | a help text under the title |
| `groups[].fields` | field references in order: a field name, a whole object (`cta`), a member (`cta.label`, `playback.autoplay`) or `styleVariant`; `preset` is allowed by the contract but not offered by the HUB editor yet (the component is then not offered in Studio) |
| `{ <field>: { help } }` | a field reference with its own help text |
| `{ <field>: { visibleIf } }` | shows the field only while the [condition](#conditions) holds |
| `{ <field>: { widget } }` | a named editor control — not offered by the HUB editor yet (the component is then not offered in Studio) |

A field that is not referenced appears after the groups. An unknown field is reported.

## Releases (`policies.yaml`)

Which fields an editor may change at a placement is decided in [Policies](/develop/policies). A release names a field,
a whole object (`cta`, all members) or one member (`cta.label`). The short form `{ all: true, except: [cta.label] }`
releases every field except the listed ones; a member in `except` keeps the object's other members released.

## Availability

From `@trueinnovation/heps-core` 0.10.0-preview.7 on, the core checks all files on this page and expands fragments;
from 0.10.0-preview.16 it checks a placement's values (and `requiredIf` from 0.10.0-preview.17).
Object settings, member conditions and the Studio behaviour described here need a HUB of the matching version.
