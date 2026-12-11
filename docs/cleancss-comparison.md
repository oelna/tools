# CleanCSS feature comparison

Audited 2026-12-11 against https://www.cleancss.com/ and the tools registered in this fork. The homepage advertises 83 entries (including repeated links and related external sites). Related CleanCSS pages are grouped into one row; equivalence is functional, not a claim of identical output or feature sets.

| CleanCSS feature(s) | Existing or added tool |
| --- | --- |
| HTML/JS/CSS playground | New: HTML/CSS/JS Playground (no sharing or hosted snippets) |
| HTML color codes, HEX/RGB conversion both directions, color explorer | Color Converter, Color Wheel |
| CSS fonts | Font Compare (local/system fonts; no font catalogue service) |
| Online diff | Text Diff (compare; not necessarily identical merge UI) |
| Favicon and app icon generation | Favicon Generator |
| .htaccess generator | HTAccess Generator |
| Online image editor | Crop Image, Image Resizer, Image Color Inverter, Watermarker, Image Converter (partial; no unified editor) |
| Regex testing | Regex Tester |
| CSS sprite generation | New: CSS Sprite Generator |
| Epoch / Unix timestamps | Date Time Converter |
| Website speed test | Missing: requires target-site/network measurements; arbitrary cross-origin testing cannot be done reliably on Pages |
| CSV to JSON, TSV, XML | CSV to JSON, CSV to Data |
| JSON to CSV, TSV, XML | JSON to CSV, JSON to Data, JSON to XML |
| CSV to HTML, JSON to HTML, XML to HTML/CSV/TSV | New: Data Table Converter (flat records; nested JSON values serialized as JSON) |
| XML to JSON | XML to JSON |
| All binary/octal/decimal/hex number pairs, binary converter | Integer Base Converter |
| Binary/hex to string and string to binary/hex | Text to Binary, Hex Converter |
| Unit and data size converters | Many Units Converter, Data Storage Unit Converter |
| General file conversion | Image Converter, HEIC Converter, GIF to MP4, PDF and other individual tools (partial) |
| HTML entity escape/unescape | HTML Entities |
| Strip HTML tags | Extract Text from HTML |
| XML entity escape/unescape, strip XML tags | New: XML Text Utilities |
| Word counter | Text Statistics |
| Base64 decode/encode | Base64 String Converter |
| MD5, SHA-1, SHA-256, SHA-512 | Hash Text |
| URL encode/decode | URL Encoder |
| CSS formatter/minifier, JavaScript formatter/minifier | CSS/JS Prettify & Minify, CSS Prettifier, JavaScript Prettifier (existing minifier is heuristic) |
| HTML formatter | HTML Prettifier |
| JavaScript obfuscator | JavaScript Obfuscator |
| JSON formatter, editor, validator, minifier | JSON Viewer, JSON Editor, JSON Linter, JSON Minify |
| SQL formatter | SQL Prettify |
| XML formatter | XML Formatter |
| Go, Perl, PHP, Python, Ruby formatters | Missing: defer until suitable language-aware formatters are available; regex formatting risks changing semantics |
| Email validator | New: Email Address Validator (syntax only; mailbox existence verification remains missing) |
| Default router settings | Missing: curated and maintained model database required |
| User manuals | Missing: searchable document catalogue required |
| My IP | My IP |
| Is It Up Or Down | HTTPS Tester and URL Redirection Checker partially cover reachability, but use a companion network service; no independent public outage monitor |
| Keyword Tool (SEO) | Missing: keyword suggestions can be generated locally, but real search volume and CPC require an external data source |

Additional related Dan’s Tools utilities, not separate entries on the CleanCSS homepage: permissions calculator (Chmod Calculator), MAC address search (MAC Address Lookup).

## Initial implementation limitations

- Playground is local, manually run, and uses an opaque-origin sandbox and CSP; only run trusted code, as navigation and resource exhaustion cannot be fully prevented. No sharing, persistence, console capture or external library imports.
- Sprite generation uses original image dimensions, row packing and a bounded canvas. No optimization, trimming or multi-resolution export.
- XML table input requires repeated flat elements under one root; attributes on rows become columns; DTDs are rejected. CSV uses comma separators and a header. HTML output escapes data. CSV/TSV output preserves values; avoid opening untrusted formula-like cells in spreadsheet software.
- XML entity operations support predefined and numeric XML entities; custom DTD entities are not expanded. Tag removal requires well-formed XML.
- Email syntax checks conventional ASCII dot-atom addresses; no DNS, SMTP, quoted local parts, address literals or Unicode mailbox verification.
- Existing upstream UI, translations, runtime filters and deployment configuration are unchanged. New tools include English metadata and initial English interface labels.
