// Pictures, and the desk, under the glass.
//
// For the loupe the page program draws the sheet and its ink, and nothing else: clear where the
// sheet is cut away, and blank where a post has put a picture. This draws the rest into the
// magnified scene the lens is about to read, in the program's own GPU context, at the scene's
// scale and offset, just before the optical pass. The glass then bends wood and paintings exactly
// as it bends ink: the same lens, the same fringes.
//
// The desk. Wherever the scene is still clear the wood is laid in under the sheet, so the sheet's
// cut edge and its shadow stay the program's own. It is the wood the page already shows, read
// from the page's own pictures of it (the lit strips beside the leaf, and the coarse one behind
// everything), dimmed by the room's lamp as the page dims it. The desk is baked at two texels to
// the CSS pixel at most, so under the glass it is enlarged, not finer.
//
// Pictures. Every <img> on the sheet or the desk, and every <video> and <canvas> in what a post
// embeds, is seen, turned as the page has turned it (a print lying askew on the desk). So is the
// paper a picture lies on: whatever holds the picture and has a colour of its own behind it is
// laid down first, plain, in that colour. Paper with no picture on it (a slip of writing) says so
// with data-loupe-paper. The words on such paper are the page's own text and are not drawn.
// A post has to do nothing else. To be seen sharply, a picture can name a larger copy:
//
//   <img src="small.jpg" data-loupe="large.avif">       the copy the glass should read
//   <a href="large.jpg"><img src="small.jpg"></a>       or the image file its link opens (the plates' way)
//
// The larger copy is sent for only once the glass has rested on the picture for a moment (so a
// picture that is being scrubbed or played through costs nothing more). Until it lands the glass
// shows the copy already on the page, and is painted again when the better one arrives. A
// picture that loads a new file or fades in is noticed by itself, and a playing video is followed
// frame by frame. A script that redraws a canvas says so:
//
//   window.dispatchEvent(new Event("scriptorium-pictures"))
//
// A page can also set the glass down itself (reader.js listens):
//
//   window.dispatchEvent(new CustomEvent("scriptorium-inspect", {detail:{x, y}}))      open, or move
//   window.dispatchEvent(new CustomEvent("scriptorium-inspect", {detail:{close:true}}))
//
// with x and y in the window's coordinates. While the glass is out, <html> has the class "inspecting".

const KEEP = 4;     // larger copies held as textures at once
const LINGER = 140; // milliseconds a picture stays under the glass before its larger copy is sent for
const STALE = 1500; // milliseconds a picture of the desk's is trusted before it is read again (the program lights them late)
const EDGE = 48;    // how far in from the leaf's sides the sheet is sure to be whole, CSS pixels
const linked = /\.(?:avif|webp|jpe?g|png|gif)(?:[?#]|$)/i;

const vertex = `#version 300 es
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(2.0 * corner - 1.0, 0.0, 1.0);
}`;

// A picture by its middle and its reach (half its own width and height), in framebuffer pixels,
// and its turn (the cosine and sine of the angle the page has turned it by, clockwise as CSS
// counts). One triangle covers the target, as in the lens pass; the scissor keeps it to the
// picture's box and to the glass, and what falls outside the turned picture is left alone.
// paper: a plain colour, and how far to use it in place of the picture (1 for paper).
const fragment = `#version 300 es
precision highp float;
uniform sampler2D picture;
uniform vec2 middle;
uniform vec2 reach;
uniform vec2 turn;
uniform vec3 tint;
uniform vec4 paper;
out vec4 color;
void main() {
  vec2 d = gl_FragCoord.xy - middle;
  vec2 own = vec2(d.x * turn.x - d.y * turn.y, -d.x * turn.y - d.y * turn.x);   // along the picture's own sides, downward
  if (abs(own.x) > reach.x || abs(own.y) > reach.y) discard;
  vec2 uv = own / (2.0 * reach) + 0.5;
  // (half a level sharper than the GPU would choose: a picture seen near its own size stays crisp)
  color = vec4(mix(texture(picture, uv, -0.5).rgb, paper.rgb, paper.a) * tint, 1.0);
}`;

function prepare(gl) {
  const program = gl.createProgram();
  if (!program) return null;
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(kind);
    if (!shader) { gl.deleteProgram(program); return null; }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { gl.deleteProgram(program); return null; }
  const at = name => gl.getUniformLocation(program, name);
  return {program, picture:at("picture"), middle:at("middle"), reach:at("reach"), turn:at("turn"), tint:at("tint"), paper:at("paper")};
}

// `leaf` is the sheet; `repaint` asks for the glass to be painted again where it stands.
export function createPictures(leaf, repaint) {
  const scene = leaf.closest(".scene") || leaf;   // the sheet and the desk it lies on
  const copies = new Map();   // a larger copy's address -> {state, image, texture, used}
  const own = new Map();      // an element -> {texture, source, used}: the copy already on the page
  const wood = new Map();     // a picture of the desk's -> {texture, width, height, at, used}
  let gl = null, shader = null, limit = 0, clock = 0, sitting = 0, plain = null, lamp = {image:""};

  function forget() {         // a new context, or a lost one: its textures went with it
    shader = plain = null;
    own.clear();
    wood.clear();
    for (const [address, copy] of copies) if (copy.state === "ready") copies.delete(address);
  }

  function fetchCopy(address) {
    let copy = copies.get(address);
    if (copy) return copy;
    copy = {state:"waiting", image:null, texture:null, used:clock};
    copies.set(address, copy);
    const during = sitting;
    setTimeout(() => {
      if (copies.get(address) !== copy) return;
      if (during !== sitting || copy.used !== clock) { copies.delete(address); return; }   // the glass has moved on
      copy.state = "loading";
      const image = new Image();
      image.decoding = "async";
      image.onload = () => { copy.image = image; copy.state = "decoded"; if (during === sitting) repaint(); };
      image.onerror = () => { copy.state = "failed"; };
      image.src = address;
    }, LINGER);
    return copy;
  }

  // Leave the program's unpack state as it was: it uploads its own ink with it.
  function upload(source, width, height, texture, mipmaps) {
    if (!width || !height) return null;
    if (Math.max(width, height) > limit) {    // larger than this GPU holds: a smaller drawing of it
      const fit = limit / Math.max(width, height);
      const smaller = document.createElement("canvas");
      smaller.width = Math.max(1, Math.round(width * fit));
      smaller.height = Math.max(1, Math.round(height * fit));
      const pen = smaller.getContext("2d");
      if (!pen) return null;
      try { pen.drawImage(source, 0, 0, smaller.width, smaller.height); } catch { return null; }
      source = smaller;
    }
    const flip = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL);
    const premultiply = gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL);
    const space = gl.getParameter(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL);
    const buffer = gl.getParameter(gl.PIXEL_UNPACK_BUFFER_BINDING);
    if (buffer) gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.BROWSER_DEFAULT_WEBGL);
    const made = texture || gl.createTexture();
    let ok = !!made;
    if (made) {
      gl.bindTexture(gl.TEXTURE_2D, made);
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
        if (mipmaps) gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      } catch {
        ok = false;         // (a picture from elsewhere that may not be read)
        if (!texture) gl.deleteTexture(made);
      }
    }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flip);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, space);
    if (buffer) gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, buffer);
    return ok ? made : null;
  }

  function largerCopy(img) {
    if (img.dataset.loupe) return new URL(img.dataset.loupe, document.baseURI).href;
    const link = img.closest("a[href]");
    return link && linked.test(link.getAttribute("href")) ? link.href : null;
  }

  function textureOf(element) {
    const still = element instanceof HTMLImageElement;
    if (still) {
      const address = largerCopy(element);
      if (address) {
        const copy = fetchCopy(address);
        copy.used = clock;
        if (copy.state === "decoded") {
          copy.texture = upload(copy.image, copy.image.naturalWidth, copy.image.naturalHeight, null, true);
          copy.state = copy.texture ? "ready" : "failed";
          copy.image = null;
        }
        if (copy.state === "ready") return copy.texture;
      }
    }
    // the copy on the page: a picture as loaded, a video or canvas as it stands now
    let held = own.get(element);
    if (!held) { held = {texture:null, source:"", used:clock}; own.set(element, held); }
    held.used = clock;
    const source = still ? element.currentSrc || element.src : "";
    if (still && held.texture && held.source === source) return held.texture;
    const [width, height] = still ? [element.naturalWidth, element.naturalHeight]
      : element instanceof HTMLVideoElement ? [element.videoWidth, element.videoHeight] : [element.width, element.height];
    const texture = upload(element, width, height, held.texture, still);
    if (!texture && held.texture) gl.deleteTexture(held.texture);
    held.texture = texture;
    held.source = source;
    return texture;
  }

  // One of the page's pictures of the desk, as it stands (read again now and then: they are lit late).
  function woodOf(canvas, now) {
    let held = wood.get(canvas);
    if (held && held.width === canvas.width && held.height === canvas.height && now - held.at < STALE) {
      held.used = clock;
      return held.texture;
    }
    const texture = upload(canvas, canvas.width, canvas.height, held ? held.texture : null, false);
    if (!texture) {
      if (held) { gl.deleteTexture(held.texture); wood.delete(canvas); }
      return null;
    }
    wood.set(canvas, {texture, width:canvas.width, height:canvas.height, at:now, used:clock});
    return texture;
  }

  // The desk's plain colour, for wherever no picture of it has come.
  function plainWood() {
    if (plain) return plain;
    const named = /^#([0-9a-f]{6})$/i.exec(getComputedStyle(document.documentElement).getPropertyValue("--desk").trim());
    const rgb = named ? parseInt(named[1], 16) : 0x30241a;
    const buffer = gl.getParameter(gl.PIXEL_UNPACK_BUFFER_BINDING);
    if (buffer) gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null);
    plain = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, plain);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([rgb >> 16, rgb >> 8 & 255, rgb & 255, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    if (buffer) gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, buffer);
    return plain;
  }

  // How far the room's lamp dims the desk at a point of the window: the page lays it over the
  // scene as a gradient to multiply by (.pool), and the glass's wood is dimmed by the same.
  function lampAt(px, py) {
    const pool = scene.querySelector(".pool");
    if (!pool) return [1, 1, 1];
    const style = getComputedStyle(pool);
    if (style.display === "none" || style.mixBlendMode !== "multiply") return [1, 1, 1];
    if (style.backgroundImage !== lamp.image) {
      lamp = {image:style.backgroundImage, stops:null};
      const shape = /^radial-gradient\(([\d.]+)% ([\d.]+)% at ([\d.]+)% ([\d.]+)%,/.exec(lamp.image);
      const stops = [...lamp.image.matchAll(/rgb\((\d+), (\d+), (\d+)\) ([\d.]+)%/g)].map(m => [m[4] / 100, m[1] / 255, m[2] / 255, m[3] / 255]);
      if (shape && stops.length > 1) Object.assign(lamp, {rx:shape[1] / 100, ry:shape[2] / 100, cx:shape[3] / 100, cy:shape[4] / 100, stops});
    }
    if (!lamp.stops) return [1, 1, 1];
    const box = pool.getBoundingClientRect();
    if (!box.width || !box.height) return [1, 1, 1];
    const far = Math.hypot((px - box.left - lamp.cx * box.width) / (lamp.rx * box.width), (py - box.top - lamp.cy * box.height) / (lamp.ry * box.height));
    const stops = lamp.stops;
    let k = 1;
    while (k < stops.length - 1 && stops[k][0] < far) k++;
    const [a, b] = [stops[k - 1], stops[k]];
    const t = Math.min(1, Math.max(0, (far - a[0]) / Math.max(1e-6, b[0] - a[0])));
    return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t];
  }

  function tidy() {
    for (const [element, held] of own) {
      if (held.used === clock) continue;
      if (held.texture) gl.deleteTexture(held.texture);
      own.delete(element);
    }
    for (const [canvas, held] of wood) {
      if (held.used === clock) continue;
      gl.deleteTexture(held.texture);
      wood.delete(canvas);
    }
    if (copies.size <= KEEP) return;
    const idle = [...copies].filter(([, copy]) => copy.used !== clock && copy.state !== "loading" && copy.state !== "waiting").sort((a, b) => a[1].used - b[1].used);
    for (const [address, copy] of idle.slice(0, copies.size - KEEP)) {
      if (copy.texture) gl.deleteTexture(copy.texture);
      copies.delete(address);
    }
  }

  const across = (box, left, top, span) => box.right > left && box.left < left + span && box.bottom > top && box.top < top + span;

  // Where a thing lies: its box, and within it its own size and how far the page has turned it.
  function lie(element, box) {
    let angle = 0, wide = 1, tall = 1;
    for (let e = element; e && e !== scene; e = e.parentElement) {
      const turned = getComputedStyle(e).transform;
      if (!turned || turned === "none") continue;
      const m = new DOMMatrixReadOnly(turned);
      angle += Math.atan2(m.b, m.a);
      wide *= Math.hypot(m.a, m.b);
      tall *= Math.hypot(m.c, m.d);
    }
    return {box, x:(box.left + box.right) / 2, y:(box.top + box.bottom) / 2,
      w:(element.offsetWidth || box.width) * wide, h:(element.offsetHeight || box.height) * tall, cos:Math.cos(angle), sin:Math.sin(angle)};
  }
  const level = box => ({box, x:(box.left + box.right) / 2, y:(box.top + box.bottom) / 2, w:box.right - box.left, h:box.bottom - box.top, cos:1, sin:0});

  // The colour a thing has behind it, if it has one of its own.
  function colourOf(element) {
    const c = /^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)$/.exec(getComputedStyle(element).backgroundColor);
    return c && (c[4] === undefined || Number(c[4]) > 0.5) ? [c[1] / 255, c[2] / 255, c[3] / 255] : null;
  }

  // The pictures under the glass and the paper they lie on, in the order the page lays them down.
  function under(left, top, span) {
    const seen = [], laid = new Set();
    const sheet = (paper) => {
      if (laid.has(paper)) return;
      laid.add(paper);
      const box = paper.getBoundingClientRect();
      const colour = across(box, left, top, span) && colourOf(paper);
      if (colour) seen.push({paper:colour, at:lie(paper, box)});
    };
    for (const element of scene.querySelectorAll("[data-loupe-paper], img, .raw video, .raw canvas")) {
      if (element.hasAttribute("data-loupe-paper")) { sheet(element); continue; }
      if (element instanceof HTMLImageElement ? !element.complete || !element.naturalWidth
        : element instanceof HTMLVideoElement && element.readyState < 2) continue;
      const box = element.getBoundingClientRect();
      if (box.width < 48 || box.height < 48 || !across(box, left, top, span)) continue;
      const style = getComputedStyle(element);
      if (style.visibility === "hidden" || Number(style.opacity) < 0.05) continue;
      // what holds it, outermost first: up to the sheet or the desk, which the program and the wood answer for
      const holders = [];
      for (let e = element.parentElement; e && e !== scene && e !== leaf && e.localName !== "article"; e = e.parentElement) holders.unshift(e);
      holders.forEach(sheet);
      seen.push({element, at:lie(element, box)});
    }
    return seen;
  }

  // The page's pictures of the desk that lie under the glass, the finest first; nothing where
  // the glass is wholly on the sheet.
  function deskUnder(left, top, span) {
    const sheet = leaf.getBoundingClientRect();
    if (left >= sheet.left + EDGE && left + span <= sheet.right - EDGE && top >= sheet.top + EDGE && top + span <= sheet.bottom - EDGE) return null;
    const lit = [];
    for (const kind of ["canvas.dk.on", "canvas.far.on", "canvas.desk"]) {
      for (const canvas of scene.querySelectorAll(".strips " + kind)) {
        if (!canvas.width || !canvas.height) continue;
        const box = canvas.getBoundingClientRect();
        if (across(box, left, top, span)) lit.push([canvas, box]);
      }
    }
    return lit;
  }

  // (x, y): the middle of the glass in the window. span: how much of the page it covers, in CSS
  // pixels. side: that span in the scene's pixels. crop: where the span's square begins in the
  // framebuffer, as the program hands it to the lens. Answers whether anything under the glass
  // is moving, so that the glass is kept up with it.
  function paint(context, side, x, y, span, cropX, cropY) {
    let moving = false;
    try {
      if (context !== gl) {
        gl = context;
        forget();
        limit = gl.getParameter(gl.MAX_TEXTURE_SIZE);
        gl.canvas.addEventListener?.("webglcontextlost", forget);
      }
      if (gl.isContextLost()) return false;
      clock++;
      const left = x - span / 2, top = y - span / 2, scale = side / span;
      const lit = deskUnder(left, top, span);
      const seen = under(left, top, span);
      if (!lit && !seen.length) return false;
      shader ||= prepare(gl);
      if (!shader) return false;
      const was = {scissor:gl.isEnabled(gl.SCISSOR_TEST), box:gl.getParameter(gl.SCISSOR_BOX), blend:gl.isEnabled(gl.BLEND),
        unit:gl.getParameter(gl.ACTIVE_TEXTURE), program:gl.getParameter(gl.CURRENT_PROGRAM), view:gl.getParameter(gl.VIEWPORT),
        mix:[gl.BLEND_SRC_RGB, gl.BLEND_DST_RGB, gl.BLEND_SRC_ALPHA, gl.BLEND_DST_ALPHA].map(p => gl.getParameter(p)),
        sum:[gl.getParameter(gl.BLEND_EQUATION_RGB), gl.getParameter(gl.BLEND_EQUATION_ALPHA)]};
      gl.activeTexture(gl.TEXTURE0);
      const bound = gl.getParameter(gl.TEXTURE_BINDING_2D);
      gl.useProgram(shader.program);
      gl.uniform1i(shader.picture, 0);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.enable(gl.SCISSOR_TEST);
      const glassLeft = Math.floor(cropX), glassBottom = Math.floor(cropY);
      const lay = (texture, at, colour) => {   // a picture (or plain paper), where it falls in the scene
        const box = at.box;
        const x0 = cropX + (box.left - left) * scale, x1 = cropX + (box.right - left) * scale;
        const y0 = cropY + (top + span - box.bottom) * scale, y1 = cropY + (top + span - box.top) * scale;
        const l = Math.max(glassLeft, Math.floor(x0)), b = Math.max(glassBottom, Math.floor(y0));
        const r = Math.min(glassLeft + side + 1, Math.ceil(x1)), t = Math.min(glassBottom + side + 1, Math.ceil(y1));
        if (r <= l || t <= b) return;
        gl.scissor(l, b, r - l, t - b);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.uniform2f(shader.middle, cropX + (at.x - left) * scale, cropY + (top + span - at.y) * scale);
        gl.uniform2f(shader.reach, at.w * scale / 2, at.h * scale / 2);
        gl.uniform2f(shader.turn, at.cos, at.sin);
        if (colour) gl.uniform4f(shader.paper, colour[0], colour[1], colour[2], 1);
        else gl.uniform4f(shader.paper, 0, 0, 0, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      if (lit) {
        // Under what is there: the scene's own alpha says where the sheet is, its edge and its shadow.
        gl.enable(gl.BLEND);
        gl.blendEquation(gl.FUNC_ADD);
        gl.blendFuncSeparate(gl.ONE_MINUS_DST_ALPHA, gl.ONE, gl.ONE_MINUS_DST_ALPHA, gl.ONE);
        const dim = lampAt(x, y);
        gl.uniform3f(shader.tint, dim[0], dim[1], dim[2]);
        const now = performance.now();
        for (const [canvas, box] of lit) {
          const texture = woodOf(canvas, now);
          if (texture) lay(texture, level(box));
        }
        lay(plainWood(), level({left, right:left + span, top, bottom:top + span}));
      }
      gl.disable(gl.BLEND);
      gl.uniform3f(shader.tint, 1, 1, 1);
      for (const {element, paper, at} of seen) {
        if (paper) { lay(plainWood(), at, paper); continue; }
        const texture = textureOf(element);
        if (!texture) continue;
        if (element instanceof HTMLVideoElement && !element.paused && !element.ended) moving = true;
        lay(texture, at);
      }
      gl.bindTexture(gl.TEXTURE_2D, bound);
      gl.activeTexture(was.unit);
      gl.useProgram(was.program);
      gl.viewport(was.view[0], was.view[1], was.view[2], was.view[3]);
      gl.scissor(was.box[0], was.box[1], was.box[2], was.box[3]);
      if (!was.scissor) gl.disable(gl.SCISSOR_TEST);
      gl.blendEquationSeparate(was.sum[0], was.sum[1]);
      gl.blendFuncSeparate(was.mix[0], was.mix[1], was.mix[2], was.mix[3]);
      if (was.blend) gl.enable(gl.BLEND);
      tidy();
      gl.getError();          // the lens gives up on any error it finds: none of ours is left for it
    } catch {
      // the ink alone, as before
    }
    return moving;
  }

  function release() {
    if (gl && !gl.isContextLost()) {
      for (const copy of copies.values()) if (copy.texture) gl.deleteTexture(copy.texture);
      for (const held of own.values()) if (held.texture) gl.deleteTexture(held.texture);
      for (const held of wood.values()) gl.deleteTexture(held.texture);
      if (plain) gl.deleteTexture(plain);
    }
    sitting++;
    copies.clear();
    forget();
  }

  // A picture loads a new file or finishes fading in, a still video is moved, or a script says
  // its canvas has changed.
  for (const type of ["load", "loadeddata", "seeked", "transitionend"]) scene.addEventListener(type, repaint, true);
  window.addEventListener("scriptorium-pictures", repaint);

  return {paint, release};
}
