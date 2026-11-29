---
title: Rendering A Profile Banner On Four GPUs
date: 2026-11-29
description: Thirteen procedural Blender scenes, one memory test and a fluid solver, with how each was built, how long it took to render and what it cost.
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
/* ---- the picture under the title ---- */
figure.pl.hero { margin: 0 auto; }
/* (what follows it is the post's opening paragraph, not a caption) */
.raw:has(> figure.pl.hero) { margin-bottom: 22px; }
.raw:has(> figure.pl.hero) + p { font-size: inherit; line-height: inherit; margin-top: 0; }
</style>

<figure class="pl hero" id="the-picture"><div class="row"><a href="media/obsidian-silicon-ultra-hopper-full.jpg" data-w="2400" data-h="800"><img src="media/obsidian-silicon-ultra-hopper.jpg" width="1400" height="467" alt="Obsidian Silicon: Hopper Lattice. 5,492 hopper crystals (380 epitaxial), 260,780 fins." loading="eager" decoding="async" fetchpriority="high"></a></div></figure>

I'm experimenting with generating a profile banner using my GPUs. So far that's one session of eight and a half hours with Claude Code, which comes to about $115 of Fable 5.2 at API list prices and 24 cents of electricity. I'm on a subscription, so the $115 isn't what I paid.

Nothing here comes from an image model. Each picture is either a Python script that builds a scene in Blender, with no models, textures or photographs brought in, and renders it with Cycles, or a frame from a fluid solver and light tracer written for this. Claude Code ran all of it, and I didn't write a line of the code.

The rest of this post is how each picture was built and how long it took to render. There's a [thread on X](https://x.com/elliotbnvl/status/2127129092243796414) with the short version.

## The setup

- Four NVIDIA RTX PRO 6000 Blackwell Max-Q cards, 96 GB each.
- A Threadripper PRO 9985WX with 64 cores and 376 GiB of RAM.
- Blender 5.0.1 and Cycles, on the OptiX backend.
- Output at 3000 by 1000, plus a 1500 by 500 copy for upload.
- All of it driven from a MacBook Air over SSH.

The cards also serve a language model, which keeps about 90 GiB of each one, so everything except Crucible had to fit in the 6 to 7 GiB left over. A Cycles process takes 3.4 to 5.2 GiB per card whatever the scene, most of it for its path-state pool.

## The pipeline

Scenes are generated in numpy and handed to Blender as Geometry Nodes instances, curves or point clouds, so a million objects cost very little memory. Every frame renders to a 32-bit linear EXR. The grade happens afterwards in numpy (auto exposure, bloom, halation, an AgX tone map, film grain, and a fade to black at the edges and under the avatar for X's dark mode), so a look can be changed in a few seconds without touching the GPUs.

There are three qualities.

- Draft: 1500 by 500 at 160 samples per pixel. Four different jobs run at once, one per card, and a round takes 10 to 40 seconds.
- Hero: 3000 by 1000 at 1,024 samples per pixel, denoised, with all four cards on one frame. 18 to 90 seconds.
- Ultra: 3000 by 1000 at 4,096 samples per pixel. 20 seconds to 4 minutes.

An ultra frame runs as one Blender process per card. Each renders full-frame passes with its own seeds, and a last step averages them.

Cycles renders in RGB, so dispersion in the glass scenes is done by rendering the frame once per wavelength band, with the glass's index of refraction set from Cauchy's equation, and recombining the twelve bands through the CIE colour-matching functions. The sample budget is split across the bands, so it costs nothing extra.

Power, load, memory and temperature are sampled from `nvidia-smi` twice a second during every render and written beside the picture. That's where the energy figures below come from.

## The first set

<figure class="pl two" id="plate-i" data-plate="I"><div class="row"><a href="media/obsidian-silicon-draft-hopper-full.jpg" data-w="1500" data-h="500"><img src="media/obsidian-silicon-draft-hopper.jpg" width="1400" height="467" alt="Obsidian Silicon: Hopper Lattice. 5,492 hopper crystals (380 epitaxial), 260,780 fins." loading="lazy" decoding="async"></a><a href="media/obsidian-silicon-hero-hopper-full.jpg" data-w="2400" data-h="800"><img src="media/obsidian-silicon-hero-hopper.jpg" width="1400" height="467" alt="Obsidian Silicon: Hopper Lattice. 5,492 hopper crystals (380 epitaxial), 260,780 fins." loading="lazy" decoding="async"></a></div></figure>

[Plate I.](#plate-i) *Silicon as a crystal, as a draft and at 1,024 samples. The final is at the top of the post. Hopper crystals form when a crystal's edges grow faster than its faces, which leaves a stepped funnel. Here 5,492 of them are built from 260,780 fins (instanced chamfered boxes) and packed largest first so they intergrow, with about 860,000 frost cubes on the rims: 1.1 million instances and 49 million triangles. The glow in the funnels is gold reflecting gold over 20 bounces, with no emitter. The final is 8,192 samples per pixel in 8 passes, denoised. 93 seconds on four cards, 23.6 Wh.*

<figure class="pl" id="plate-ii" data-plate="II"><div class="row"><a href="media/nocturne-cymatics-ultra-plate-full.jpg" data-w="2400" data-h="800"><img src="media/nocturne-cymatics-ultra-plate.jpg" width="1400" height="467" alt="Nocturne Cymatics: Standing Wave. 4,000,000 grains on the nodal lines of modes (24,3)+(9,8)." loading="lazy" decoding="async"></a></div></figure>

[Plate II.](#plate-ii) *A Chladni figure: sand gathering on the lines where a ringing plate doesn't move. Two pairs of degenerate plate modes are superposed and their mix drifts across the plate. Four million faceted grains are rejection-sampled onto the nodal lines, using the mode's value divided by its slope as the distance to a line. 80 million triangles. 4,096 samples per pixel, no denoiser. 39 seconds on four cards, 10.0 Wh.*

<figure class="pl two" id="plate-iii" data-plate="III"><div class="row"><a href="media/fluted-spectra-ultra-pane-full.jpg" data-w="2400" data-h="800"><img src="media/fluted-spectra-ultra-pane.jpg" width="1400" height="467" alt="Fluted Spectra: Caustic Web. 12 wavelength bands (Cauchy dispersion), MNEE refractive caustics through a 3,639,996-triangle hand-cast pane." loading="lazy" decoding="async"></a><a href="media/fluted-spectra-ultra-rods-full.jpg" data-w="2400" data-h="800"><img src="media/fluted-spectra-ultra-rods.jpg" width="1400" height="467" alt="Fluted Spectra: Smoked Rods. 12 wavelength bands (Cauchy dispersion), MNEE refractive caustics through a 3,643,196-triangle hand-cast pane." loading="lazy" decoding="async"></a></div></figure>

[Plate III.](#plate-iii) *Light through fluted glass. A fluted pane (3.6 million triangles) hangs out of frame between a small hard light and slate and throws a caustic web. In the second picture five smoked glass rods lie across the web and bend it again. The caustics are solved with Cycles' manifold next-event estimation, and the colour fringes are the twelve wavelength bands at 341 samples per pixel each. These need about 6 GiB per card, so they ran on three: 120 and 157 seconds, 28.2 and 27.0 Wh.*

<figure class="pl" id="plate-iv" data-plate="IV"><div class="row"><a href="media/swarm-etching-ultra-counterpoint-full.jpg" data-w="2400" data-h="800"><img src="media/swarm-etching-ultra-counterpoint.jpg" width="1400" height="467" alt="Swarm Etching: Counterpoint. 100,800 hairlines + 319,200 hatch strokes (11,306,400 curve segments) + 1,600,000 dust spheres." loading="lazy" decoding="async"></a></div></figure>

[Plate IV.](#plate-iv) *Two streams of agents in contrary motion. The agents are advected through an analytic curl-noise field with a shear layer, so the streams roll up into eddies where they meet. Their trails are drawn as 101,000 long hairlines and 319,000 short hatch strokes (11.3 million curve segments) over 1.6 million dust spheres. 4,096 samples per pixel, no denoiser. 227 seconds, 30.4 Wh. Curves are the slow primitive.*

## The second set: objects on a stage

<figure class="pl" id="plate-v" data-plate="V"><div class="row"><a href="media/resonant-plates-ultra-stand-full.jpg" data-w="2400" data-h="800"><img src="media/resonant-plates-ultra-stand.jpg" width="1400" height="467" alt="Resonant Plates. 9 plates, each in its own mode, carrying 2,599,996 grains of sand." loading="lazy" decoding="async"></a></div></figure>

[Plate V.](#plate-v) *Nine bronze plates, each ringing in a different mode and carrying that mode's figure in sand. 2.6 million grains, 52 million triangles. 4,096 samples per pixel, no denoiser. 32 seconds, 8.2 Wh.*

<figure class="pl" id="plate-vi" data-plate="VI"><div class="row"><a href="media/glass-monoliths-ultra-stones-full.jpg" data-w="2400" data-h="800"><img src="media/glass-monoliths-ultra-stones.jpg" width="1400" height="467" alt="Glass Monoliths. 7 reeded glass slabs (890,472 triangles), 12 wavelength bands, 32 transmission bounces; light thrown on the floor is approximated, not solved." loading="lazy" decoding="async"></a></div></figure>

[Plate VI.](#plate-vi) *Seven reeded smoked-glass slabs in front of a lit backdrop (890,000 triangles), rendered in twelve wavelength bands with 32 transmission bounces. The flutes are too deep for the caustic solver to converge, so the light on the floor is an approximation: shadow rays see the glass as tinted and partly transparent. 27 seconds, 6.2 Wh.*

<figure class="pl" id="plate-vii" data-plate="VII"><div class="row"><a href="media/murmuration-ultra-ribbon-full.jpg" data-w="2400" data-h="800"><img src="media/murmuration-ultra-ribbon.jpg" width="1400" height="467" alt="Murmuration. 85,000 faceted darts in formation, each casting its own shadow." loading="lazy" decoding="async"></a></div></figure>

[Plate VII.](#plate-vii) *A flock as a ribbon: 85,000 faceted brass darts, each an oriented instance casting its own shadow. 4,096 samples per pixel, no denoiser. 35 seconds, 8.5 Wh.*

## The third set: interiors

All six are 4,096 samples per pixel, denoised, on four cards.

<figure class="pl" id="plate-viii" data-plate="VIII"><div class="row"><a href="media/interconnect-ultra-pit-full.jpg" data-w="2400" data-h="800"><img src="media/interconnect-ultra-pit.jpg" width="1400" height="467" alt="Interconnect. 11 metal levels, 41,563 wire runs and 178,077 vias, lit from the device layer below through 24 bounces." loading="lazy" decoding="async"></a></div></figure>

[Plate VIII.](#plate-viii) *The wiring above a chip's transistors, with a pit cut down through 11 levels of it to a glowing device layer. 219,640 wire runs and vias (9.7 million triangles), lit mostly from below through 24 bounces. 28 seconds, 7.3 Wh.*

<figure class="pl" id="plate-ix" data-plate="IX"><div class="row"><a href="media/punched-light-ultra-nave-full.jpg" data-w="2400" data-h="800"><img src="media/punched-light-ultra-nave.jpg" width="1400" height="467" alt="Punched Light. 499 punched notes in a 10,597-piece bronze wall; every shaft is volumetric scattering." loading="lazy" decoding="async"></a></div></figure>

[Plate IX.](#plate-ix) *A curved bronze wall punched like a piano roll with a five-voice fugue: 499 notes in a wall of 10,597 pieces. The shafts are volumetric scattering through dusty air, and the notes land in light on the floor. 44 seconds, 13.7 Wh.*

<figure class="pl" id="plate-x" data-plate="X"><div class="row"><a href="media/ringing-dish-ultra-twelvefold-full.jpg" data-w="2400" data-h="800"><img src="media/ringing-dish-ultra-twelvefold.jpg" width="1400" height="467" alt="Ringing Dish. a 12-fold Faraday lattice on a mirror of liquid metal (1,764,600 triangles), 46 beads in the air, 16 mirror bounces." loading="lazy" decoding="async"></a></div></figure>

[Plate X.](#plate-x) *Faraday waves: a twelve-fold standing lattice on a mirror of liquid metal (1.76 million triangles), with 46 beads thrown into the air. 16 mirror bounces. The surface is drawn entirely by two large emission cards it reflects. 23 seconds, 6.4 Wh.*

<figure class="pl" id="plate-xi" data-plate="XI"><div class="row"><a href="media/folio-canyon-ultra-slot-full.jpg" data-w="2400" data-h="800"><img src="media/folio-canyon-ultra-slot.jpg" width="1400" height="467" alt="Folio Canyon. 760 gatherings of paper in two walls (1,879,284 triangles), lit by 16 diffuse bounces off the paper." loading="lazy" decoding="async"></a></div></figure>

[Plate XI.](#plate-xi) *A slot canyon whose walls are stacked paper: 760 gatherings in two walls (1.9 million triangles). One wall is sunlit and the rest is lit by 16 diffuse bounces off the pages. 20 seconds, 5.7 Wh.*

<figure class="pl" id="plate-xii" data-plate="XII"><div class="row"><a href="media/standing-waves-ultra-wall-full.jpg" data-w="2400" data-h="800"><img src="media/standing-waves-ultra-wall.jpg" width="1400" height="467" alt="Standing Waves. 34 strings in modes 1 to 34, drawn as 1,939 phase copies (763,657 curve segments)." loading="lazy" decoding="async"></a></div></figure>

[Plate XII.](#plate-xii) *The harmonic series: 34 strings sounding modes 1 to 34, each drawn as the spindle it sweeps out, which takes 1,939 phase copies (764,000 curve segments). 22 seconds, 6.3 Wh.*

<figure class="pl" id="plate-xiii" data-plate="XIII"><div class="row"><a href="media/sound-relief-ultra-slab-full.jpg" data-w="2400" data-h="800"><img src="media/sound-relief-ultra-slab.jpg" width="1400" height="467" alt="Sound Relief. a 2400x820 spectrogram milled in 30 terraces (3,929,562 triangles), summits gilded." loading="lazy" decoding="async"></a></div></figure>

[Plate XIII.](#plate-xiii) *A spectrogram as terrain: 2,400 by 820 bins milled into a bronze slab in 30 terraces (3.9 million triangles), with the summits gilded. The piece of music is synthetic. 21 seconds, 5.6 Wh.*

## Crucible: filling the memory

The finals above use about 4 GiB of each 96 GB card. Crucible was built to use all of it, with the language model taken down to make room. It's the inside of a furnace pulling a silicon crystal out of the melt, under smoke.

- Smoke: a grid of 3636 by 2727 by 1091 voxels, 10.8 billion in all. 40.3 GiB as OpenVDB floats, and 674 seconds to generate.
- Geometry: 256 million unique triangles, with nothing instanced.
- GPU memory: 80.5 GiB per card.
- Host RAM: 244 GB at peak.
- A frame: 4,096 samples per pixel as 32 passes of about 12 seconds each, after two and a half minutes of loading.

<figure class="pl" id="plate-xiv" data-plate="XIV"><div class="row"><a href="media/crucible-ultra-pull-full.jpg" data-w="2400" data-h="800"><img src="media/crucible-ultra-pull.jpg" width="1400" height="467" alt="Crucible. 10.82 billion voxels of smoke (40.3 GiB, full float), 256 million unique triangles, 12 volume bounces; nothing instanced." loading="lazy" decoding="async"></a></div></figure>

[Plate XIV.](#plate-xiv) *Crucible at full size: about 7 minutes a frame, 63.5 Wh.*

Host RAM turned out to be the ceiling for geometry, because Cycles keeps a copy of the scene in RAM for each device. 256 million triangles peaked at 244 GB, and a version with 432 million reached 351 of the machine's 376 GB and had to be killed.

The memory doesn't show in the picture. The smoke is band-limited noise and the triangles are relief finer than a pixel, so the version at one-eighth the linear size (21 million voxels, 4 million triangles, 11 seconds on one card) is hard to tell from the full one.

<figure class="pl two" id="plate-xv" data-plate="XV"><div class="row"><a href="media/crucible-draft-pull-full.jpg" data-w="1500" data-h="500"><img src="media/crucible-draft-pull.jpg" width="1400" height="467" alt="Crucible. 0.02 billion voxels of smoke (0.1 GiB, full float), 4 million unique triangles, 12 volume bounces; nothing instanced." loading="lazy" decoding="async"></a><a href="media/crucible-draft-half-full.jpg" data-w="1500" data-h="500"><img src="media/crucible-draft-half.jpg" width="1400" height="467" alt="Crucible. 1.35 billion voxels of smoke (5.0 GiB, full float), 41 million unique triangles, 12 volume bounces; nothing instanced." loading="lazy" decoding="async"></a></div></figure>

[Plate XV.](#plate-xv) *Crucible at one-eighth and at half linear size: 11 and 29 seconds, on one card each.*

## A fluid solver and a light tracer

The other pictures come from a second program with no Blender in it: Rust, with CUDA kernels compiled at start-up by NVRTC.

The solver is a D3Q19 lattice Boltzmann fluid on one GPU, with a single copy of the lattice streamed in place, regularised collision, a Smagorinsky subgrid model and bounce-back solids. The smoke is massless particles carried by the flow, which don't blur the way a density grid does. A flow is 576 by 192 by 192 cells (21.2 million) and 60 million particles. It runs at 2.6 to 4.4 billion cell updates a second and takes 1.5 to 3 minutes, in about 2.4 GiB.

Three things were needed to keep it stable at very low viscosity: relaxing compression much faster than shear, a 16-cell strip of thicker fluid behind the inlet, and a fourth-difference filter on the velocity every eighth step.

The renderer splats the particles into a density grid at twice the fluid's resolution, traces light forward from the lamp through it (200 million to 1.2 billion bundles), stores what scatters, and gathers it with a camera pass. A picture takes 20 seconds to 2.5 minutes on one card.

<figure class="pl" id="plate-xvi" data-plate="XVI"><div class="row"><a href="media/tracer-test-tiny-full.jpg" data-w="900" data-h="300"><img src="media/tracer-test-tiny.jpg" width="900" height="300" alt="The first test: a small jet leaving a pipe." loading="lazy" decoding="async"></a></div></figure>

[Plate XVI.](#plate-xvi) *The first test: a small jet leaving a pipe. Three million particles, 0.7 seconds.*

<figure class="pl four" id="plate-xvii" data-plate="XVII"><div class="row"><a href="media/tracer-light-jet-sheet-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light-jet-sheet.jpg" width="1400" height="467" alt="Jet, one thin sheet of light." loading="lazy" decoding="async"></a><a href="media/tracer-light3-mixing-sheet-point-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light3-mixing-sheet-point.jpg" width="1400" height="467" alt="Two streams, warm sheet inside, cool lamp behind." loading="lazy" decoding="async"></a><a href="media/tracer-light-harp-sheet-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light-harp-sheet.jpg" width="1400" height="467" alt="Five rods of different thickness, sheet from above." loading="lazy" decoding="async"></a><a href="media/tracer-light3-jet-sheet-fill-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light3-jet-sheet-fill.jpg" width="1400" height="467" alt="Jet, warm sheet plus a dim cool fill from behind." loading="lazy" decoding="async"></a></div></figure>

[Plate XVII.](#plate-xvii) *The three flows. A jet lit by one thin sheet of light. A fast stream over a slow one, lit by a sheet with a lamp behind. Lines of smoke past five rods of different thickness, sheet from above. The jet again, with a sheet and a dim fill from behind.*

<figure class="pl two" id="plate-xviii" data-plate="XVIII"><div class="row"><a href="media/tracer-depth-jet-threequarter-spot-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-depth-jet-threequarter-spot.jpg" width="1400" height="467" alt="Jet from front-left and above, one warm beam from the side." loading="lazy" decoding="async"></a><a href="media/tracer-depth-jetpoint-low-haze-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-depth-jetpoint-low-haze.jpg" width="1400" height="467" alt="Lamp behind, haze, low camera." loading="lazy" decoding="async"></a></div></figure>

[Plate XVIII.](#plate-xviii) *The same jet with a floor under it and the camera close and off-axis: a beam from the side, and a bare lamp behind the smoke with haze in the air.*

<figure class="pl four" id="plate-xix" data-plate="XIX"><div class="row"><a href="media/tracer-room-pg-low-ember-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-room-pg-low-ember.jpg" width="1400" height="467" alt="Purple lamp behind, a gold lamp inside the jet. Low camera." loading="lazy" decoding="async"></a><a href="media/tracer-room-pg-tq-ember-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-room-pg-tq-ember.jpg" width="1400" height="467" alt="Purple lamp behind, a gold lamp inside the jet, from front-left and above." loading="lazy" decoding="async"></a><a href="media/tracer-room-pg-low-sheet-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-room-pg-low-sheet.jpg" width="1400" height="467" alt="Purple lamp behind, a gold sheet through the middle. Low camera." loading="lazy" decoding="async"></a><a href="media/tracer-colour-purple-lamp-gold-key-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-colour-purple-lamp-gold-key.jpg" width="1400" height="467" alt="Purple lamp behind, gold light from the side. Low camera." loading="lazy" decoding="async"></a></div></figure>

[Plate XIX.](#plate-xix) *The jet in a hazy room with a floor and a back wall. A purple lamp sits behind it, and the gold is a small lamp inside the jet (twice), a sheet through the middle, and a side light.*

## Times and cost

Leaving Crucible out, the fourteen finals took 14.8 minutes of rendering and 187 Wh between them. Most took 20 to 40 seconds, and the slowest, the curves, took 227.

The session used 1.2 million output tokens, more than half of them thinking, and reread 185 million tokens of its own context from cache. At Fable 5.2's API list prices that is $47.92 of output, $36.91 of cache reads and $30.52 of cache writes, or $115.45 by Claude Code's own count.

<figure class="pl" id="plate-xx" data-plate="XX"><div class="row"><a href="media/cost-full.jpg" data-w="2400" data-h="1350"><img src="media/cost.jpg" width="1400" height="788" alt="A chart of cumulative token cost over the session, rising steadily from nothing at ten past twelve to 115 dollars by half past eight in the evening, with marks under the axis where notes were sent." loading="lazy" decoding="async"></a></div></figure>

[Plate XX.](#plate-xx) *Token cost over the session, with my notes marked along the bottom. The numbers mark when each set of pictures finished.*

The electricity is what was metered for the renders still on disk: 1.31 kWh, or 24 cents at 18 cents a kilowatt-hour. Overwritten drafts and the solver's runs weren't metered. Four cards at their 300 W peak for the whole session would have been 10 kWh, which is under two dollars.

I haven't picked one yet. I'm [elliotbnvl](https://x.com/elliotbnvl) on X.

*The rest of the pictures are below, in the order they were made.*

<figure class="pl four" id="plate-xxi" data-plate="XXI"><div class="row"><a href="media/first-draft-volcanic-ridge-full.jpg" data-w="1500" data-h="500"><img src="media/first-draft-volcanic-ridge.jpg" width="800" height="267" alt="First pass: volcanic ridge." loading="lazy" decoding="async"></a><a href="media/first-draft-etched-wafer-full.jpg" data-w="1500" data-h="500"><img src="media/first-draft-etched-wafer.jpg" width="800" height="267" alt="First pass: etched wafer." loading="lazy" decoding="async"></a><a href="media/first-draft-fractured-strata-full.jpg" data-w="1500" data-h="500"><img src="media/first-draft-fractured-strata.jpg" width="800" height="267" alt="First pass: fractured strata." loading="lazy" decoding="async"></a><a href="media/first-draft-fluted-basalt-full.jpg" data-w="1500" data-h="500"><img src="media/first-draft-fluted-basalt.jpg" width="800" height="267" alt="First pass: fluted basalt." loading="lazy" decoding="async"></a></div></figure>

[Plate XXI.](#plate-xxi) *From an earlier pass with a different agent, which isn't in the figures above: volcanic ridge, etched wafer, fractured strata and fluted basalt, as drafts.*

<figure class="pl four" id="plate-xxii" data-plate="XXII"><div class="row"><a href="media/first-hero-etched-wafer-full.jpg" data-w="1600" data-h="533"><img src="media/first-hero-etched-wafer.jpg" width="800" height="267" alt="First pass: etched wafer." loading="lazy" decoding="async"></a><a href="media/first-hero-fractured-strata-full.jpg" data-w="1600" data-h="533"><img src="media/first-hero-fractured-strata.jpg" width="800" height="267" alt="First pass: fractured strata." loading="lazy" decoding="async"></a><a href="media/first-hero-fluted-basalt-full.jpg" data-w="1600" data-h="533"><img src="media/first-hero-fluted-basalt.jpg" width="800" height="267" alt="First pass: fluted basalt." loading="lazy" decoding="async"></a><a href="media/first-hero-volcanic-ridge-full.jpg" data-w="1600" data-h="533"><img src="media/first-hero-volcanic-ridge.jpg" width="800" height="267" alt="First pass: volcanic ridge." loading="lazy" decoding="async"></a></div></figure>

[Plate XXII.](#plate-xxii) *From an earlier pass with a different agent, which isn't in the figures above: etched wafer, fractured strata, fluted basalt and volcanic ridge at 256 samples per pixel.*

<figure class="pl four" id="plate-xxiii" data-plate="XXIII"><div class="row"><a href="media/nocturne-cymatics-draft-top-full.jpg" data-w="1500" data-h="500"><img src="media/nocturne-cymatics-draft-top.jpg" width="800" height="267" alt="Nocturne Cymatics: Figure. 1,400,000 grains on the nodal lines of modes (15,3)+(9,5)." loading="lazy" decoding="async"></a><a href="media/nocturne-cymatics-draft-plate-full.jpg" data-w="1500" data-h="500"><img src="media/nocturne-cymatics-draft-plate.jpg" width="800" height="267" alt="Nocturne Cymatics: Standing Wave. 1,400,000 grains on the nodal lines of modes (24,3)+(9,8)." loading="lazy" decoding="async"></a><a href="media/nocturne-cymatics-draft-regular-full.jpg" data-w="1500" data-h="500"><img src="media/nocturne-cymatics-draft-regular.jpg" width="800" height="267" alt="Nocturne Cymatics: Standing Wave. 2,800,000 grains on the nodal lines of modes (24,3)+(9,8)." loading="lazy" decoding="async"></a><a href="media/nocturne-cymatics-draft-top-regular-full.jpg" data-w="1500" data-h="500"><img src="media/nocturne-cymatics-draft-top-regular.jpg" width="800" height="267" alt="Nocturne Cymatics: Figure. 2,800,000 grains on the nodal lines of modes (15,3)+(9,5)." loading="lazy" decoding="async"></a></div></figure>

[Plate XXIII.](#plate-xxiii) *Nocturne Cymatics, top: draft, 8.5 seconds. Nocturne Cymatics, plate: draft, 7.7 seconds. Nocturne Cymatics, regular: draft, 17 seconds. Nocturne Cymatics, top regular: draft, 14 seconds.*

<figure class="pl four" id="plate-xxiv" data-plate="XXIV"><div class="row"><a href="media/nocturne-cymatics-hero-plate-full.jpg" data-w="1600" data-h="533"><img src="media/nocturne-cymatics-hero-plate.jpg" width="800" height="267" alt="Nocturne Cymatics: Standing Wave. 2,800,000 grains on the nodal lines of modes (24,3)+(9,8)." loading="lazy" decoding="async"></a><a href="media/fluted-spectra-draft-braid-full.jpg" data-w="1500" data-h="500"><img src="media/fluted-spectra-draft-braid.jpg" width="800" height="267" alt="Fluted Spectra: Braid. 12 wavelength bands (Cauchy dispersion), MNEE refractive caustics, 32 transmission bounces." loading="lazy" decoding="async"></a><a href="media/fluted-spectra-draft-strings-full.jpg" data-w="1500" data-h="500"><img src="media/fluted-spectra-draft-strings.jpg" width="800" height="267" alt="Fluted Spectra: Strings. 12 wavelength bands (Cauchy dispersion), MNEE refractive caustics, 32 transmission bounces." loading="lazy" decoding="async"></a><a href="media/fluted-spectra-draft-pane-full.jpg" data-w="1500" data-h="500"><img src="media/fluted-spectra-draft-pane.jpg" width="800" height="267" alt="Fluted Spectra: Caustic Web. 12 wavelength bands (Cauchy dispersion), MNEE refractive caustics through a 3,639,996-triangle hand-cast pane." loading="lazy" decoding="async"></a></div></figure>

[Plate XXIV.](#plate-xxiv) *Nocturne Cymatics, plate: at 1,024 samples, 18 seconds. Fluted Spectra, braid: draft, 24 seconds. Fluted Spectra, strings: draft, 26 seconds. Fluted Spectra, pane: draft, 22 seconds.*

<figure class="pl three" id="plate-xxv" data-plate="XXV"><div class="row"><a href="media/fluted-spectra-draft-rods-b-full.jpg" data-w="1500" data-h="500"><img src="media/fluted-spectra-draft-rods-b.jpg" width="800" height="267" alt="Fluted Spectra: Smoked Rods. 12 wavelength bands (Cauchy dispersion), MNEE refractive caustics through a 3,642,556-triangle hand-cast pane." loading="lazy" decoding="async"></a><a href="media/fluted-spectra-draft-rods-full.jpg" data-w="1500" data-h="500"><img src="media/fluted-spectra-draft-rods.jpg" width="800" height="267" alt="Fluted Spectra: Smoked Rods. 12 wavelength bands (Cauchy dispersion), MNEE refractive caustics through a 3,642,556-triangle hand-cast pane." loading="lazy" decoding="async"></a><a href="media/fluted-spectra-draft-rods-c-full.jpg" data-w="1500" data-h="500"><img src="media/fluted-spectra-draft-rods-c.jpg" width="800" height="267" alt="Fluted Spectra: Smoked Rods. 12 wavelength bands (Cauchy dispersion), MNEE refractive caustics through a 3,643,196-triangle hand-cast pane." loading="lazy" decoding="async"></a></div></figure>

[Plate XXV.](#plate-xxv) *Fluted Spectra, rods b: draft, 32 seconds. Fluted Spectra, rods: draft, 6.7 seconds. Fluted Spectra, rods c: draft, 22 seconds.*

<figure class="pl three" id="plate-xxvi" data-plate="XXVI"><div class="row"><a href="media/fluted-spectra-hero-pane-full.jpg" data-w="1600" data-h="533"><img src="media/fluted-spectra-hero-pane.jpg" width="800" height="267" alt="Fluted Spectra: Caustic Web. 12 wavelength bands (Cauchy dispersion), MNEE refractive caustics through a 3,639,996-triangle hand-cast pane." loading="lazy" decoding="async"></a><a href="media/swarm-etching-draft-counterpoint-full.jpg" data-w="1500" data-h="500"><img src="media/swarm-etching-draft-counterpoint.jpg" width="800" height="267" alt="Swarm Etching: Counterpoint. 100,800 hairlines + 319,200 hatch strokes (11,306,400 curve segments) + 1,600,000 dust spheres." loading="lazy" decoding="async"></a><a href="media/swarm-etching-hero-counterpoint-full.jpg" data-w="1600" data-h="533"><img src="media/swarm-etching-hero-counterpoint.jpg" width="800" height="267" alt="Swarm Etching: Counterpoint. 100,800 hairlines + 319,200 hatch strokes (11,306,400 curve segments) + 1,600,000 dust spheres." loading="lazy" decoding="async"></a></div></figure>

[Plate XXVI.](#plate-xxvi) *Fluted Spectra, pane: at 1,024 samples, 52 seconds. Swarm Etching, counterpoint: draft, 28 seconds. Swarm Etching, counterpoint: at 1,024 samples, 88 seconds.*

<figure class="pl three" id="plate-xxvii" data-plate="XXVII"><div class="row"><a href="media/resonant-plates-draft-stand-full.jpg" data-w="1500" data-h="500"><img src="media/resonant-plates-draft-stand.jpg" width="800" height="267" alt="Resonant Plates. 9 plates, each in its own mode, carrying 2,599,996 grains of sand." loading="lazy" decoding="async"></a><a href="media/glass-monoliths-draft-stones-full.jpg" data-w="1500" data-h="500"><img src="media/glass-monoliths-draft-stones.jpg" width="800" height="267" alt="Glass Monoliths. 7 reeded glass slabs (890,472 triangles), 12 wavelength bands, 32 transmission bounces; light thrown on the floor is approximated, not solved." loading="lazy" decoding="async"></a><a href="media/murmuration-draft-ribbon-full.jpg" data-w="1500" data-h="500"><img src="media/murmuration-draft-ribbon.jpg" width="800" height="267" alt="Murmuration. 85,000 faceted darts in formation, each casting its own shadow." loading="lazy" decoding="async"></a></div></figure>

[Plate XXVII.](#plate-xxvii) *Resonant Plates, stand: draft, 14 seconds. Glass Monoliths, stones: draft, 9.2 seconds. Murmuration, ribbon: draft, 2.8 seconds.*

<figure class="pl three" id="plate-xxviii" data-plate="XXVIII"><div class="row"><a href="media/interconnect-draft-pit-full.jpg" data-w="1500" data-h="500"><img src="media/interconnect-draft-pit.jpg" width="800" height="267" alt="Interconnect. 11 metal levels, 41,563 wire runs and 178,077 vias, lit from the device layer below through 24 bounces." loading="lazy" decoding="async"></a><a href="media/punched-light-draft-low-full.jpg" data-w="1500" data-h="500"><img src="media/punched-light-draft-low.jpg" width="800" height="267" alt="Punched Light: Floor. 499 punched notes in a 10,597-piece bronze wall; every shaft is volumetric scattering." loading="lazy" decoding="async"></a><a href="media/punched-light-draft-nave-full.jpg" data-w="1500" data-h="500"><img src="media/punched-light-draft-nave.jpg" width="800" height="267" alt="Punched Light. 499 punched notes in a 10,597-piece bronze wall; every shaft is volumetric scattering." loading="lazy" decoding="async"></a></div></figure>

[Plate XXVIII.](#plate-xxviii) *Interconnect, pit: draft, 3.1 seconds. Punched Light, low: draft, 2.5 seconds. Punched Light, nave: draft, 2.5 seconds.*

<figure class="pl three" id="plate-xxix" data-plate="XXIX"><div class="row"><a href="media/ringing-dish-draft-twelvefold-full.jpg" data-w="1500" data-h="500"><img src="media/ringing-dish-draft-twelvefold.jpg" width="800" height="267" alt="Ringing Dish. a 12-fold Faraday lattice on a mirror of liquid metal (1,764,600 triangles), 46 beads in the air, 16 mirror bounces." loading="lazy" decoding="async"></a><a href="media/folio-canyon-draft-slot-full.jpg" data-w="1500" data-h="500"><img src="media/folio-canyon-draft-slot.jpg" width="800" height="267" alt="Folio Canyon. 760 gatherings of paper in two walls (1,879,284 triangles), lit by 16 diffuse bounces off the paper." loading="lazy" decoding="async"></a><a href="media/standing-waves-draft-frame-full.jpg" data-w="1500" data-h="500"><img src="media/standing-waves-draft-frame.jpg" width="800" height="267" alt="Standing Waves. 52 strings in modes 1 to 52, drawn as 1,482 phase copies (512,622 curve segments)." loading="lazy" decoding="async"></a></div></figure>

[Plate XXIX.](#plate-xxix) *Ringing Dish, twelvefold: draft, 1.6 seconds. Folio Canyon, slot: draft, 1.8 seconds. Standing Waves, frame: draft, 2.0 seconds.*

<figure class="pl three" id="plate-xxx" data-plate="XXX"><div class="row"><a href="media/standing-waves-draft-square-full.jpg" data-w="1500" data-h="500"><img src="media/standing-waves-draft-square.jpg" width="800" height="267" alt="Standing Waves: Square On. 34 strings in modes 1 to 34, drawn as 1,939 phase copies (763,657 curve segments)." loading="lazy" decoding="async"></a><a href="media/standing-waves-draft-wall-full.jpg" data-w="1500" data-h="500"><img src="media/standing-waves-draft-wall.jpg" width="800" height="267" alt="Standing Waves. 34 strings in modes 1 to 34, drawn as 1,939 phase copies (763,657 curve segments)." loading="lazy" decoding="async"></a><a href="media/sound-relief-draft-slab-full.jpg" data-w="1500" data-h="500"><img src="media/sound-relief-draft-slab.jpg" width="800" height="267" alt="Sound Relief. a 2400x820 spectrogram milled in 30 terraces (3,929,562 triangles), summits gilded." loading="lazy" decoding="async"></a></div></figure>

[Plate XXX.](#plate-xxx) *Standing Waves, square: draft, 2.6 seconds. Standing Waves, wall: draft, 1.4 seconds. Sound Relief, slab: draft, 1.8 seconds.*

<figure class="pl three" id="plate-xxxi" data-plate="XXXI"><div class="row"><a href="media/crucible-draft-clear-full.jpg" data-w="1500" data-h="500"><img src="media/crucible-draft-clear.jpg" width="800" height="267" alt="Crucible: Clear Air. 0.02 billion voxels of smoke (0.1 GiB, full float), 4 million unique triangles, 12 volume bounces; nothing instanced." loading="lazy" decoding="async"></a><a href="media/crucible-draft-thick-full.jpg" data-w="1500" data-h="500"><img src="media/crucible-draft-thick.jpg" width="800" height="267" alt="Crucible: Thick Smoke. 0.02 billion voxels of smoke (0.1 GiB, full float), 4 million unique triangles, 12 volume bounces; nothing instanced." loading="lazy" decoding="async"></a><a href="media/crucible-draft-q25-full.jpg" data-w="1500" data-h="500"><img src="media/crucible-draft-q25.jpg" width="800" height="267" alt="Crucible. 0.17 billion voxels of smoke (0.6 GiB, full float), 16 million unique triangles, 12 volume bounces; nothing instanced." loading="lazy" decoding="async"></a></div></figure>

[Plate XXXI.](#plate-xxxi) *Crucible, clear: draft, 9.5 seconds. Crucible, thick: draft, 13 seconds. Crucible, q25: draft, 294 seconds.*

<figure class="pl three" id="plate-xxxii" data-plate="XXXII"><div class="row"><a href="media/crucible-draft-half-clear-full.jpg" data-w="1500" data-h="500"><img src="media/crucible-draft-half-clear.jpg" width="800" height="267" alt="Crucible: Clear Air. 1.35 billion voxels of smoke (5.0 GiB, full float), 41 million unique triangles, 12 volume bounces; nothing instanced." loading="lazy" decoding="async"></a><a href="media/crucible-draft-half-thick-full.jpg" data-w="1500" data-h="500"><img src="media/crucible-draft-half-thick.jpg" width="800" height="267" alt="Crucible: Thick Smoke. 1.35 billion voxels of smoke (5.0 GiB, full float), 41 million unique triangles, 12 volume bounces; nothing instanced." loading="lazy" decoding="async"></a><a href="media/crucible-ultra-test-full.jpg" data-w="1600" data-h="533"><img src="media/crucible-ultra-test.jpg" width="800" height="267" alt="Crucible. 10.82 billion voxels of smoke (40.3 GiB, full float), 198 million unique triangles, 12 volume bounces; nothing instanced." loading="lazy" decoding="async"></a></div></figure>

[Plate XXXII.](#plate-xxxii) *Crucible, half clear: draft, 26 seconds. Crucible, half thick: draft, 32 seconds. Crucible, test: a test at full size, 128 seconds.*

<figure class="pl four" id="plate-xxxiii" data-plate="XXXIII"><div class="row"><a href="media/tracer-light-mixing-sheet-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light-mixing-sheet.jpg" width="800" height="267" alt="A fast stream over a slow one, sheet alone." loading="lazy" decoding="async"></a><a href="media/tracer-light-harp-flood-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light-harp-flood.jpg" width="800" height="267" alt="Five rods, flood light." loading="lazy" decoding="async"></a><a href="media/tracer-light-jet-shafts-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light-jet-shafts.jpg" width="800" height="267" alt="Jet, flood light through coarse slits." loading="lazy" decoding="async"></a><a href="media/tracer-light-mixing-flood-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light-mixing-flood.jpg" width="800" height="267" alt="Two streams, flood light on the wall." loading="lazy" decoding="async"></a></div></figure>

[Plate XXXIII.](#plate-xxxiii) *A fast stream over a slow one, sheet alone (20 seconds). Five rods, flood light (33 seconds). Jet, flood light through coarse slits (34 seconds). Two streams, flood light on the wall (34 seconds).*

<figure class="pl four" id="plate-xxxiv" data-plate="XXXIV"><div class="row"><a href="media/tracer-light-jet-back-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light-jet-back.jpg" width="800" height="267" alt="Jet, lit straight through from behind." loading="lazy" decoding="async"></a><a href="media/tracer-light-jet-shadow-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light-jet-shadow.jpg" width="800" height="267" alt="Jet, light refracted by the smoke onto a wall." loading="lazy" decoding="async"></a><a href="media/tracer-light-mixing-shadow-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light-mixing-shadow.jpg" width="800" height="267" alt="Two streams, light refracted by the smoke onto a wall." loading="lazy" decoding="async"></a><a href="media/tracer-light2-mixing-point-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light2-mixing-point.jpg" width="800" height="267" alt="Two streams, lamp behind, clear air." loading="lazy" decoding="async"></a></div></figure>

[Plate XXXIV.](#plate-xxxiv) *Jet, lit straight through from behind (37 seconds). Jet, light refracted by the smoke onto a wall (150 seconds). Two streams, light refracted by the smoke onto a wall (158 seconds). Two streams, lamp behind, clear air (22 seconds).*

<figure class="pl four" id="plate-xxxv" data-plate="XXXV"><div class="row"><a href="media/tracer-light2-harp-point-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light2-harp-point.jpg" width="800" height="267" alt="Five rods, lamp behind, clear air." loading="lazy" decoding="async"></a><a href="media/tracer-light2-jet-point-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light2-jet-point.jpg" width="800" height="267" alt="Jet, bare lamp behind, clear air." loading="lazy" decoding="async"></a><a href="media/tracer-light2-jet-shadow-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light2-jet-shadow.jpg" width="800" height="267" alt="Jet, light refracted onto a wall, second version." loading="lazy" decoding="async"></a><a href="media/tracer-light2-jet-rays-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light2-jet-rays.jpg" width="800" height="267" alt="Jet, flood light through fine slits." loading="lazy" decoding="async"></a></div></figure>

[Plate XXXV.](#plate-xxxv) *Five rods, lamp behind, clear air (23 seconds). Jet, bare lamp behind, clear air (22 seconds). Jet, light refracted onto a wall, second version (54 seconds). Jet, flood light through fine slits (54 seconds).*

<figure class="pl four" id="plate-xxxvi" data-plate="XXXVI"><div class="row"><a href="media/tracer-light2-harp-shadow-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light2-harp-shadow.jpg" width="800" height="267" alt="Five rods, light refracted onto a wall." loading="lazy" decoding="async"></a><a href="media/tracer-light2-jet-sheet-fill-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light2-jet-sheet-fill.jpg" width="800" height="267" alt="Jet, sheet plus a strong fill from behind." loading="lazy" decoding="async"></a><a href="media/tracer-light2-mixing-shadow-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light2-mixing-shadow.jpg" width="800" height="267" alt="Two streams, light refracted onto a wall, second version." loading="lazy" decoding="async"></a><a href="media/tracer-light2-harp-sheet-left-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light2-harp-sheet-left.jpg" width="800" height="267" alt="Five rods, sheet from the side." loading="lazy" decoding="async"></a></div></figure>

[Plate XXXVI.](#plate-xxxvi) *Five rods, light refracted onto a wall (72 seconds). Jet, sheet plus a strong fill from behind (81 seconds). Two streams, light refracted onto a wall, second version (112 seconds). Five rods, sheet from the side (122 seconds).*

<figure class="pl four" id="plate-xxxvii" data-plate="XXXVII"><div class="row"><a href="media/tracer-light3-jet-point-haze-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light3-jet-point-haze.jpg" width="800" height="267" alt="Jet, lamp behind, haze in the air." loading="lazy" decoding="async"></a><a href="media/tracer-light3-mixing-point-haze-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light3-mixing-point-haze.jpg" width="800" height="267" alt="Two streams, lamp behind, haze." loading="lazy" decoding="async"></a><a href="media/tracer-light3-harp-point-haze-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light3-harp-point-haze.jpg" width="800" height="267" alt="Five rods, lamp behind, haze." loading="lazy" decoding="async"></a><a href="media/tracer-light3-jet-top-haze-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-light3-jet-top-haze.jpg" width="800" height="267" alt="Jet, light from above through haze." loading="lazy" decoding="async"></a></div></figure>

[Plate XXXVII.](#plate-xxxvii) *Jet, lamp behind, haze in the air (19 seconds). Two streams, lamp behind, haze (19 seconds). Five rods, lamp behind, haze (21 seconds). Jet, light from above through haze (38 seconds).*

<figure class="pl four" id="plate-xxxviii" data-plate="XXXVIII"><div class="row"><a href="media/tracer-depth-jet-low-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-depth-jet-low.jpg" width="800" height="267" alt="Jet, low camera." loading="lazy" decoding="async"></a><a href="media/tracer-depth-jet-down-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-depth-jet-down.jpg" width="800" height="267" alt="Jet, camera looking down on it." loading="lazy" decoding="async"></a><a href="media/tracer-depth-jet-threequarter-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-depth-jet-threequarter.jpg" width="800" height="267" alt="Jet from front-left and above." loading="lazy" decoding="async"></a><a href="media/tracer-depth-jet-low-spot-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-depth-jet-low-spot.jpg" width="800" height="267" alt="Jet from low down, one warm beam from the side." loading="lazy" decoding="async"></a></div></figure>

[Plate XXXVIII.](#plate-xxxviii) *Jet, low camera (30 seconds). Jet, camera looking down on it (32 seconds). Jet from front-left and above (32 seconds). Jet from low down, one warm beam from the side (54 seconds).*

<figure class="pl four" id="plate-xxxix" data-plate="XXXIX"><div class="row"><a href="media/tracer-depth-jet-threequarter-sheet-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-depth-jet-threequarter-sheet.jpg" width="800" height="267" alt="Cool beam from the side, amber sheet through the middle." loading="lazy" decoding="async"></a><a href="media/tracer-depth-jetpoint-threequarter-clear-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-depth-jetpoint-threequarter-clear.jpg" width="800" height="267" alt="Lamp behind, clear air, from front-left and above." loading="lazy" decoding="async"></a><a href="media/tracer-depth-jetpoint-front-haze-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-depth-jetpoint-front-haze.jpg" width="800" height="267" alt="Lamp behind, haze, camera in front and slightly above." loading="lazy" decoding="async"></a><a href="media/tracer-depth-jetpoint-threequarter-haze-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-depth-jetpoint-threequarter-haze.jpg" width="800" height="267" alt="Lamp behind, haze, from front-left and above." loading="lazy" decoding="async"></a></div></figure>

[Plate XXXIX.](#plate-xxxix) *Cool beam from the side, amber sheet through the middle (95 seconds). Lamp behind, clear air, from front-left and above (38 seconds). Lamp behind, haze, camera in front and slightly above (57 seconds). Lamp behind, haze, from front-left and above (58 seconds).*

<figure class="pl four" id="plate-xl" data-plate="XL"><div class="row"><a href="media/tracer-colour-two-lamps-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-colour-two-lamps.jpg" width="800" height="267" alt="Two lamps behind the smoke, purple and gold. Square-on." loading="lazy" decoding="async"></a><a href="media/tracer-colour-two-lamps-threequarter-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-colour-two-lamps-threequarter.jpg" width="800" height="267" alt="Two lamps, camera off to one side and above." loading="lazy" decoding="async"></a><a href="media/tracer-colour-gold-lamp-purple-sheet-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-colour-gold-lamp-purple-sheet.jpg" width="800" height="267" alt="Gold lamp behind, purple sheet." loading="lazy" decoding="async"></a><a href="media/tracer-colour-purple-lamp-gold-sheet-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-colour-purple-lamp-gold-sheet.jpg" width="800" height="267" alt="Purple lamp behind, gold sheet through the middle. Square-on." loading="lazy" decoding="async"></a></div></figure>

[Plate XL.](#plate-xl) *Two lamps behind the smoke, purple and gold. Square-on (48 seconds). Two lamps, camera off to one side and above (53 seconds). Gold lamp behind, purple sheet (96 seconds). Purple lamp behind, gold sheet through the middle. Square-on (95 seconds).*

<figure class="pl three" id="plate-xli" data-plate="XLI"><div class="row"><a href="media/tracer-room-check-legacy-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-room-check-legacy.jpg" width="800" height="267" alt="A check frame." loading="lazy" decoding="async"></a><a href="media/tracer-room-lamp-low-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-room-lamp-low.jpg" width="800" height="267" alt="In a room with a floor and back wall: purple lamp alone, low camera." loading="lazy" decoding="async"></a><a href="media/tracer-room-lamp-threequarter-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-room-lamp-threequarter.jpg" width="800" height="267" alt="Purple lamp alone, from front-left and above." loading="lazy" decoding="async"></a></div></figure>

[Plate XLI.](#plate-xli) *A check frame (3.9 seconds). In a room with a floor and back wall: purple lamp alone, low camera (72 seconds). Purple lamp alone, from front-left and above (72 seconds).*

<figure class="pl three" id="plate-xlii" data-plate="XLII"><div class="row"><a href="media/tracer-room-pg-low-key-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-room-pg-low-key.jpg" width="800" height="267" alt="Purple lamp behind, gold as a broad side light. Low camera." loading="lazy" decoding="async"></a><a href="media/tracer-room-pg-tq-key-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-room-pg-tq-key.jpg" width="800" height="267" alt="Purple lamp behind, gold as a broad side light, from front-left and above." loading="lazy" decoding="async"></a><a href="media/tracer-room-pg-front-key-full.jpg" data-w="1500" data-h="500"><img src="media/tracer-room-pg-front-key.jpg" width="800" height="267" alt="Purple lamp behind, gold as a broad side light, from the front." loading="lazy" decoding="async"></a></div></figure>

[Plate XLII.](#plate-xlii) *Purple lamp behind, gold as a broad side light. Low camera (93 seconds). Purple lamp behind, gold as a broad side light, from front-left and above (93 seconds). Purple lamp behind, gold as a broad side light, from the front (96 seconds).*

<script src="media/viewer.js" defer></script><script src="media/plates.js" defer></script>
