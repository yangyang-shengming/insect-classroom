/* Classroom-scale reconstructions from the numbered part, step and finished-model
   photos. Coordinates are stud spacings; +X is the face, +Y is up, and ±Z
   are the two sides. Each group remains a single numbered physical piece. */
(() => {
  'use strict';

  const yellow = '#f5bc15';
  const orange = '#f47416';
  const brown = '#754125';
  const darkBrown = '#4e2c21';
  const black = '#282827';
  const graphite = '#48484a';
  const slate = '#565759';
  const ivory = '#f8f6eb';
  const pupil = '#1c1919';
  const box = (center, size, color) => ({ type: 'box', center, size, color });
  const oval = (center, size, color) => ({ type: 'ellipsoid', center, size, color });
  const rod = (from, to, radius, color) => ({ type: 'cylinder', from, to, radius, color });
  const wedge = (center, size, rise, color) => ({ type: 'wedge', center, size, rise, color });
  const part = (id, step, cluster, explode, ...primitives) =>
    ({ id, step, cluster, explode, primitives });

  function acrossWidth(profile, width, color) {
    const corners = profile.length;
    const vertices = [-width / 2, width / 2].flatMap(z => profile.map(([x, y]) => [x, y, z]));
    const faces = [profile.map((_, i) => i).reverse(), profile.map((_, i) => i + corners)];
    for (let i = 0; i < corners; i++) {
      const j = (i + 1) % corners;
      faces.push([i, j, corners + j, corners + i]);
    }
    return { type: 'mesh', vertices, faces, color };
  }

  // The #11 part close-up and the step-10 overhead view both show this ring.
  // Leave its top and centre open so the cavity is visible when the piece turns.
  function tailStud() {
    const segments = 20;
    const vertices = [];
    for (const height of [0.53, 0.72]) {
      for (const radius of [0.235, 0.133]) {
        for (let i = 0; i < segments; i++) {
          const angle = i * 2 * Math.PI / segments;
          vertices.push([-1.24 + radius * Math.cos(angle), height, radius * Math.sin(angle)]);
        }
      }
    }
    const faces = [];
    for (let i = 0; i < segments; i++) {
      const j = (i + 1) % segments;
      const inner = segments, top = 2 * segments;
      faces.push(
        [i, top + i, top + j, j],
        [inner + i, inner + j, top + inner + j, top + inner + i],
        [top + i, top + inner + i, top + inner + j, top + j],
        [i, j, inner + j, inner + i]
      );
    }
    return { type: 'mesh', vertices, faces, color: yellow };
  }

  function snailEye(id, z) {
    return part(id, 5, 'head', [1, 0.15, 0.3 * Math.sign(z)],
      rod([1.75, 1.33, z], [2.03, 1.33, z], 0.37, ivory),
      rod([2.031, 1.33, z], [2.045, 1.33, z], 0.275, '#817b70'),
      rod([2.046, 1.33, z], [2.057, 1.33, z], 0.24, ivory),
      rod([2.058, 1.34, z + 0.02], [2.072, 1.34, z + 0.02], 0.168, pupil),
      rod([2.073, 1.42, z + 0.12], [2.081, 1.42, z + 0.12], 0.062, ivory));
  }

  function feelerBase(id, z) {
    return part(id, 2, 'head', [0.1, 0.85, 0.35 * Math.sign(z)],
      rod([1.29, 1.8, z], [1.29, 2.04, z], 0.27, yellow),
      oval([1.29, 2.03, z], [0.52, 0.37, 0.52], yellow));
  }

  function feeler(id, z) {
    const end = [1.20, 3.41, z * 1.51];
    return part(id, 3, 'head', [0.05, 1.2, 0.5 * Math.sign(z)],
      oval([1.29, 2.09, z], [0.22, 0.22, 0.22], black),
      rod([1.29, 2.1, z], end, 0.065, black),
      oval(end, [0.185, 0.185, 0.185], black));
  }

  function orangePlate(id, x) {
    return part(id, 4, 'head', [id === 6 ? 0.45 : 0.8, 0.05, 0],
      box([x, 1.33, 0], [0.2, 0.86, 1.78], orange),
      ...[-0.45, 0.45].map(z => rod([x + 0.09, 1.33, z],
        [x + 0.19, 1.33, z], 0.245, orange)));
  }

  function shellDome(id, step, side) {
    const z = n => side * n;
    return part(id, step, 'shell', [-0.25, 0.55, side * 0.95],
      rod([-1.60, 1.99, z(0.23)], [-1.60, 1.99, z(0.42)], 0.80, darkBrown),
      oval([-1.60, 1.99, z(0.43)], [1.82, 1.82, 0.72], brown),
      rod([-1.60, 1.99, z(0.74)], [-1.60, 1.99, z(0.86)], 0.24, brown),
      rod([-1.60, 1.99, z(0.861)], [-1.60, 1.99, z(0.867)], 0.145, '#39241c'));
  }

  const snail = {
    subassemblies: [{ cluster: 'shell', from: 13, attach: 16, offset: [-0.8, 0.75, 2.4] }],
    parts: [
      part(1, 1, 'head', [0.25, 0.3, 0],
        box([1.28, 1.37, 0], [0.48, 0.89, 1.78], yellow),
        box([1.24, 1.77, 0], [0.79, 0.21, 1.78], yellow),
        ...[-0.45, 0.45].map(z => rod([1.28, 1.85, z], [1.28, 1.95, z], 0.22, yellow))),
      feelerBase(2, 0.45), feelerBase(3, -0.45),
      feeler(4, 0.45), feeler(5, -0.45),
      orangePlate(6, 1.53), orangePlate(7, 1.74),
      snailEye(8, 0.45), snailEye(9, -0.45),
      part(10, 6, 'body', [0, 0.62, -0.5],
        box([0.14, 0.27, 0], [1.52, 0.51, 1.77], yellow),
        wedge([0.14, 0.99, 0], [1.52, 0.96, 1.77], 1, yellow)),
      part(14, 7, 'body', [0.23, -0.4, 0.45],
        // p10 shows the two studs; p11 shows the forward mating surface
        // before the orange slope covers it. The back is undocumented.
        box([1.08, 0.52, 0], [0.38, 1.01, 1.77], yellow),
        ...[-0.45, 0.45].map(z => rod([1.25, 0.51, z], [1.43, 0.51, z], 0.245, yellow))),
      part(12, 8, 'body', [0.65, -0.58, 0], acrossWidth(
        [[1.24, 0.024], [1.42, 0.024], [1.86, 0.89], [1.24, 0.89]], 1.77, orange)),
      part(13, 9, 'body', [-0.25, 0.05, 0.75],
        box([-0.78, 0.28, 0], [0.34, 0.51, 1.77], yellow),
        ...[-0.45, 0.45].map(z => rod([-0.99, 0.29, z], [-0.56, 0.29, z], 0.21, yellow))),
      part(11, 10, 'body', [-0.47, -0.4, 0.3],
        box([-1.24, 0.28, 0], [0.58, 0.51, 1.77], yellow),
        tailStud()),
      part(15, 11, 'body', [-0.6, 0.34, 0.2],
        box([-1.88, 0.28, 0], [0.68, 0.51, 1.73], yellow),
        box([-1.80, 0.68, 0], [0.45, 0.42, 0.46], yellow),
        rod([-1.96, 0.79, 0], [-1.99, 1.03, 0], 0.11, yellow),
        rod([-1.61, 0.79, 0], [-1.59, 1.03, 0], 0.11, yellow)),
      part(16, 11, 'body', [-1.03, -0.16, 0],
        wedge([-2.52, 0.28, 0], [0.61, 0.52, 1.73], 1, yellow)),
      shellDome(17, 13, -1),
      part(18, 13, 'shell', [-0.55, 0.67, -0.3],
        box([-1.60, 2.00, 0], [1.23, 0.31, 0.56], darkBrown),
        ...[-2.00, -1.23].map(x => rod([x, 1.99, -0.42], [x, 1.99, 0.21], 0.22, brown))),
      part(19, 14, 'shell', [-0.45, -0.25, 0.35],
        box([-1.78, 1.49, 0], [0.36, 1.02, 0.5], brown),
        rod([-1.78, 0.99, -0.37], [-1.78, 0.99, 0.37], 0.15, darkBrown),
        rod([-1.78, 1.84, 0.15], [-1.78, 1.84, 0.42], 0.23, brown)),
      shellDome(20, 15, 1)
    ]
  };

  function torsoPlate(id, step, x, color, joints) {
    const body = [box([x, 1.24, 0], [0.33, 0.87, 1.62], color)];
    if (joints) {
      for (const z of [-0.57, 0.57]) {
        body.push(box([x, 0.84, z], [0.28, 0.44, 0.28], color),
          rod([x - 0.17, 0.68, z], [x + 0.17, 0.68, z], 0.205, color));
      }
    }
    return part(id, step, 'body', [x * 0.62, 0.12, 0], ...body);
  }

  function mosquitoEye(id, z) {
    return part(id, 3, 'body', [0.95, 0.2, Math.sign(z) * 0.38],
      rod([1.22, 1.28, z], [1.50, 1.28, z], 0.385, ivory),
      rod([1.501, 1.28, z], [1.516, 1.28, z], 0.235, pupil),
      rod([1.517, 1.30, z + 0.01], [1.525, 1.30, z + 0.01], 0.073, ivory));
  }

  // The kit wings are hollow black paddles. Build the underside, the two
  // side walls and the cross ribs individually, so rotating reveals cavities.
  function wingBlade(id, side) {
    const cluster = side > 0 ? 'leftWing' : 'rightWing';
    const start = [0.32, 1.82, side * 0.87];
    const span = [-0.51, 0.55, 0.66 * side];
    const chord = [0.86, 0.32, 0.39 * side];
    const normal = [0, 0.77, -0.64 * side];
    const point = (length, across, height) => start.map((v, i) =>
      v + span[i] * length + chord[i] * across + normal[i] * height);
    function plate(outline, bottom, top, color) {
      const corners = outline.length;
      const vertices = [bottom, top].flatMap(height =>
        outline.map(([length, across]) => point(length, across, height)));
      const faces = [outline.map((_, i) => i).reverse(), outline.map((_, i) => i + corners)];
      for (let i = 0; i < corners; i++) {
        const j = (i + 1) % corners;
        faces.push([i, j, corners + j, corners + i]);
      }
      if (side < 0) faces.forEach(face => face.reverse());
      return { type: 'mesh', vertices, faces, color };
    }
    const sections = [
      [0, -0.27, 0.28], [0.45, -0.35, 0.36], [1.45, -0.34, 0.38],
      [2.09, -0.28, 0.30], [2.55, -0.15, 0.16]
    ];
    const walls = [];
    for (let i = 0; i < sections.length - 1; i++) {
      const [a, leftA, rightA] = sections[i];
      const [b, leftB, rightB] = sections[i + 1];
      walls.push(
        plate([[a, leftA], [b, leftB], [b, rightB], [a, rightA]], -0.12, -0.035, black),
        plate([[a, leftA], [b, leftB], [b, leftB + 0.095], [a, leftA + 0.095]], -0.035, 0.14, graphite),
        plate([[a, rightA - 0.095], [b, rightB - 0.095], [b, rightB], [a, rightA]], -0.035, 0.14, graphite)
      );
    }
    for (const [t, w] of [[0.06, 0.28], [0.88, 0.34], [2.42, 0.16]]) {
      walls.push(plate([[t, -w], [t + 0.09, -w], [t + 0.09, w], [t, w]], -0.035, 0.14, graphite));
    }
    return part(id, 5, cluster, [-0.45, 0.8, side * 1.23], ...walls);
  }

  function wingClip(id, side) {
    const cluster = side > 0 ? 'leftWing' : 'rightWing';
    return part(id, 5, cluster, [0.02, 0.35, side * 0.62],
      box([0.34, 1.80, side * 0.80], [0.47, 0.27, 0.36], black),
      ...[0.24, 0.49].map(x => rod([x, 1.83, side * 0.76],
        [x, 1.66, side * 0.57], 0.087, black)));
  }

  function leg(id, x, side) {
    const hip = [x, 0.76, side * 0.67];
    const knee = [x + 0.035, 0.58, side * 0.84];
    const ankle = [x - 0.25, 0.12, side * 1.04];
    const toe = [x - 0.55, 0.12, side * 1.20];
    return part(id, 7, 'legs', [x * 0.27, -0.58, side * 0.84],
      rod(hip, knee, 0.115, graphite), oval(knee, [0.25, 0.25, 0.25], graphite),
      rod(knee, ankle, 0.093, black), oval(ankle, [0.21, 0.21, 0.21], black),
      rod(ankle, toe, 0.086, black));
  }

  const mosquito = {
    subassemblies: [
      { cluster: 'leftWing', from: 5, attach: 6, offset: [-0.35, -0.7, 1.4] },
      { cluster: 'rightWing', from: 5, attach: 6, offset: [-0.35, -0.7, -1.4] }
    ],
    parts: [
      part(1, 1, 'body', [-1.0, 0.16, 0], wedge([-1.34, 1.24, 0], [0.67, 0.87, 1.62], 1, black)),
      torsoPlate(2, 1, -0.85, graphite, true), torsoPlate(3, 1, -0.52, black, false),
      torsoPlate(4, 1, -0.19, graphite, true),
      part(5, 1, 'body', [0.15, 0.61, 0],
        box([0.14, 1.24, 0], [0.33, 0.87, 1.62], slate),
        ...[-0.19, 0.19].map(z => rod([0.14, 1.65, z],
          [0.14, 1.83, z * 1.28], 0.092, slate))),
      torsoPlate(6, 2, 0.47, graphite, true), torsoPlate(7, 2, 0.80, black, false),
      torsoPlate(8, 2, 1.13, graphite, true),
      mosquitoEye(9, 0.405), mosquitoEye(10, -0.405),
      part(11, 4, 'body', [0.05, 0.87, 0],
        box([0.34, 1.70, 0], [0.42, 0.24, 0.62], graphite),
        rod([0.34, 1.76, -0.80], [0.34, 1.76, 0.80], 0.105, graphite),
        ...[-0.37, 0.37].map(z => rod([0.15, 1.67, z], [0.53, 1.86, z], 0.083, black))),
      wingClip(12, 1), wingBlade(13, 1), wingClip(14, -1), wingBlade(15, -1),
      leg(16, -0.85, 1), leg(17, -0.19, 1), leg(18, 0.47, 1),
      leg(19, -0.85, -1), leg(20, -0.19, -1), leg(21, 0.47, -1),
      part(22, 8, 'mouth', [0.95, -0.12, 0],
        box([1.27, 0.85, 0], [0.43, 0.37, 0.40], black),
        rod([1.36, 0.87, 0], [2.40, 0.50, 0], 0.091, black))
    ]
  };

  window.BrickGeometry = { snail, mosquito };
})();
