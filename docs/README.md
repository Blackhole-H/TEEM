# TEEM — project page

Static academic project page for **TEEM**, in the style of the [EventVLA](https://ganlin-yang.github.io/EventVLA.github.io/) page (Nerfies template).

Page order: Hero (title, authors, links) → Abstract → Method → Results → Task Videos → Citation.
Content is aligned with the TEEM paper: abstract, Sec. 3 method, and the LIBERO / RoboTwin-MeM result tables.

No build step. Plain HTML + CSS + a small JS file. Deploys directly to GitHub Pages.

```
docs/                          ← this folder is what GitHub Pages serves
├── index.html
├── .nojekyll                   ← keep it: stops Jekyll from touching the files
├── README.md                   ← this file
└── assets/
    ├── style.css
    ├── main.js
    ├── figs/
    │   ├── teem-overview.png  ← motivation / overview figure, cropped from teem_overview.pdf
    │   ├── teem-architecture.png ← architecture figure, cropped from teem_method.pdf
    │   ├── table-libero.png   ← Table 1 screenshotted from the paper
    │   └── table-robotwin.png ← Table 2 (incl. the Q/P/S ablation block)
    ├── overview.svg           ← unused: the Overview section was dropped
    └── videos/
        ├── libero10/          ← task0 … task9 (.mp4 + .jpg poster)
        ├── libero90/          ← task1, 3, 4, 5, 8, 21, 23, 45, 63, 64
        └── robotwin/          ← cover_blocks … pick_the_unhidden_block (8 clips, 640×480)
```

## Local preview

```bash
cd docs
python3 -m http.server 8000
# open http://localhost:8000
```

## Pulling the rollout clips

The clips are pulled from the two evaluation hosts by `fetch_videos.sh`. That script is
kept **outside this repository** (it carries lab-internal addresses that should not be
published); the local copy sits next to the repo at `../teem-scripts/fetch_videos.sh`.

It copies the clips into `assets/videos/`, transcodes to web-friendly H.264 (960 px wide,
20 fps, no audio) and extracts a `.jpg` poster for each:

```bash
../teem-scripts/fetch_videos.sh            # copy + transcode
../teem-scripts/fetch_videos.sh --raw      # copy only
../teem-scripts/fetch_videos.sh --force    # re-copy what is already there
../teem-scripts/fetch_videos.sh --scp      # one scp per clip instead of a tar stream
../teem-scripts/fetch_videos.sh --dry-run  # print the commands, touch nothing
```

It needs `ssh` access to both hosts — key or password, either works — plus `ffmpeg` for
the transcode (without it the originals are copied and the posters skipped).

The script streams **one tar per host** rather than one `scp` per file, so password auth
only prompts **twice** instead of twenty times. It skips clips already on disk, so re-running
after adding a task is cheap.

Clips are loaded lazily and only play while on screen; clicking one opens it full size.
A card whose `.mp4` is missing falls back to a neutral "clip pending" panel, so the layout
never breaks while the set is still being assembled.

The LIBERO renderer outputs **256×256** frames, so those two groups use square cards laid
out **5 × 2** (`.vgroup-square`; 3 columns under 860 px, 2 under 640 px). RoboTwin clips are
16:9 — leave the class off that group.

## Deploy to GitHub Pages

The page is the `docs/` folder of the `TEEM` repository, together with the code:

1. Create a **new empty public repo** named `TEEM` (`Blackhole-H/TEEM`) — no README, no
   `.gitignore`, no licence template, so the first push lands on a clean root.
2. Push the repository root (which contains `docs/`):

   ```bash
   cd TEEM
   git push -u origin main
   ```

3. Repo → **Settings → Pages** → Source: *Deploy from a branch* → Branch: `main` /
   `/docs` → Save.
4. Wait ~1 minute, then open `https://blackhole-h.github.io/TEEM/`.

All asset paths are **relative**, so the page works at that URL without any config change.

Editing the page later is just: change something under `docs/`, commit, push — Pages
rebuilds in about a minute.

## Content to replace before publishing

Search `index.html` for these markers.

| # | Where | What to change |
|---|-------|----------------|
| 1 | `<div class="btns">` | Three buttons: `Paper` / `Code` / `BibTeX`. `Paper` is a live link to `https://arxiv.org/abs/2611.37109`. `Code` is still a `<span class="btn btn-soon" aria-disabled="true">` with an `in the future` note — swap it for an `<a href="…">` and delete its `.btn-note` once the repo is public. |
| 2 | `.hero .authors` | Filled in: Bang Hu¹, Jiacheng Liu², Ping Chen¹, Fan Zhang¹, Wei Cao¹. |
| 3 | `.hero .affil` | ¹ Fudan University · ² Zhejiang University. Add a `† Corresponding author` line if you need one — there is no equal-contribution footnote because the work is single-author-led. |
| 4 | `#abstract` | No section title: three `.abs-points` bullets (plan by subtask/target, score at the active target, write into native policy memory), a `#absToggle` button that reveals the full three-paragraph abstract from the paper (`.abs-full`, `hidden` by default, toggled by `main.js`), then the paper's motivation figure as `assets/figs/teem-overview.png` (`.fig-abs`). If you edit the full text, keep the bullets and the full version consistent. |
| 5 | `#method` | Heading is `Plan by target. Sample evidence when it matters.`, then the intro paragraph, the architecture figure (`assets/figs/teem-architecture.png`, cropped out of `teem_method.pdf`, 2400 px wide), the formal setup sentence, three full-width `.mstep` cards (plan → score → write), then `#method`'s closing block: two `.crit` groups — Target importance (`Q`, `P`) and Target sparsity (`S`) — each with a short definition line and its `.score` rows. Keep the step order: plan decides the targets, sampling decides what is kept. A plan node may own several target regions but yields one record `z_k` per subtask; the cursor advances when the target set changes or after 100 stagnant steps. Re-crop the figure if the PDF changes. |
| 6 | `#results` | Summary table (LIBERO-Long-10 / Long-90 part / RoboTwin-MeM) plus the two paper tables as images in `assets/figs/`, laid out side by side in `.fig-pair`. Re-crop the screenshots if the paper tables change, and keep the 1136 : 1968 width ratio — the column widths follow it so both tables render at the same type size. |
| 7 | `#videos` | Titled "Simulation task results" — TEEM + MemoryVLA on LIBERO-Long and TEEM + EventVLA on RoboTwin-MeM, tagged in each `.vgroup-head`. Three groups, all wired to `assets/videos/…`, captioned `Task<id> <name>`. LIBERO-10 follows Table 1 order (`task0` = Soup … `task9` = Mug); LIBERO-90 follows its subset table order (`task1` = Bowl atop … `task64` = Stack R→L). RoboTwin-MeM is a 2 × 4 grid (`cover_blocks`, `press_button`, `put_back`, `reproduce_route`, `rearrange_blocks`, `find_seal_and_seal_stamp`, `pick_objects_in_order`, `pick_the_unhidden_block`), caption line 2 marks the seed. |
| 8 | `#citation` | Complete: author list and the arXiv id `2611.37109` are filled in, and the `url` field points at the abstract page. Update the `year` if the camera-ready version moves. |
| 9 | `<title>` + `<meta>` | Page title, description, `og:` tags (`og:url` and `og:image` included), `twitter:card`, and Google Scholar `citation_*` tags. `og:url` / `og:image` / `twitter:image` are absolute URLs built on `https://blackhole-h.github.io/TEEM/` — update all three if the Pages URL changes. |

The `.todo` class renders as grey dashed italic text, so nothing half-finished can slip through unnoticed. Delete the `.todo` spans once filled.

## Design notes

- Grid: 1000px content column, 1120px nav. Everything inside a section — headings, prose, tables, cards, figures — spans that one column, so a section has a single left and a single right edge. Do not re-introduce a narrower `max-width` on paragraphs: that caps the text short of the tables and makes each section look misaligned.
- Type: Inter (Google Fonts) with system fallback; `-apple-system` / PingFang for Chinese.
- Colour: `--accent: #0d6e62` (deep teal), `--amber: #a86200` for the "evidence event" highlights, `--ink: #14161a` on white / `--wash: #f7f8f7` for alternating sections.
- Interactions: sticky nav with scroll-spy, subtle scroll reveal, image/video lightbox, BibTeX copy button, hover-free muted clip playback. All respect `prefers-reduced-motion`.

## License / credit

Page layout inspired by [Nerfies](https://nerfies.github.io/). Feel free to keep the footer credit.
