import { AmbientLight, BufferGeometry, Color, DirectionalLight, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, Path, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, Shape, Vector2, WebGLRenderer } from 'three'
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import { EMBLEM, TAG, WORD } from './logo-paths.ts'

const area = (p: Vector2[]) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a.x * b.y - b.x * a.y }, 0) / 2
const inside = (q: Vector2, p: Vector2[]) => p.reduce((c, a, i) => { const b = p[(i + 1) % p.length]; return a.y > q.y !== b.y > q.y && q.x < ((b.x - a.x) * (q.y - a.y)) / (b.y - a.y) + a.x ? !c : c }, false)

/** Outlines that sit inside another outline are its holes. */
function shapes(d: string) {
  const loops = d.split('M').slice(1).map(s => s.replace('Z', '').split(' ').map(p => { const [x, y] = p.split(','); return new Vector2(+x, -y) }))
  const outer = loops.filter(l => !loops.some(o => o !== l && Math.abs(area(o)) > Math.abs(area(l)) && inside(l[0], o)))
  return outer.map(o => { const s = new Shape(o); s.holes.push(...loops.filter(l => l !== o && !outer.includes(l) && inside(l[0], o)).map(l => new Path(l))); return s })
}

function solid(shape: Shape, depth: number, bevel: number, bend = false): BufferGeometry {
  const g = new ExtrudeGeometry(shape, { depth, bevelThickness: bevel, bevelSize: bevel * 0.7, bevelOffset: -bevel * 0.35, bevelSegments: 3, curveSegments: 1 })
  g.translate(0, 0, -depth / 2)
  if (bend) {
    // Twist the flat outline so that one diagonal of the ribbon rises over the other and the loops sweep round.
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 530, y = (p.getY(i) - 126) / 190; p.setZ(i, p.getZ(i) + 105 * Math.tanh(1.6 * x * y) - 40 * x * x) }
  }
  return toCreasedNormals(g, 0.6)
}

/** A dark green studio with warm lamps: polished gold only looks like gold when it has something to reflect. */
function studio(r: WebGLRenderer) {
  const s = new Scene(); s.background = new Color('#1a3326')
  const lamp = (x: number, y: number, z: number, w: number, h: number, c: string, k: number) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m) }
  lamp(-6, 7, 5, 7, 4, '#fff6e4', 11); lamp(7, 3, 4, 2, 9, '#ffedcb', 7); lamp(0, -7, 5, 12, 2, '#e8b56a', 4); lamp(-8, -1, 2, 2, 7, '#ffe6b8', 4.5); lamp(2, 2, 10, 9, 1.4, '#fff', 3.5); lamp(0, 2, -9, 14, 3, '#ffdf9e', 3)
  const g = new PMREMGenerator(r), t = g.fromScene(s, 0.03).texture; g.dispose()
  return t
}

const ease = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 4
export type Logo3D = { stop: () => void; at: (seconds: number) => void }

/** Draws the logo on a canvas. `intro` plays the opening once; otherwise it sways, turns now and then, and follows the pointer. */
export function startLogo(canvas: HTMLCanvasElement, { intro = false, still = false }: { intro?: boolean; still?: boolean } = {}): Logo3D {
  const r = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  const scene = new Scene(), cam = new PerspectiveCamera(26, 1, 100, 9000), all = new Group(), emblem = new Group(), word = new Group(), tag = new Group()
  scene.environment = studio(r)
  const key = new DirectionalLight('#fff0cf', 1.4); key.position.set(-500, 700, 900); scene.add(key, new AmbientLight('#e8b765', 0.25), all)
  const gold = new MeshStandardMaterial({ color: '#ecca8c', metalness: 1, roughness: 0.29 }), fine = new MeshStandardMaterial({ color: '#f0d09a', metalness: 0.7, roughness: 0.42, transparent: true })
  const ring = new Mesh(solid(shapes(EMBLEM)[0], 20, 3.2, true), gold)
  ring.position.y = -126; emblem.position.y = 126; emblem.add(ring); all.add(emblem, word, tag)
  // Letters turn about their own centres, so each mesh is moved to its middle.
  const letters = shapes(WORD).map(s => { const g = solid(s, 14, 2.4); g.computeBoundingBox(); const b = g.boundingBox!, x = (b.min.x + b.max.x) / 2, y = (b.min.y + b.max.y) / 2; g.translate(-x, -y, 0); const m = new Mesh(g, gold.clone()); m.position.set(x, y, 0); word.add(m); return m }).sort((a, b) => a.position.x - b.position.x)
  for (const s of shapes(TAG)) tag.add(new Mesh(solid(s, 5, 0.8), fine))

  let px = 0, py = 0, sx = 0, sy = 0, extra = 0, spin = 0, raf = 0, t0 = 0, last = 0, seen = true, dead = false
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(w, h, false); cam.aspect = w / h
    const need = Math.max(1210 / cam.aspect, 760)
    cam.position.set(0, -5, need / 2 / Math.tan((cam.fov * Math.PI) / 360) + 60); cam.lookAt(0, -5, 0); cam.updateProjectionMatrix()
  }
  const draw = (t: number) => {
    let ry = still ? -0.32 : Math.sin(t * 0.6) * 0.42, rx = still ? 0.1 : Math.sin(t * 0.43) * 0.1
    if (intro) {
      const e = ease(t / 1.9); ry = (1 - e) * -4.4; rx = (1 - e) * 0.7
      emblem.scale.setScalar(0.35 + 0.65 * e); emblem.position.z = (1 - e) * -500
      letters.forEach((m, i) => { const k = ease((t - 0.85 - i * 0.09) / 0.9); m.rotation.y = (1 - k) * -1.9; m.position.z = (1 - k) * 320; m.scale.setScalar(Math.max(0.001, k)) })
      fine.opacity = ease((t - 1.7) / 0.8); tag.position.y = (1 - fine.opacity) * -24
    } else if (!still) {
      // One full turn every eleven seconds, plus any the visitor asks for by tapping.
      const c = (t + 7) % 11, k = Math.min(1, c / 2.4); ry += (k * k * (3 - 2 * k)) * Math.PI * 2
      sx += (px - sx) * 0.07; sy += (py - sy) * 0.07; spin += (extra - spin) * 0.05; ry += sx * 0.45 + spin; rx += sy * 0.3
      word.rotation.set(sy * 0.14, sx * 0.22 + Math.sin(t * 0.6) * 0.12, 0); tag.rotation.copy(word.rotation)
    }
    emblem.rotation.set(rx, ry, 0)
    scene.environmentRotation.y = still ? 0.4 : t * 0.35
    r.render(scene, cam)
  }
  // A device that cannot keep up gets a still logo, so that it never slows the practice down.
  let slow = 0
  const loop = (now: number) => {
    raf = 0
    if (dead) return
    if (!intro && last && now - last < 30) { raf = requestAnimationFrame(loop); return }
    if (!intro && last) { slow = now - last > 90 ? slow + 1 : 0; if (slow > 3) still = true }
    t0 += Math.min(intro ? 1000 : 50, now - (last || now)); last = now; draw(t0 / 1000)
    if (seen && !document.hidden && !still) raf = requestAnimationFrame(loop)
  }
  const wake = () => { last = 0; if (!still && !raf && !dead && seen && !document.hidden) raf = requestAnimationFrame(loop) }
  const move = (e: PointerEvent) => { px = (e.clientX / innerWidth) * 2 - 1; py = (e.clientY / innerHeight) * 2 - 1 }
  const tap = () => { extra += Math.PI * 2 }
  const ro = new ResizeObserver(() => { size(); if (still) draw(0); else wake() }), io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake() })
  size(); ro.observe(canvas); io.observe(canvas); document.addEventListener('visibilitychange', wake)
  if (!still && !intro) { addEventListener('pointermove', move, { passive: true }); canvas.addEventListener('click', tap) }
  if (still) draw(0); else wake()
  return {
    at: s => { cancelAnimationFrame(raf); seen = false; draw(s) },
    stop: () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', wake); removeEventListener('pointermove', move); canvas.removeEventListener('click', tap); scene.traverse(o => { if (o instanceof Mesh) { o.geometry.dispose(); o.material.dispose() } }); scene.environment?.dispose(); r.dispose(); r.forceContextLoss() },
  }
}
