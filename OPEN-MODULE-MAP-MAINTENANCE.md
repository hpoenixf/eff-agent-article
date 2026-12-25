# Fundlix module map maintenance

The English and Chinese introduction pages embed a clickable SVG. Each module opens one distinct primary article; call-sites point to related reading without becoming additional modules. The text index has the same destinations. GitHub README embeds remain previews.

## Source and editorial boundaries

`data/fundlix/module-map.json` pins the exact formal Fundlix release commit, its complete module-status manifest and both raw SVG hashes. The manifest separately names its reviewed implementation commit. Neither is a production deployment or qualification receipt. The previous `data/open-etf-agent/module-map.json` and historical SVG paths remain untouched.

`data/fundlix/module-primary-reading.json` is the article library's editorial reading assignment, keyed by real module ID. Each module has one distinct live bilingual primary article with fixed source and test references. The generator matches cards by their invariant names when deriving the branded display SVG; it never modifies the byte-pinned release artwork. Call-site cards are not a separate denominator. `data/fundlix/module-editorial-extensions.json` records additional public domain modules not drawn in the corresponding release map. The two independent family ledger and life-planning articles use fixed code/test references and explicitly labeled site cards beside the original map. Do not present next-version development work as present formal release support. If a later upstream map adopts an editorial extension, reconcile its primary identity once rather than count it twice. Article navigation does not change earlier evidence records, and a source or test link does not claim that a new test ran.

## Existing release-maintainer handoff

1. Review the new fixed public release map, implementation pin, module/call-site inventory, current article identities and verification limits. Do not treat moving `main` as release evidence.
2. Update the independent release ledger and qualification snapshots through existing approved processes. A newer release need not create a freshly reviewed module map immediately, and an old map does not block that release. When the inventory actually changes, review primary assignments as part of the new map import.
3. Import the exact recorded release commit and run existing checks:

   ```sh
   node scripts/sync-open-module-map.mjs --import <40-character-formal-release-commit>
   node scripts/sync-open-module-map.mjs --check
   npm run check:catalog
   npm run docs:build
   ```

   The import preserves three fixed public files, regenerates two display SVGs and two marked topic blocks. Checks confirm exact article destinations and primary uniqueness. They do not infer module maturity or send model requests.
4. Review and sensitive-scan the diff, preserve concurrent changes and use the authorized sole publisher. Read back the actual remote ref/tree and retain native CI. Publish the site after all applicable checks pass.
5. If the personal blog also embeds a fixed article-source release, update its own approved source pin and verify both language pages and artwork using its existing `reader-release.mjs` workflow. Keep old URLs and frozen editions intact. State exact sampled browser coverage; a static href check is not a real click.

This is a reviewed cross-repository import and editorial boundary, not a new unattended publishing service. Future changes still follow the current authorization and STOP boundaries.

The canonical bilingual diagram surfaces are `fundlix.md` and `en/fundlix.md`; the prior `open-etf-agent.md` routes are compatibility notices preserving the original fragments, not second diagram sources.
