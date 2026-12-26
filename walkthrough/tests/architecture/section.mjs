// Cuts the finished 3D model like an architect's section, and measures it. Everything here runs inside the page (installSection is
// passed to page.evaluate), so what is measured is what a visitor sees, not the data it was drawn from.
//
// section.cut(rect, y, {up, what}) looks at the model from the height y, straight down (or up), over rect = [x0,z0,x1,z1] in metres.
// It works on a grid of 2 cm squares, and answers for any point:
//   solid(x,z)  the cut passes through something there: a wall, a pillar, a piece of furniture
//   level(x,z)  the height of the first surface below (or above) the cut, in metres. NaN when there is nothing within `reach`.
// what: 'building' leaves out furniture and woodwork; 'furniture' and 'joinery' (door leaves, window bars, tables) show only that; 'all'.
export function installSection() {
 const {T, scene, renderer, rooms} = viewModel(), furniture = new Set(rooms.map(r => r.group))
 scene.updateMatrixWorld(true)
 // Everything that is hidden or thinned out for speed is switched on for the measurement, and put back after it.
 const meshes = []
 const walk = (o, inRoom) => {
  const room = inRoom || furniture.has(o)
  if (o.isMesh && (!o.material.transparent || o.material.alphaTest > 0) && !o.material.isShaderMaterial) meshes.push({o, room})
  for (const c of o.children) walk(c, room)
 }
 walk(scene, false)
 // A point is inside something when, looking straight on from it, more surfaces are left than entered. That holds for shapes that overlap
 // or touch. Open surfaces (the ground, a picture on a wall) take no part in the count, but they do give a level.
 const sign = {value: 1}, shader = closed => new T.ShaderMaterial({side: T.DoubleSide, depthTest: false, depthWrite: false, transparent: true, blending: T.CustomBlending, blendEquation: T.AddEquation, blendEquationAlpha: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor,
  uniforms: {sign}, vertexShader: `varying float h;void main(){vec4 p=vec4(position,1.);
   #ifdef USE_INSTANCING
   p=instanceMatrix*p;
   #endif
   p=modelMatrix*p;h=p.y;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader: `varying float h;uniform float sign;void main(){gl_FragColor=vec4(${closed ? 'gl_FrontFacing?-1.:1.' : '0.'},0.,0.,${closed ? 'gl_FrontFacing?h*sign:-900.' : 'h*sign'});}`})
 const solidShader = shader(true), openShader = shader(false), closed = new Map()
 // The areas of a closed shape's faces, as vectors, add up to nothing.
 const isClosed = g => {
  if (!closed.has(g)) {
   const p = g.attributes.position, idx = g.index, n = idx ? idx.count : p.count, a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), sum = new T.Vector3(); let all = 0
   for (let i = 0; i < n; i += 3) {const [u, v, w] = [0, 1, 2].map(k => idx ? idx.getX(i + k) : i + k); a.fromBufferAttribute(p, u); b.fromBufferAttribute(p, v).sub(a); c.fromBufferAttribute(p, w).sub(a); b.cross(c); sum.add(b); all += b.length()}
   closed.set(g, sum.length() < all * 1e-3)
  }
  return closed.get(g)
 }
 const mirrored = new T.Matrix4(), camera = new T.OrthographicCamera(), clear = new T.Color()
 const bounds = m => {
  const b = new T.Box3(), g = m.o.geometry; if (!g.boundingBox) g.computeBoundingBox()
  if (m.o.isInstancedMesh) {for (let i = 0; i < m.o.instanceMatrix.count; i++) {m.o.getMatrixAt(i, mirrored); b.union(g.boundingBox.clone().applyMatrix4(mirrored))}} else b.copy(g.boundingBox)
  return b.applyMatrix4(m.o.matrixWorld)
 }
 for (const m of meshes) m.bounds = bounds(m)
 // One light scene of plain copies: no culling, no layers, no level of detail.
 const cutScene = new T.Scene(); cutScene.matrixWorldAutoUpdate = false
 for (const m of meshes) {
  const {o} = m, look = isClosed(o.geometry) ? solidShader : openShader, c = o.isInstancedMesh ? new T.InstancedMesh(o.geometry, look, 0) : new T.Mesh(o.geometry, look)
  if (o.isInstancedMesh) {c.instanceMatrix = o.instanceMatrix; c.count = o.instanceMatrix.count}
  c.matrixAutoUpdate = false; c.matrixWorld.copy(o.matrixWorld); c.matrixWorldAutoUpdate = false; c.frustumCulled = false; m.copy = c; cutScene.add(c)
  m.kind = m.room ? 'furniture' : o.material.userData.joinery ? 'joinery' : 'building'
 }
 const TILE = 1024, target = new T.WebGLRenderTarget(TILE, TILE, {type: T.FloatType, magFilter: T.NearestFilter, minFilter: T.NearestFilter}), data = new Float32Array(TILE * TILE * 4)
 const NOTHING = -32768, SOLID = 32767
 window.section = {
  rooms: rooms.map(({group, ...r}) => r),
  cut([x0, z0, x1, z1], y, {up = false, what = 'building', reach = 4.5, step = .02} = {}) {
   // Stored as one number for each square: a height in millimetres, or one of the two marks above.
   const W = Math.round((x1 - x0) / step), H = Math.round((z1 - z0) / step), grid = new Int16Array(W * H).fill(NOTHING), size = TILE * step
   const lo = up ? y : y - reach, hi = up ? y + reach : y
   const was = renderer.getRenderTarget(), shadow = renderer.shadowMap.autoUpdate; renderer.getClearColor(clear); const alpha = renderer.getClearAlpha()
   renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(target); renderer.setClearColor(0, -900); sign.value = up ? -1 : 1
   camera.left = -size / 2; camera.right = size / 2; camera.top = size / 2; camera.bottom = -size / 2; camera.near = 0; camera.far = 200 // Never cuts through a shape, which would spoil the count.
   for (let a = 0; a < W; a += TILE) for (let b = 0; b < H; b += TILE) {
    const X = x0 + a * step, Z = z0 + b * step; let any = false
    for (const m of meshes) any = (m.copy.visible = (what === 'all' || m.kind === what) && m.bounds.max.x > X && m.bounds.min.x < X + size && m.bounds.max.z > Z && m.bounds.min.z < Z + size && m.bounds.max.y > lo && m.bounds.min.y < hi) || any
    if (!any) continue
    camera.position.set(X + size / 2, y, Z + size / 2); camera.up.set(0, 0, up ? 1 : -1); camera.lookAt(X + size / 2, up ? y + 1 : y - 1, Z + size / 2); camera.updateMatrixWorld(true); camera.updateProjectionMatrix()
    renderer.clear(); renderer.render(cutScene, camera); renderer.readRenderTargetPixels(target, 0, 0, TILE, TILE, data)
    // Rows come bottom first. Looking down, the top of the picture is -z; looking up, it is +z, and left and right change places.
    for (let j = 0; j < TILE && b + j < H; j++) for (let i = 0; i < TILE && a + i < W; i++) {
     const q = ((up ? j : TILE - 1 - j) * TILE + i) * 4; grid[(b + j) * W + a + i] = data[q] > .5 ? SOLID : Math.abs(data[q + 3] * sign.value - y) > reach ? NOTHING : Math.round(data[q + 3] * sign.value * 1000)}
   }
   renderer.setRenderTarget(was); renderer.setClearColor(clear, alpha); renderer.shadowMap.autoUpdate = shadow
   const at = (x, z) => {const i = Math.floor((x - x0) / step), j = Math.floor((z - z0) / step); return i < 0 || j < 0 || i >= W || j >= H ? NOTHING : grid[j * W + i]}
   return {W, H, step, solid: (x, z) => at(x, z) === SOLID, level: (x, z) => {const v = at(x, z); return v === SOLID || v === NOTHING ? NaN : v / 1000}}
  }}
 return {meshes: meshes.length, rooms: rooms.length}
}
