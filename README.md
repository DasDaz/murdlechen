# Murdlechen

A tiny Murdle-style Christmas mystery — *The Purloined Present*. Single page (`index.html`), no build step, mobile-first.
Solving it reveals a button to the gift voucher.

## Set the voucher link

```sh
node tools/encrypt.mjs "https://link-to-the-voucher"
```

The link is encrypted (AES-GCM, key derived from the correct accusation), so it isn't readable in the page source.
Run it again whenever the link changes.

## Host it (GitHub Pages)

Settings → Pages → Deploy from branch → `main` / root.
The game is then at `https://dasdaz.github.io/murdlechen/` — that's the URL for the NFC tag.
It needs HTTPS (Pages provides it) because decryption uses Web Crypto.

## Editing text

Everything (names, story, clues, hints, letter) is in the `CONFIG` block at the top of the script in `index.html`.
If you change clues, run `node tools/verify.mjs` (after updating its rules) to make sure there's still exactly one solution.

Progress is saved in the browser. To test from scratch again, open the page in a private tab.

<details><summary>Solution (spoiler)</summary>

Tía Tió, with the stocking, under the tree.
Caganer – nutcracker – balcony · Glühwein – candy cane – kitchen · Mistletoe – wrapping paper – chimney.
</details>
