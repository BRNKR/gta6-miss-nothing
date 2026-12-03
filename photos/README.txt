Your screenshots go into this folder.

The exact file names are in PHOTO-LIST.txt, for example:

  mission-57.jpg   photo for the mission "The Missing Link"
  item-21.jpg      photo for the entry "Vanessas Growler"

Format: 16:9 landscape, ideally 1920 x 1080 px as JPG under 1 MB.
Maximum: 3840 x 2160 px and 5 MB per file. Allowed types: .jpg, .jpeg, .png, .webp.

The site loads a photo automatically once the file is here and the site has been
rebuilt (on GitHub: after uploading to the main branch). Without a photo the site
shows a placeholder tile.

Files with other names are skipped. The build log then says which ones.

Photos by other people
----------------------
Use a photo by someone else only with their written permission or under a licence that
allows it (for example a YouTube video under "Creative Commons Attribution"). Keep the
permission (email, message) outside this repository. Candidates: CANDIDATES.md.

Every such photo needs an entry in credits.json, keyed by the file name without extension:

  {
    "item-27": {
      "author": "DPJ (YouTube)",
      "url": "https://www.youtube.com/watch?v=5DseNL71Wro",
      "license": "CC BY 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/3.0/"
    },
    "mission-11": {
      "author": "VGC / Jordan Middler",
      "url": "https://www.videogameschronicle.com/guide/gta-6-coming-home-mission-walkthrough/",
      "note": "Permission by email, 4 Dec 2026"
    }
  }

  author       required, the name the author wants to be credited with
  url          required, link to the original (video, post, article)
  license      optional, e.g. "CC BY 3.0". Without it the site shows only the author's name and link.
  licenseUrl   optional, link to the licence text
  anything else (note, permission, ...) is for you only and never appears on the site

The site then marks the photo with *1, *2, ... and lists all credits at the bottom of every
page; the enlarged photo shows the credit below it. Photos without an entry count as your own.
If credits.json is broken, the build stops with a message saying what is wrong.

Sorting candidates
------------------
"npm run review" starts a local page (http://localhost:5180/) for the candidates in _review/:
"Löschen" and "Nur dieses behalten" delete files in _review/ for good (nothing outside it).
"credits.json fertigstellen" writes the final credit (e.g. "item-21") for every photo with exactly
one candidate left and drops the credits of deleted candidates. Check "author" afterwards: it is
the name shown on the site.

More than one photo per mission or entry
----------------------------------------
item-21.jpg is the tile; item-21-2.jpg, item-21-3.jpg, ... are added to a gallery that opens when the
photo is enlarged (arrows, arrow keys, swipe or a click on the left/right half). Credits work the same
way: "item-21-2" in credits.json.

"npm run review:sync" copies all candidates left in _review/ into this folder in that scheme (the first
candidate by name becomes the tile) and writes their credits. Run it again after more sorting: it only
replaces or deletes the files it created itself (listed in .review-sync.json) and never touches your own
photos. Everything in this folder is published with the next push, so push synced photos only once you
have permission for them.
