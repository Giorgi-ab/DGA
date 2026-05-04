// 3D linear network artwork — rotating wireframe globe with data nodes.
// Pure SVG with manual 3D projection (orthographic). Editorial line work.
const { useEffect, useRef, useState } = React;

// --- 3D math helpers ---
function rotY(p, a){ const c=Math.cos(a), s=Math.sin(a); return {x: p.x*c + p.z*s, y: p.y, z: -p.x*s + p.z*c}; }
function rotX(p, a){ const c=Math.cos(a), s=Math.sin(a); return {x: p.x, y: p.y*c - p.z*s, z: p.y*s + p.z*c}; }
function project(p, cx, cy, scale){
  // simple orthographic + perspective hint via z
  const persp = 1 + p.z * 0.0008;
  return { x: cx + p.x * scale * persp, y: cy + p.y * scale * persp, z: p.z };
}

// Generate sphere wireframe points (lat/lon grid)
function sphereGrid(radius, latSteps=10, lonSteps=18){
  const pts = [];
  for(let i=0; i<=latSteps; i++){
    const lat = (i/latSteps - 0.5) * Math.PI;
    const ring = [];
    for(let j=0; j<lonSteps; j++){
      const lon = (j/lonSteps) * Math.PI * 2;
      ring.push({
        x: radius * Math.cos(lat) * Math.cos(lon),
        y: radius * Math.sin(lat),
        z: radius * Math.cos(lat) * Math.sin(lon),
      });
    }
    pts.push(ring);
  }
  return pts;
}

// Curated "node" positions on the sphere — like cities on a globe
const NODE_LATLON = [
  [ 41.7,  44.8, 'TBS'],   // Tbilisi (HQ)
  [ 38.9, -77.0, 'WDC'],   // Washington DC
  [ 59.4,  24.7, 'TLL'],   // Tallinn
  [ 51.5,  -0.1, 'LON'],   // London
  [ 48.8,   2.3, 'PAR'],   // Paris
  [ 52.5,  13.4, 'BER'],   // Berlin
  [ 35.7, 139.7, 'TYO'],   // Tokyo
  [ -33.9, 151.2, 'SYD'],  // Sydney
  [ -23.5, -46.6, 'SAO'],  // São Paulo
  [ 28.6,  77.2, 'DEL'],   // Delhi
  [ 1.35, 103.8, 'SIN'],   // Singapore
  [ 19.4, -99.1, 'MEX'],   // Mexico City
];

function latLonToXYZ(lat, lon, r){
  const phi = (90 - lat) * Math.PI / 180;
  const theta = (lon + 180) * Math.PI / 180;
  return {
    x: -r * Math.sin(phi) * Math.cos(theta),
    y:  r * Math.cos(phi),
    z:  r * Math.sin(phi) * Math.sin(theta),
  };
}

// Connection pairs between key nodes
const CONNECTIONS = [
  [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 9],
  [1, 8], [1, 11], [1, 3],
  [2, 5], [2, 3],
  [6, 10], [6, 7],
  [9, 10], [10, 7], [8, 11],
];

// Build a curved 3D arc between two points on the sphere surface
function arcPoints(a, b, steps=24, lift=1.25){
  const pts = [];
  for(let i=0; i<=steps; i++){
    const t = i/steps;
    // SLERP-ish interpolation
    const x = a.x*(1-t) + b.x*t;
    const y = a.y*(1-t) + b.y*t;
    const z = a.z*(1-t) + b.z*t;
    const len = Math.sqrt(x*x + y*y + z*z) || 1;
    // bulge factor — peaks at t=0.5
    const bulge = 1 + (Math.sin(Math.PI * t) * (lift - 1));
    const r = (Math.sqrt(a.x*a.x+a.y*a.y+a.z*a.z) * bulge);
    pts.push({ x: x/len * r, y: y/len * r, z: z/len * r });
  }
  return pts;
}

function NetworkArtwork({ width = 520, height = 520, autoRotate = true, color = '#09114C', accent = '#C8341E', interactive = true }) {
  const [t, setT] = useState(0);
  const [mouse, setMouse] = useState({ x: 0, y: 0, active: false });
  const rafRef = useRef();
  const lastRef = useRef(performance.now());
  const tRef = useRef(0);

  useEffect(() => {
    if (!autoRotate) return;
    const tick = (now) => {
      const dt = (now - lastRef.current) / 1000;
      lastRef.current = now;
      tRef.current += dt * 0.18; // rotation speed
      setT(tRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [autoRotate]);

  const cx = width / 2;
  const cy = height / 2;
  const R = Math.min(width, height) * 0.36;

  // rotation angles — auto + mouse offset
  const rotYa = t + (mouse.active ? mouse.x * 0.6 : 0);
  const rotXa = -0.35 + (mouse.active ? mouse.y * 0.4 : 0);

  const transform = (p) => {
    const a = rotY(p, rotYa);
    const b = rotX(a, rotXa);
    return project(b, cx, cy, 1);
  };

  // sphere wireframe
  const grid = sphereGrid(R, 8, 24);

  // latitude rings (horizontal)
  const latRings = grid.map(ring => ring.map(transform));

  // longitude rings (vertical) — pick every Nth column
  const lonRings = [];
  const lonStep = 3;
  for(let j=0; j<grid[0].length; j+=lonStep){
    const ring = grid.map(r => r[j]);
    lonRings.push(ring.map(transform));
  }

  // nodes
  const nodes = NODE_LATLON.map(([lat, lon, code]) => ({
    pos: latLonToXYZ(lat, lon, R),
    code,
  }));
  const nodesProj = nodes.map(n => ({ ...n, p: transform(n.pos) }));

  // connections — drawn as curved arcs
  const arcs = CONNECTIONS.map(([i, j], idx) => {
    const pts = arcPoints(nodes[i].pos, nodes[j].pos, 28, 1.22).map(transform);
    return { pts, idx, key: `${i}-${j}` };
  });

  const onMove = (e) => {
    if (!interactive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setMouse({
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
      active: true,
    });
  };
  const onLeave = () => setMouse({ x: 0, y: 0, active: false });

  // path builder
  const toPath = (pts) => pts.map((p, i) => (i === 0 ? `M${p.x.toFixed(2)},${p.y.toFixed(2)}` : `L${p.x.toFixed(2)},${p.y.toFixed(2)}`)).join(' ');

  // path with depth-based opacity segmenting (we split into front/back)
  const renderRing = (pts, key, baseOpacity) => {
    // close ring
    const closed = [...pts, pts[0]];
    return (
      <path
        key={key}
        d={toPath(closed)}
        fill="none"
        stroke={color}
        strokeWidth="0.6"
        strokeOpacity={baseOpacity}
      />
    );
  };

  return (
    <div
      style={{ position: 'relative', width: '100%', height: '100%', display: 'block' }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style={{ display: 'block', width: '100%', height: '100%', overflow: 'visible' }}>
        <defs>
          <radialGradient id="net-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={color} stopOpacity="0.05" />
            <stop offset="70%" stopColor={color} stopOpacity="0.0" />
          </radialGradient>
          <filter id="soft-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="0.6" />
          </filter>
        </defs>

        {/* faint backdrop circle */}
        <circle cx={cx} cy={cy} r={R * 1.18} fill="url(#net-glow)" />
        <circle cx={cx} cy={cy} r={R * 1.05} fill="none" stroke={color} strokeOpacity="0.12" strokeWidth="0.5" strokeDasharray="2 4" />
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={color} strokeOpacity="0.18" strokeWidth="0.6" />

        {/* tick marks around the equator */}
        {Array.from({ length: 36 }).map((_, i) => {
          const a = (i / 36) * Math.PI * 2;
          const r1 = R * 1.05, r2 = R * 1.08;
          const x1 = cx + Math.cos(a) * r1, y1 = cy + Math.sin(a) * r1;
          const x2 = cx + Math.cos(a) * r2, y2 = cy + Math.sin(a) * r2;
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeOpacity={i % 9 === 0 ? 0.5 : 0.18} strokeWidth="0.6" />;
        })}

        {/* latitude rings */}
        {latRings.map((ring, i) => renderRing(ring, `lat-${i}`, 0.18))}

        {/* longitude rings */}
        {lonRings.map((ring, i) => renderRing(ring, `lon-${i}`, 0.13))}

        {/* connection arcs */}
        {arcs.map(({ pts, key }) => {
          // average z for stroke opacity
          const avgZ = pts.reduce((s, p) => s + p.z, 0) / pts.length;
          const front = avgZ > -R * 0.2;
          return (
            <path
              key={key}
              d={toPath(pts)}
              fill="none"
              stroke={color}
              strokeWidth={front ? 0.9 : 0.5}
              strokeOpacity={front ? 0.65 : 0.18}
              strokeLinecap="round"
            />
          );
        })}

        {/* moving pulse along an arc */}
        {arcs.slice(0, 4).map(({ pts, key }, i) => {
          const phase = (t * 0.35 + i * 0.25) % 1;
          const idx = Math.floor(phase * (pts.length - 1));
          const p = pts[idx];
          if (!p) return null;
          const front = p.z > -R * 0.2;
          if (!front) return null;
          return (
            <g key={`pulse-${key}`}>
              <circle cx={p.x} cy={p.y} r="3.4" fill={accent} opacity="0.25" />
              <circle cx={p.x} cy={p.y} r="1.6" fill={accent} />
            </g>
          );
        })}

        {/* nodes */}
        {nodesProj.map((n, i) => {
          const front = n.p.z > -R * 0.15;
          const isHQ = i === 0;
          return (
            <g key={i} opacity={front ? 1 : 0.25}>
              {/* halo */}
              {isHQ && (
                <circle cx={n.p.x} cy={n.p.y} r="9" fill="none" stroke={accent} strokeOpacity="0.5" strokeWidth="0.7">
                  <animate attributeName="r" values="6;14;6" dur="2.4s" repeatCount="indefinite" />
                  <animate attributeName="stroke-opacity" values="0.6;0;0.6" dur="2.4s" repeatCount="indefinite" />
                </circle>
              )}
              <circle cx={n.p.x} cy={n.p.y} r={isHQ ? 3.4 : 2} fill={isHQ ? accent : color} />
              <circle cx={n.p.x} cy={n.p.y} r={isHQ ? 5.2 : 3} fill="none" stroke={isHQ ? accent : color} strokeOpacity="0.35" strokeWidth="0.6" />
              {front && (
                <text
                  x={n.p.x + 8}
                  y={n.p.y + 3.5}
                  fill={isHQ ? accent : color}
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="8"
                  letterSpacing="0.06em"
                  opacity={isHQ ? 1 : 0.75}
                >
                  {n.code}
                </text>
              )}
            </g>
          );
        })}

        {/* corner crosshairs — editorial fig brackets */}
        {[
          [10, 10, 1, 1], [width - 10, 10, -1, 1],
          [10, height - 10, 1, -1], [width - 10, height - 10, -1, -1],
        ].map(([x, y, dx, dy], i) => (
          <g key={`ch-${i}`} stroke={color} strokeOpacity="0.5" strokeWidth="0.8">
            <line x1={x} y1={y} x2={x + dx * 12} y2={y} />
            <line x1={x} y1={y} x2={x} y2={y + dy * 12} />
          </g>
        ))}
      </svg>
    </div>
  );
}

// --- second piece: a smaller wireframe diagram for a side cell ---
function WireDiagram({ width = 320, height = 220, color = '#09114C', accent = '#C8341E' }) {
  const [t, setT] = useState(0);
  const rafRef = useRef();
  const lastRef = useRef(performance.now());
  const tRef = useRef(0);

  useEffect(() => {
    const tick = (now) => {
      const dt = (now - lastRef.current) / 1000;
      lastRef.current = now;
      tRef.current += dt * 0.12;
      setT(tRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const cx = width / 2, cy = height / 2;
  const ang = t;

  // build a 3-tier hierarchy: 1 root, 4 mid, 8 leaves — laid out in 3D as concentric rings
  const nodes = [];
  // root
  nodes.push({ pos: { x: 0, y: -60, z: 0 }, kind: 'root' });
  // mid tier
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + ang * 0.5;
    nodes.push({ pos: { x: Math.cos(a) * 50, y: 0, z: Math.sin(a) * 50 }, kind: 'mid', mid: i });
  }
  // leaves
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - ang * 0.7;
    nodes.push({ pos: { x: Math.cos(a) * 80, y: 60, z: Math.sin(a) * 80 }, kind: 'leaf', mid: i % 4 });
  }

  const transform = (p) => {
    const a = rotY(p, ang * 0.4);
    const b = rotX(a, -0.5);
    return { x: cx + b.x, y: cy + b.y, z: b.z };
  };

  const nodesP = nodes.map(n => ({ ...n, p: transform(n.pos) }));

  // edges: root→mid, mid→leaf
  const edges = [];
  for (let i = 1; i <= 4; i++) edges.push([0, i]);
  for (let i = 0; i < 8; i++) edges.push([1 + (i % 4), 5 + i]);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" style={{ overflow: 'visible' }}>
      {/* baseline */}
      <line x1="20" y1={cy + 80} x2={width - 20} y2={cy + 80} stroke={color} strokeOpacity="0.2" strokeDasharray="2 3" />
      <line x1="20" y1={cy} x2={width - 20} y2={cy} stroke={color} strokeOpacity="0.1" />

      {edges.map(([a, b], i) => {
        const A = nodesP[a].p, B = nodesP[b].p;
        const front = (A.z + B.z) / 2 > -10;
        return (
          <line
            key={i}
            x1={A.x} y1={A.y} x2={B.x} y2={B.y}
            stroke={color}
            strokeOpacity={front ? 0.6 : 0.18}
            strokeWidth={front ? 0.8 : 0.5}
          />
        );
      })}
      {nodesP.map((n, i) => {
        const front = n.p.z > -10;
        const r = n.kind === 'root' ? 4 : n.kind === 'mid' ? 3 : 2;
        const fill = n.kind === 'root' ? accent : color;
        return (
          <g key={i} opacity={front ? 1 : 0.3}>
            <circle cx={n.p.x} cy={n.p.y} r={r + 2} fill="none" stroke={fill} strokeOpacity="0.3" strokeWidth="0.6" />
            <circle cx={n.p.x} cy={n.p.y} r={r} fill={fill} />
          </g>
        );
      })}
      {/* axis labels */}
      <text x="22" y={cy - 4} fontFamily="JetBrains Mono, monospace" fontSize="8" fill={color} opacity="0.5" letterSpacing="0.08em">y = 0 / equator</text>
      <text x={width - 90} y={cy + 92} fontFamily="JetBrains Mono, monospace" fontSize="8" fill={color} opacity="0.5" letterSpacing="0.08em">edge tier · 08</text>
    </svg>
  );
}

// Mount points
const heroMount = document.getElementById('network-mount');
if (heroMount) {
  ReactDOM.createRoot(heroMount).render(<NetworkArtwork width={520} height={520} />);
}
const diagMount = document.getElementById('wire-mount');
if (diagMount) {
  ReactDOM.createRoot(diagMount).render(<WireDiagram width={320} height={220} />);
}
