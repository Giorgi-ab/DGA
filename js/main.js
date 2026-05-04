// Generates the system-map pixel grid in the featured case visual
(function () {
  const root = document.getElementById('scenes');
  if (!root) return;

  const total = 64;
  const lit   = new Set([9,10,11,17,19,25,26,27,33,35,41,42,43,49,51,52,53]);
  const dot   = new Set([10,26,42,52]);
  const cross = new Set([3,5,29,38,57,60]);

  for (let i = 0; i < total; i++) {
    const cell = document.createElement('div');
    cell.className = 'cell'
      + (lit.has(i)   ? ' lit'   : '')
      + (dot.has(i)   ? ' dot'   : '')
      + (cross.has(i) ? ' cross' : '');
    root.appendChild(cell);
  }
})();
