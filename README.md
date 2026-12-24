# One Hour

**[Open the experience](https://learnermaker.github.io/tcs-xmas-newyear/)** (sound on, if you can)

[![A Christmas tree made of 173,820 points of light](share.jpg)](https://learnermaker.github.io/tcs-xmas-newyear/)

In the year to March 2026, 173,820 TCS volunteers gave over 9.4 million hours to their communities. It is a big number, and big numbers are easy to scroll past. So here it is as a Christmas tree with one light for each person.

Hold to gather the lights. Turn the tree. Look at it from above, where it becomes 107 growth rings, each about ten years of given time. Tap the water for a wish about 2027, then write someone's name in light.

There is also a [54-second film](one-hour.mp4) made from the same code.

The story behind it is in [this article](https://www.linkedin.com/pulse/173820-lights-how-i-made-christmas-tree-out-hours-jim-seelan-lo7vf).

## Who this is for

- **People who work with impact, CSR or people data** and want a figure from a report to be felt, not just read.
- **Developers and designers** curious about how far one HTML file can go, or about making film and music with code.

## Why an hour

People who use generative AI at work say it saves them [about two hours in a 40-hour week](https://www.stlouisfed.org/on-the-economy/2025/feb/impact-generative-ai-work-productivity) (US survey, November 2024). Separately, experiments found that giving time to others [makes people feel they have more of it](https://pubmed.ncbi.nlm.nih.gov/22972905/).

If AI hands us back two hours, giving one away seems like a good start.

## How it works

| File | What it does |
| --- | --- |
| `index.html` | The whole experience: WebGL, no libraries, no build step. Add `?film` for the film's layout. |
| `build/render.mjs` | Steps through the film one frame at a time in headless Chrome and pipes it to ffmpeg. |
| `build/music.py` | Turns "Auld Lang Syne" into sound with numpy. |

Every light has a home in each scene: snow, tree, rings, water, word. The graphics chip moves all 173,820 of them between those homes. The film uses the same drawing code, with each frame calculated from its time in seconds, so it renders the same way every time.

It was written with Claude Opus 5.6, which Anthropic [released on 21 December 2026](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6).

## Try it with your own number

1. In `index.html`, change `N` (one light per person), `YEARS` and `RINGS`. The ring count also appears as `107` in the shader and the slider.
2. Change the words in `LINES` (film), `view()` (interactive) and `WISHES`.
3. Open `index.html` in a browser. That is all the interactive version needs.
4. For the film, install Node 22 or later, Chrome, ffmpeg and Python with numpy, then run `python build/music.py` and `node build/render.mjs`.

## Sources

- Volunteering figures: TCS HOPE programme, [TCS Integrated Annual Report 2025-26](https://on.tcs.com/Annual-Report-2026). 1,073 years is 9.4 million hours divided by 8,760.
- 2027 trends: Gartner, as [reported by Network World](https://www.networkworld.com/article/4238030/gartners-top-tech-trends-for-2027-expand-and-constrain-ai-capabilities.html).
- Typeface: Anek Latin by Ek Type. Tune: traditional.

A personal project by a TCS employee. It is not an official TCS or Anthropic publication.

## Status and licence

Finished in December 2026. This repository is archived, so it won't change, but the site stays up and you are welcome to fork it.

The code is under the [MIT licence](LICENSE). The licence doesn't cover the TCS name or the trend names, which belong to their owners.
