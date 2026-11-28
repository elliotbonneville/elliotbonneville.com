---
title: A $715 Painting
date: 2026-11-28
description: I spent $715 of Fable 5.2 getting Claude Code to paint one picture, with no image model anywhere in it. 350 iterations over two days.
---

<style>
/* The post's pictures, framed in the scribe's own inks.
   On the sheet: each plate sits directly on the vellum inside a hand-ruled double border —
   iron-gall outer frame with shaded penman's corner curls and vermilion berries, and a fine
   vermilion inner hairline echoing the illuminated initial (plates.js draws the penwork in
   multiply blend so the vellum grain and ruled lines show through). The caption under it is
   an ordinary line of the post, so the pen writes it, and its plate number opens the viewer.
   On the desk (plates.js turns this on when the window leaves room beside the sheet): the
   wood studies come off the sheet onto the mahogany as loose laid-rag folio sheets ruled in
   the same iron-gall and vermilion inks, shaded under the room's upper-left lamp. */
.raw:has(> figure.pl) { position: relative; padding: 0; margin-bottom: 14px; }
/* ---- the plate on the sheet (ink directly on the vellum) ---------------------------------- */
figure.pl {
  position: relative;
  margin: 0;
  padding: 13px;
  background: transparent;
  scroll-margin-top: 80px;
}
.pl-rule {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: visible;
  mix-blend-mode: multiply;
  z-index: 2;
}
.pl .row { position: relative; z-index: 1; display: grid; gap: 13px; grid-template-columns: 1fr; }
.pl.two .row, .pl.four .row { grid-template-columns: 1fr 1fr; }
.pl.three .row { grid-template-columns: 1fr 1fr 1fr; gap: 11px; }
.pl a { display: block; line-height: 0; cursor: zoom-in; }
.pl a:focus-visible { outline: 2px solid var(--indigo); outline-offset: 5px; }
.pl img, .pl video {
  display: block;
  width: 100%;
  height: auto;
  max-width: 100%;
  background: #2b211a;
  box-shadow: 0 0 0 .5px rgba(43, 33, 26, .28), 0 1px 4px rgba(48, 34, 20, .12);
  /* clean double-rule fallback before plates.js draws the hand-inked border */
  outline: 1px solid rgba(43, 33, 26, .48);
  outline-offset: 3px;
  transition: filter .18s ease-out;
}
figure.pl.pl-inked img, figure.pl.pl-inked video { outline: none; }
.pl a:hover img { filter: contrast(1.03) brightness(1.02); }
.pl-num { display: none; }
/* the caption the pen writes under the plate: a smaller hand, set close beneath it */
.raw:has(> figure.pl) + p { font-size: .8em; line-height: 24px; margin-top: -2px; }
@media (max-width: 560px) {
  figure.pl { padding: 10px; }
  .pl .row { gap: 10px; }
  .pl.three .row { grid-template-columns: 1fr; }
}
/* ---- loose inked folio plates on the mahogany desk ---------------------------------------- */
.raw:has(> figure.pl.loose) { position: static; margin: 0; padding: 0; height: 0; }
.raw:has(> figure.pl.loose) + p { margin-top: 0; }
figure.pl.loose {
  position: absolute;
  z-index: 2;
  margin: 0;
  padding: 18px 18px 40px;
  border-radius: 1px;
  background-color: #d8cab0;
  background-image: var(--pl-grain, none), linear-gradient(154deg, #e1d4ba 0%, #d7c9ad 54%, #c9b999 100%);
  background-size: 192px 192px, 100% 100%;
  transform: rotate(var(--tilt, 0deg));
  box-shadow:
    inset 0 0 18px rgba(84, 58, 32, .10),
    inset 0 1px 0 rgba(255, 249, 234, .38),
    inset 1px 0 0 rgba(255, 249, 234, .24),
    inset 0 -1px 0 rgba(48, 32, 18, .28),
    inset -1px 0 0 rgba(48, 32, 18, .22),
    0 1px 2px rgba(6, 3, 1, .64),
    4px 8px 16px rgba(6, 3, 1, .50),
    11px 20px 36px rgba(5, 2, 1, .34);
  transition: transform .22s ease-out, box-shadow .22s ease-out;
}
figure.pl.loose.four { padding: 15px 15px 36px; }
/* lamp falloff across the desk: left sits nearer the upper-left lamp; right sits deeper in shadow */
figure.pl.loose::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 4;
  mix-blend-mode: multiply;
  background: linear-gradient(132deg, rgba(255, 250, 240, .02) 0%, rgba(208, 182, 158, .22) 100%);
  transition: opacity .22s ease-out;
}
figure.pl.loose[data-side="r"]::after {
  background: linear-gradient(126deg, rgba(210, 184, 160, .30) 0%, rgba(174, 144, 122, .48) 100%);
}
figure.pl.loose:hover, figure.pl.loose.pl-hl {
  transform: rotate(var(--tilt, 0deg)) translateY(-3px);
  box-shadow:
    inset 0 0 18px rgba(84, 58, 32, .08),
    inset 0 1px 0 rgba(255, 249, 234, .44),
    inset 1px 0 0 rgba(255, 249, 234, .28),
    inset 0 -1px 0 rgba(48, 32, 18, .28),
    inset -1px 0 0 rgba(48, 32, 18, .22),
    0 2px 3px rgba(6, 3, 1, .62),
    6px 12px 22px rgba(6, 3, 1, .50),
    15px 26px 46px rgba(5, 2, 1, .34);
}
figure.pl.loose:hover::after, figure.pl.loose.pl-hl::after { opacity: .72; }
.pl.loose .row { grid-template-columns: 1fr; gap: 13px; }
.pl.loose.four .row { grid-template-columns: 1fr 1fr; gap: 11px; }
figure.pl.loose .pl-num {
  display: block;
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: 12px;
  z-index: 3;
  text-align: center;
  font: 400 14px/1 "Stonebrook Roman", Georgia, serif;
  letter-spacing: .09em;
  color: #8f2d1c;
  opacity: .88;
  mix-blend-mode: multiply;
  pointer-events: none;
}
figure.pl.loose.four .pl-num { bottom: 10px; font-size: 13.5px; }
@media (prefers-reduced-motion: reduce) {
  figure.pl.loose, figure.pl.loose::after, .pl img, .pl video { transition: none; }
}
/* ---- the picture itself, under the title: all of it on the first screen ---- */
figure.pl.hero { width: min(100%, max(246px, calc((100vh - 380px) * .75 + 26px))); margin: 0 auto; }
/* (what follows it is the post's opening paragraph, not a caption) */
.raw:has(> figure.pl.hero) { margin-bottom: 22px; }
.raw:has(> figure.pl.hero) + p { font-size: inherit; line-height: inherit; margin-top: 0; }
</style>

<figure class="pl hero" id="the-picture"><div class="row"><a href="media/joseph-full.jpg" data-w="1800" data-h="2400"><img src="media/joseph.jpg" width="1000" height="1333" alt="The Chaste Heart of Joseph: a red heart with a fire rising from its neck and a wreath of white lilies round it, between two tall sheaves of lilies tied with a powder-blue bow, on a gold ground inside a blue border." loading="eager" decoding="async" fetchpriority="high"></a></div></figure>

This picture cost about $715. That's what the Fable 5.2 tokens come to at API list prices, for the two sittings it took Claude Code to paint it, with ten painter agents and 350 saved iterations.

There's no image model anywhere in it. Every version is a Python program that puts brush strokes onto a simulated sheet one at a time, and I didn't write a line of the Python.

<figure class="pl" id="plate-i" data-plate="I"><div class="row" style="max-width:460px;margin:0 auto"><video src="media/the-making.mp4" poster="media/the-making-poster.jpg" width="720" height="900" controls playsinline preload="none" aria-label="The making of the picture: the first attempt painted stroke by stroke, then every iteration and the note that caused it, ending on the finished heart"></video></div></figure>

[Plate I.](#plate-i) *The whole thing in a minute and a half: every note I sent, every iteration that followed, and the running cost. The music is Gregorian chant sung by The Tudor Consort (CC BY 3.0). There's more in the [thread on X](https://x.com/elliotbnvl/status/2126762428503388566).*

## What it cost

Ten painter agents account for $539 of the $715, and the agent directing them for the other $176. Together they wrote 5.7 million output tokens, more than half of them thinking, and reread 775 million tokens of their own context from cache.

Nearly all of it went on the first day. That Friday afternoon five agents were each writing a painter from scratch at the same time, then five more were reworking the winner, and the bill stood at $634 when I stopped at half past six. The whole of Saturday, which is when the picture started looking like something a person made, added $81.

<figure class="pl" id="plate-ii" data-plate="II"><div class="row"><a href="media/cost-full.jpg" data-w="2400" data-h="1350"><img src="media/cost.jpg" width="1400" height="788" alt="A chart of cumulative cost over two sittings: a steep climb to $634 on Friday afternoon, then a nearly flat line through Saturday to $715. Tick marks under the axis show when each of my notes was sent, and two circles mark where the usage limit was hit." loading="lazy" decoding="async"></a></div></figure>

[Plate II.](#plate-ii) *Cost over the two sittings, with my notes marked along the bottom.*

Those are API prices. I'm on a subscription, so what I paid was the plan plus resets: I hit the Fable limit twice, once on Friday and then the weekly one on Saturday, and reset both times to keep going.

## How it's painted

The strokes taper, carry two tones, streak, and run out of paint as they go. The lilies are small 3D surfaces, so each trumpet faces its own way, and then they're painted over in washes and strokes like everything else. The very first picture is about 2,500 strokes.

It's a Chaste Heart of Joseph. We'd found prints of the Immaculate Heart of Mary and the Sacred Heart of Jesus for one wall, and wanted a third to match before we bought them.

<figure class="pl three" id="plate-iii" data-plate="III"><div class="row"><a href="media/mary-full.jpg" data-w="950" data-h="1356"><img src="media/mary.jpg" width="950" height="1356" alt="The Immaculate Heart of Mary print: a red heart ringed with roses and pierced by swords, in a pink oval on a green ground, inside a dark border of painted flowers." loading="lazy" decoding="async"></a><a href="media/jesus-full.jpg" data-w="867" data-h="1159"><img src="media/jesus.jpg" width="867" height="1159" alt="The Sacred Heart of Jesus chromolithograph: a dark red heart in a crown of thorns with a cross in its flames, gold rays, lilies and wheat on either side, a garland of roses and a caption below." loading="lazy" decoding="async"></a><a href="media/joseph-full.jpg" data-w="1800" data-h="2400"><img src="media/joseph.jpg" width="1000" height="1333" alt="The Chaste Heart of Joseph as it stands: a red heart with a fire rising from its neck and a wreath of white lilies round it, between two tall sheaves of lilies tied with a powder-blue bow, on a gold ground inside a blue border." loading="lazy" decoding="async"></a></div></figure>

[Plate III.](#plate-iii) *The two prints we found (a modern painting, and a chromolithograph by P. A. Kemper of Dayton, Ohio), and the third heart as it stands now.*

## Five painters

The first picture was loose gouache, and it was wrong. It looked sloppy where the prints look deliberate, and modern where they look old. The second went flat and outlined and heavily aged, which was further off still.

<figure class="pl four" id="plate-iv" data-plate="IV"><div class="row"><a href="media/try-1-full.jpg" data-w="1500" data-h="2001"><img src="media/try-1.jpg" width="700" height="934" alt="The first try in twilight blue: a small flaming heart inside an oval wreath of leaves and white flowers, on loosely brushed dark blue." loading="lazy" decoding="async"></a><a href="media/try-2-full.jpg" data-w="1500" data-h="2001"><img src="media/try-2.jpg" width="700" height="934" alt="The first try in saffron: the same wreath on brushed golden yellow with a purple border." loading="lazy" decoding="async"></a><a href="media/try-3-full.jpg" data-w="1500" data-h="2001"><img src="media/try-3.jpg" width="700" height="934" alt="The second try in antique blue: flat white lilies round a flat red heart on a dusty blue ground, with a blackletter banner." loading="lazy" decoding="async"></a><a href="media/try-4-full.jpg" data-w="1500" data-h="2001"><img src="media/try-4.jpg" width="700" height="934" alt="The second try in rosewood: the same design on a faded rose-brown ground." loading="lazy" decoding="async"></a></div></figure>

[Plate IV.](#plate-iv) *The first two tries, two colourways of each.*

So I asked for something else. Look at the two prints, work out what they have in common, and start again from scratch five different ways, with different layouts and different styles. Claude Code sent out five Fable agents. Each one wrote its own painter, between 2,000 and 3,200 lines of Python, and ran its own loop of rendering, looking and fixing before anything came back to me.

<figure class="pl" id="plate-v" data-plate="V"><div class="row"><a href="media/five-full.jpg" data-w="2400" data-h="1350"><img src="media/five.jpg" width="1400" height="788" alt="Five pictures side by side: a chromolithograph-style heart in sprays of lilies, a folk-painted medallion with a dark border, an arched shrine in terracotta and rose, a lily sheaf on pale yellow, and a lace holy card in blue and white." loading="lazy" decoding="async"></a></div></figure>

[Plate V.](#plate-v) *The five as they first came back: chromolitho sprays, folk medallion, arched shrine, lily sheaf, lace card.*

## Taste

Most of my notes from there on were small. One painter's lettering had vertical streaks running across the letters, which made no sense for a brush, so every texture since then follows the way a brush would move over that shape. Joseph's staff stood behind the heart in the lily sheaf and made it look like it was mounted on a rod, so it went. The grounds kept drifting toward beige, and we like colour.

Every round went onto one page with a slider through all the iterations, and I sent it to my wife.

One note was closer to theology than taste. The three hearts have to hang at the same height, because a heart set higher than the others looks more glorified. Mary's heart is centred 47.3% of the way down her picture and Jesus's at 48.7%. Joseph's is at 47.7%.

<figure class="pl" id="plate-vi" data-plate="VI"><div class="row"><a href="media/level-full.jpg" data-w="2400" data-h="1350"><img src="media/level.jpg" width="1400" height="788" alt="The three pictures side by side with a dashed gold line running through the centres of all three hearts." loading="lazy" decoding="async"></a></div></figure>

[Plate VI.](#plate-vi) *Level.*

We chose the lily sheaf. We liked it, and we wanted to love it, so it got five variations, each changing one idea. The lush bouquet won. It got fuller, lost its pink and blue flowers, and grew three much richer siblings (an illuminated page, a thousand flowers, gold filigree) that we ended up setting aside.

<figure class="pl" id="plate-vii" data-plate="VII"><div class="row"><a href="media/variations-full.jpg" data-w="2400" data-h="1350"><img src="media/variations.jpg" width="1400" height="788" alt="Five variations of the lily sheaf: deeper and richer, on a blue ground, with a painted border, as a lush bouquet (marked as picked), and with a crown and cross." loading="lazy" decoding="async"></a></div></figure>

[Plate VII.](#plate-vii) *The lily sheaf, five ways.*

My wife wasn't sold on the powder blue. Claude repainted the ribbon and border four ways at the same lightness, checking each colour in Lab so it wouldn't fight the gold, the leaves or the red. We chose Iris. The next afternoon I looked at the finished picture in Iris and asked for the powder blue back.

<figure class="pl" id="plate-viii" data-plate="VIII"><div class="row"><a href="media/blue-full.jpg" data-w="2400" data-h="1350"><img src="media/blue.jpg" width="1400" height="788" alt="The same picture five times with the ribbon and border in powder blue, sapphire, iris, amethyst and orchid." loading="lazy" decoding="async"></a></div></figure>

[Plate VIII.](#plate-viii) *Powder blue, sapphire, Iris, amethyst, orchid. Powder blue won in the end.*

## More human

Then the actual problem. People kept picking it out as AI art, so I asked for it to look far more human, and old.

What came back wasn't a filter. The finish is three passes over the painting. A grade takes pure whites toward cream. A hand pass wobbles the ruled lines, lays hatching that follows the form, varies how loaded the brush is, mottles the washes and adds tooth from the paper. Light ageing comes last, and it's kept off the heart and the fire.

<figure class="pl four" id="plate-ix" data-plate="IX"><div class="row"><a href="media/bow-before-full.jpg" data-w="700" data-h="600"><img src="media/bow-before.jpg" width="700" height="600" alt="The blue bow straight out of the painter: smooth, even colour with crisp edges." loading="lazy" decoding="async"></a><a href="media/bow-after-full.jpg" data-w="700" data-h="600"><img src="media/bow-after.jpg" width="700" height="600" alt="The same bow after the finish: visible brushstrokes along each loop, softer edges, a mottled gold ground." loading="lazy" decoding="async"></a><a href="media/corner-before-full.jpg" data-w="700" data-h="700"><img src="media/corner-before.jpg" width="700" height="700" alt="The top-left corner of the border straight out of the painter: crisp blue band with white flowers and a gold scroll." loading="lazy" decoding="async"></a><a href="media/corner-after-full.jpg" data-w="700" data-h="700"><img src="media/corner-after.jpg" width="700" height="700" alt="The same corner after the finish: hatching in the blue, slightly softened edges, a warmer and more uneven ground." loading="lazy" decoding="async"></a></div></figure>

[Plate IX.](#plate-ix) *The bow and a corner of the border, straight out of the painter and after the finish.*

The hand pass also moved the drawing itself around, and I pulled that back three times: less wobble at the sides, then the whole picture steadied by about 80%, then more. The brushwork and the paper were what I liked. The lines could stay where they were drawn.

## The heart

The heart took the most rounds. Its first brushstrokes were too bold and separate, and I asked for them to be blended the way a painter would blend them, not smoothed digitally. It simulated a bristle brush drawn across the strokes and then along them, each bristle laying down paint and picking up whatever it crossed. They were still streaks, and I asked for the streaks to go.

Then four ways to paint it: soft, more realistic, flat and folk, glowing from inside. I took the realistic one. Then the shape was too classic and too perfect, so three lopsided outlines with everything else identical to the pixel. I picked the leaning one, reversed, on one condition: it couldn't look like a heart sitting in front of a pipe.

In both prints the neck grows out of the heart. Ours was a tube standing in front of it. Now the heart and its neck share one outline, which is inflated into one rounded form by solving a Poisson equation over it, and lit as one thing.

<figure class="pl two" id="plate-x" data-plate="X"><div class="row"><a href="media/neck-before-full.jpg" data-w="1280" data-h="1240"><img src="media/neck-before.jpg" width="700" height="678" alt="The heart before: a separate red tube with a lip stands in front of the cleft between the two lobes." loading="lazy" decoding="async"></a><a href="media/neck-after-full.jpg" data-w="1280" data-h="1240"><img src="media/neck-after.jpg" width="700" height="678" alt="The heart after: the neck rises out of the heart&#x27;s shoulders as one rounded form, with the fire coming from its mouth." loading="lazy" decoding="async"></a></div></figure>

[Plate X.](#plate-x) *The neck, before and after.*

The last round was the fire, which now rises only from the neck, redrawn three ways. A thin cross on an M stands in the middle of the flames, which part round it. The first version sat on top like a hat. The lilies on the heart became a wreath that goes round it and behind it, where before they stuck far out to the sides.

Somewhere in there I also asked for an editor, and got a local web page with 61 controls (the height of the fire, how many flowers, how soft the edges are) so we can change things ourselves.

<figure class="pl" id="plate-xi" data-plate="XI"><div class="row"><video src="media/brushwork.mp4" poster="media/brushwork-poster.jpg" width="1280" height="720" controls playsinline preload="none" aria-label="A slow pan over the finished picture at print size: the heart and fire, the lilies, the bow and the lettering on the ribbon"></video></div></figure>

[Plate XI.](#plate-xi) *At print size, 3600 by 4800.*

## Where it stands

We haven't picked the fire.

<figure class="pl three" id="plate-xii" data-plate="XII"><div class="row"><a href="media/fire-upright-full.jpg" data-w="1800" data-h="2400"><img src="media/fire-upright.jpg" width="700" height="933" alt="The finished picture with an upright fire rising straight from the heart&#x27;s neck." loading="lazy" decoding="async"></a><a href="media/fire-crown-full.jpg" data-w="1800" data-h="2400"><img src="media/fire-crown.jpg" width="700" height="933" alt="The finished picture with a crown-shaped fire spreading out to both sides." loading="lazy" decoding="async"></a><a href="media/fire-swept-full.jpg" data-w="1800" data-h="2400"><img src="media/fire-swept.jpg" width="700" height="933" alt="The finished picture with a fire swept to one side like a flame in a draught." loading="lazy" decoding="async"></a></div></figure>

[Plate XII.](#plate-xii) *Upright, crown and swept. Each also exists with the cross.*

## Effort

I have a theory about why it read as AI art at first. I'm not sure it's right.

Art is a record of human effort and human taste. The more effort you put into something, the more human it is, whatever tools you used, because more of it reflects who you are. That's the difference between AI art and real art. It's also the difference between photos and real art, and between painting and real art. Somebody mixed mud and painted it onto the wall of a cave. Somebody else scraped a calfskin into vellum and lettered a psalter on it. Neither is art because of the mud or the calfskin.

By that measure the first picture was AI art in the bad sense, and the tools had nothing to do with it. There wasn't much of me in it yet.

The finished one is AI-made in every literal sense. Claude wrote all the code, and the agents checked their own work hundreds of times before I saw any of it. What's mine is the notes, each one somebody looking at the last version and saying what was wrong with it: too sloppy, a heart on a rod, too much wobble, a cross worn like a hat. The chart of the money has the same shape. Friday took $634 of computing. Saturday, the day that went on making it look like a person painted it, took $81.

<figure class="pl" id="plate-xiii" data-plate="XIII"><div class="row"><a href="media/every-full.jpg" data-w="2400" data-h="1350"><img src="media/every.jpg" width="1400" height="788" alt="A grid of about a hundred small pictures in rows, every step of the painting in order, from the first blue gouache attempt to the finished gold and blue heart." loading="lazy" decoding="async"></a></div></figure>

[Plate XIII.](#plate-xiii) *Every step, in order.*

There's a [thread on X](https://x.com/elliotbnvl/status/2126762428503388566) with the videos and more of the steps. I'm [elliotbnvl](https://x.com/elliotbnvl) there.

*All 350 are laid out below. Pick a print or drag through them. The loupe works on the prints, and on the desk.*

<div class="jx" id="explore" data-base="media/explore/" hidden></div>

<script src="media/viewer.js" defer></script><script src="media/plates.js" defer></script><script src="media/explorer.js" defer></script>
