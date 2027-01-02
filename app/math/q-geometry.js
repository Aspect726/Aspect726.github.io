import { q, N, F, M, $, gcd, primes } from './core.js';
import { num, frac, near, list, choice, yesNo, Qn } from './make.js';
import * as fig from './figures.js';
const PI = q('3.14');
const PI_NOTE = 'Use 3.14 for π.';

export default {
  parallelograms: {
    1: [r => {
      const b = r.int(5, 14), h = r.int(3, 9), s = h + r.int(1, 3);
      return Qn('Find the area of this parallelogram.', num(b * h, { unit: 'cm²' }), ['The height meets the base at a right angle. It is the dashed line.', 'Area = base × height'], [`${b} × ${h} = ${b * h} cm^2`], [[b * s, 'You used the slanted side. The height is the dashed line.'], [2 * (b + s), 'That is the perimeter. Area counts the squares inside.'], [q(b * h, 2), 'That is the rule for a triangle. A parallelogram is the whole thing.']], fig.parallelogram(b, h, s, 'cm'));
    }, r => {
      const b = r.int(4, 12), h = r.int(4, 11), x = r.until(() => r.int(5, 14), v => v !== b && v !== h && v > h);
      return Qn(`A parallelogram has a base of ${b} in. Its slanted side is ${x} in. The height that meets the base at a right angle is ${h} in. What is its area?`, num(b * h, { unit: 'in²' }), ['Three numbers are given. Which two do you need?', 'The height meets the base at a right angle.'], [`${b} × ${h} = ${b * h} in^2`, `The ${x} in side is slanted, so it is not used.`], [[b * x, 'You used the slanted side. Use the height.'], [b * h * x, 'You multiplied all three numbers. Area uses only the base and its height.'], [q(b * h, 2), 'That is half. A triangle is half, but a parallelogram is not.']]);
    }],
    2: [r => {
      const b = r.int(5, 14), h = q(r.int(5, 15), 2), A = h.mul(b);
      return Qn(`A parallelogram has an area of ${N(A)} m^2 and a base of ${b} m. What is its height?`, num(h, { unit: 'm' }), ['Area = base × height. You know two of the three.'], [`${N(A)} ÷ ${b} = ${N(h)} m`], [[A.mul(2).div(b), 'You doubled first. That is for a triangle.'], [A.mul(b), 'You multiplied. The area is already known, so divide.']]);
    }, r => {
      const b = r.int(6, 14), h = r.int(3, 8), s = h + r.int(1, 3);
      return Qn(`A parallelogram has sides of ${b} cm and ${s} cm. The height onto the ${b} cm side is ${h} cm. Find its area and its perimeter.`, [num(b * h, { label: 'Area', unit: 'cm²' }), num(2 * (b + s), { label: 'Perimeter', unit: 'cm' })], ['Area uses the height. Perimeter uses the sides.'], [`Area: ${b} × ${h} = ${b * h} cm^2`, `Perimeter: ${b} + ${s} + ${b} + ${s} = ${2 * (b + s)} cm`], [[b * s, `You used the ${s} cm side. Use the height.`], [2 * (b + h), 'The perimeter goes along the sides, not the height.', 1]]);
    }],
    3: [r => {
      const L = r.pick([18, 22, 24, 30]), W = r.pick([12, 15, 16]), p = r.int(2, 4), k = r.pick([20, 25, 40]), c = q(r.pick([850, 1250, 975, 1100]), 100), grass = (L - p) * W, bags = Math.ceil(grass / k);
      return Qn(`A lawn is ${L} m long and ${W} m wide. A path shaped like a parallelogram crosses it from one long side to the other. Along each long side the path is ${p} m wide. Everything except the path gets grass seed. One bag covers ${k} m^2 and costs ${$(c)}. How much does the seed cost?`, num(c.mul(bags), { pre: '$' }), [`The path is a parallelogram with base ${p} m and height ${W} m.`, 'You cannot buy part of a bag.'], [`Lawn: ${L} × ${W} = ${L * W} m^2. Path: ${p} × ${W} = ${p * W} m^2`, `Grass: ${L * W} − ${p * W} = ${grass} m^2`, `${grass} ÷ ${k} ${grass % k ? `is more than ${bags - 1}, so ${bags} bags` : `= ${bags} bags`}`, `${bags} × ${$(c)} = ${$(c.mul(bags))}`], [[c.mul(grass).div(k), 'You need whole bags. Round up.'], [c.mul(Math.ceil(L * W / k)), 'Take the path away from the lawn first.']]);
    }, r => {
      const [a, b, h] = r.pick([[12, 8, 6], [15, 9, 6], [10, 8, 4], [14, 7, 5], [16, 10, 5], [18, 12, 8], [20, 8, 6], [9, 6, 4]]), H = q(a * h, b);
      return Qn(`A parallelogram has sides of ${a} cm and ${b} cm. The height that meets the ${a} cm side is ${h} cm. How long is the height that meets the ${b} cm side?`, num(H, { unit: 'cm' }), ['The area is the same no matter which side you call the base.', `Find the area with the ${a} cm side first.`], [`Area: ${a} × ${h} = ${a * h} cm^2`, `${b} × ? = ${a * h}, so the other height is ${a * h} ÷ ${b} = ${N(H)} cm`], [[h, 'Each side has its own height. A shorter base needs a longer height.'], [q(b * h, a), 'You divided the wrong way. The area must stay the same.'], [a * h, 'That is the area. Now find the height for the other side.']]);
    }, r => {
      const b = r.pick([4, 5, 6, 8]), h = r.pick([3, 5, 7.5, 2.5].filter(v => v < b)), n = r.int(6, 14) * 4, pack = r.pick([1, 2]), A = q(String(h)).mul(b), T = A.mul(n);
      return Qn(`A border is made of ${n} tiles. Each tile is a parallelogram with a base of ${b} inches and a height of ${N(q(String(h)))} inches. One jar of paint covers ${pack * 100} square inches. How many jars are needed to paint every tile?`, num(Math.ceil(T.div(pack * 100).v - 1e-9), { unit: 'jars' }), ['Find the area of one tile. Then find the area of all of them.', 'You cannot buy part of a jar.'], [`One tile: ${b} × ${N(q(String(h)))} = ${N(A)} square inches`, `All the tiles: ${n} × ${N(A)} = ${N(T)} square inches`, `${N(T)} ÷ ${pack * 100} = ${N(T.div(pack * 100))}, so ${Math.ceil(T.div(pack * 100).v - 1e-9)} jars`], [[Math.ceil(T.div(2).div(pack * 100).v - 1e-9), 'You took half. Only a triangle is half.'], [T, 'That is the area. How many jars cover it?']]);
    }]
  },
  triangles: {
    1: [r => {
      const b = r.int(3, 9) * 2, h = r.int(3, 12), kind = r.pick(['inside', 'right']);
      return Qn('Find the area of this triangle.', num(q(b * h, 2), { unit: 'cm²' }), ['A triangle is half of a parallelogram with the same base and height.'], [`{1/2} × ${b} × ${h} = ${N(q(b * h, 2))} cm^2`], [[b * h, 'That is the whole parallelogram. A triangle is half of it.']], fig.triangle(b, h, 'cm', { kind }));
    }, r => {
      const b = r.int(3, 9), h = r.int(4, 10);
      return Qn('The height of this triangle falls outside it. Find the area.', num(q(b * h, 2), { unit: 'cm²' }), ['The rule is the same when the height is outside.', 'Use only the solid base, not the dashed part.'], [`{1/2} × ${b} × ${h} = ${N(q(b * h, 2))} cm^2`], [[b * h, 'Take half. A triangle is half of a parallelogram.']], fig.triangle(b, h, 'cm', { kind: 'outside' }));
    }],
    2: [r => {
      const b = r.int(3, 12) * 2, h = r.int(4, 12), A = b * h / 2, findB = r.next() < .5;
      return Qn(`A triangle has an area of ${A} square inches and a ${findB ? `height of ${h}` : `base of ${b}`} inches. How long is its ${findB ? 'base' : 'height'}?`, num(findB ? b : h, { unit: 'inches' }), ['Double the area to get the whole parallelogram.', `Then divide by the side you know.`], [`2 × ${A} = ${2 * A}`, `${2 * A} ÷ ${findB ? h : b} = ${findB ? b : h} inches`], [[q(A, findB ? h : b), 'Double the area first. The triangle is only half.']]);
    }, r => {
      const [a, b, c] = r.pick([[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]]);
      return Qn(`A right triangle has sides of ${a} cm, ${b} cm and ${c} cm. Find its area.`, num(a * b / 2, { unit: 'cm²' }), ['Which two sides meet at the right angle?', 'The longest side is never one of them.'], [`The ${a} cm and ${b} cm sides meet at the right angle.`, `{1/2} × ${a} × ${b} = ${a * b / 2} cm^2`], [[a * b, 'Take half.'], [q(b * c, 2), `The ${c} cm side is slanted across from the right angle. Use the other two.`], [a + b + c, 'That is the perimeter.']]);
    }],
    3: [r => {
      const n = r.pick([3, 4, 6]), b = r.int(2, 6), h = r.int(3, 8), c = r.pick([6, 8, 12]), A = q(b * h, 2).mul(n);
      return Qn(`A sailboat has ${n} triangular sails. Each has a base of ${b} m and a height of ${h} m. Sail cloth costs $${c} per square meter. What does the cloth for all the sails cost?`, num(A.mul(c), { pre: '$' }), ['Find the area of one sail.', `Multiply by ${n} sails, then by the price.`], [`One sail: {1/2} × ${b} × ${h} = ${N(q(b * h, 2))} m^2`, `${n} sails: ${N(A)} m^2`, `${N(A)} × $${c} = ${$(A.mul(c))}`], [[A.mul(2).mul(c), 'Take half of base × height for each triangle.']]);
    }, r => {
      const b = r.pick([10, 12, 15, 20]), A = b * r.pick([3, 4, 6]);
      return Qn(`A parallelogram and a triangle each have a base of ${b} cm and an area of ${A} cm^2. How tall is each one?`, [num(q(A, b), { label: 'Parallelogram height', unit: 'cm' }), num(q(2 * A, b), { label: 'Triangle height', unit: 'cm' })], ['A triangle has half the area of a parallelogram with the same height.', 'So to match the area, its height must be different.'], [`Parallelogram: ${A} ÷ ${b} = ${N(q(A, b))} cm`, `Triangle: 2 × ${A} ÷ ${b} = ${N(q(2 * A, b))} cm`, 'The triangle must be twice as tall.'], [[q(A, b), 'A triangle with that height would have only half the area.', 1]]);
    }]
  },
  composite: {
    1: [r => {
      const W = r.int(8, 16), H = r.int(6, 12), w = r.int(2, W - 4), h = r.int(2, H - 3);
      return Qn('Find the area of this shape.', num(W * H - w * h, { unit: 'm²' }), ['Imagine the whole rectangle. Then take away the missing corner.', 'Or cut the shape into two rectangles.'], [`Whole rectangle: ${W} × ${H} = ${W * H}`, `Missing corner: ${w} × ${h} = ${w * h}`, `${W * H} − ${w * h} = ${W * H - w * h} m^2`], [[W * H, 'That includes the missing corner.'], [W * H + w * h, 'Take the corner away. Do not add it.']], fig.lshape(W, H, w, h, 'm'));
    }, r => {
      const b = r.int(3, 7) * 2, h = r.int(4, 10), t = r.int(3, 8);
      return Qn(`A house shape is a rectangle with a triangle on top. The rectangle is ${b} ft wide and ${h} ft high. The triangle has the same width and a height of ${t} ft. What is the area of the whole shape?`, num(b * h + b * t / 2, { unit: 'ft²' }), ['Draw it. Find the area of each part.', 'The triangle is half of its base × height.'], [`Rectangle: ${b} × ${h} = ${b * h}`, `Triangle: {1/2} × ${b} × ${t} = ${b * t / 2}`, `${b * h} + ${b * t / 2} = ${b * h + b * t / 2} ft^2`], [[b * h + b * t, 'Take half for the triangle.'], [b * h, 'Add the triangle on top.']]);
    }],
    2: [r => {
      const t = r.int(3, 9), o = r.int(1, 4), b = t + 2 * o, h = r.int(2, 5) * 2;
      return Qn('Find the area of this trapezoid by cutting it into a rectangle and two triangles.', num((t + b) * h / 2, { unit: 'cm²' }), [`Cut straight down from both ends of the top. The middle is a ${t} by ${h} rectangle.`, `Each triangle has a base of (${b} − ${t}) ÷ 2 = ${o} cm.`], [`Rectangle: ${t} × ${h} = ${t * h}`, `Two triangles: 2 × {1/2} × ${o} × ${h} = ${o * h}`, `${t * h} + ${o * h} = ${t * h + o * h} cm^2`], [[b * h, 'That is a whole rectangle, which is too big.'], [t * h, 'Add the two triangles at the ends.']], fig.trapezoid(t, b, h, 'cm'));
    }, r => {
      const s = r.int(4, 9) * 2, a = r.int(1, s / 2 - 1), A = s * s - 4 * a * a / 2;
      return Qn(`A square piece of paper has sides of ${s} cm. A right triangle is cut off each of the four corners. Its two shorter sides are both ${a} cm. What is the area of the paper that is left?`, num(A, { unit: 'cm²' }), ['Draw the square and cut off the corners.', 'Each triangle is half of a small square.'], [`Square: ${s} × ${s} = ${s * s}`, `One corner: {1/2} × ${a} × ${a} = ${N(q(a * a, 2))}. Four corners: ${2 * a * a}`, `${s * s} − ${2 * a * a} = ${A} cm^2`], [[s * s - 4 * a * a, 'Each corner is a triangle, so take half.'], [q(2 * s * s - a * a, 2), 'There are four corners, not one.']]);
    }],
    3: [r => {
      const W = r.int(10, 16), H = r.int(6, 10), w = r.int(3, 5), h = r.int(2, 4), c = q(r.pick([250, 350, 450]), 100), A = W * H - w * h;
      return Qn(`This is a plan of a room. Carpet costs ${$(c)} per square foot. How much does it cost to carpet the room? How long is the baseboard that goes around all the walls?`, [num(c.mul(A), { label: 'Carpet', pre: '$' }), num(2 * (W + H), { label: 'Baseboard', unit: 'feet' })], ['Carpet needs the area. Baseboard needs the perimeter.', 'To find the perimeter, find the two sides that have no label.'], [`Area: ${W * H} − ${w * h} = ${A} square feet`, `${A} × ${$(c)} = ${$(c.mul(A))}`, `Perimeter: ${W} + ${H} + ${W - w} + ${h} + ${w} + ${H - h} = ${2 * (W + H)} feet`], [[c.mul(W * H), 'Take away the missing corner first.'], [2 * (W + H) - w - h, 'You missed two sides at the corner.', 1]], fig.lshape(W, H, w, h, 'ft'));
    }, r => {
      const L = r.int(6, 10) * 2, W = r.int(5, 8) * 2, p = r.int(1, 3), c = r.pick([4, 5, 6, 8]), path = L * W - (L - 2 * p) * (W - 2 * p);
      return Qn(`A garden is ${L} m long and ${W} m wide. A stone path ${p} m wide runs along the inside of all four edges. The rest is grass. Stone costs $${c} for each square meter. How much does the path cost?`, num(path * c, { pre: '$' }), ['Draw it. How long and how wide is the grass?', `The path takes ${p} m from both ends.`], [`Grass: (${L} − ${2 * p}) × (${W} − ${2 * p}) = ${L - 2 * p} × ${W - 2 * p} = ${(L - 2 * p) * (W - 2 * p)} m^2`, `Path: ${L * W} − ${(L - 2 * p) * (W - 2 * p)} = ${path} m^2`, `${path} × $${c} = $${path * c}`], [[(L * W - (L - p) * (W - p)) * c, `The path is on both ends, so take away ${p} m twice.`], [2 * (L + W) * p * c, 'That counts the four corners twice.'], [path, 'That is the area of the path. Now find the cost.']]);
    }]
  },
  surface: {
    1: [r => {
      const [l, w, h] = [r.int(5, 9), r.int(3, 5), r.int(2, 6)], S = 2 * (l * w + l * h + w * h);
      return Qn('This net folds into a box. Find the surface area.', num(S, { unit: 'in²' }), ['There are 6 faces in 3 matching pairs.', `Find ${l} × ${w}, ${l} × ${h} and ${w} × ${h}.`], [`Pairs: ${l} × ${w} = ${l * w}, ${l} × ${h} = ${l * h}, ${w} × ${h} = ${w * h}`, `2 × (${l * w} + ${l * h} + ${w * h}) = ${S} in^2`], [[S / 2, 'You counted one face from each pair. Every face has a twin.'], [l * w * h, 'That is the volume. Surface area covers the outside.']], fig.net(l, w, h, 'in'));
    }, r => {
      const s = r.int(3, 9);
      return Qn(`Find the surface area of a cube with edges of ${s} cm.`, num(6 * s * s, { unit: 'cm²' }), ['How many faces does a cube have? What is the area of one?'], [`One face: ${s} × ${s} = ${s * s}`, `6 × ${s * s} = ${6 * s * s} cm^2`], [[s ** 3, 'That is the volume.'], [4 * s * s, 'Count the top and the bottom too.']]);
    }],
    2: [r => {
      const e = r.int(4, 10), s = r.int(5, 12), S = e * e + 2 * e * s;
      return Qn('This net folds into a pyramid with a square base. All four triangles are the same. Find the surface area.', num(S, { unit: 'cm²' }), ['Find the area of the square and the area of one triangle.', 'There are four triangles.'], [`Square: ${e} × ${e} = ${e * e}`, `One triangle: {1/2} × ${e} × ${s} = ${N(q(e * s, 2))}`, `${e * e} + 4 × ${N(q(e * s, 2))} = ${S} cm^2`], [[e * e + 4 * e * s, 'Each triangle is half of base × height.'], [2 * e * s, 'Add the square base.'], [q(e * s, 2).add(e * e), 'There are four triangles.']], fig.pyramidNet(e, s, 'cm'));
    }, r => {
      const [l, w, h] = [r.int(6, 12), r.int(3, 6), r.int(2, 5)], S = l * w + 2 * (l * h + w * h);
      return Qn(`A box with **no lid** is ${l} cm long, ${w} cm wide and ${h} cm tall. How much cardboard does it use?`, num(S, { unit: 'cm²' }), ['Which face is missing?', 'Count one bottom and four sides.'], [`Bottom: ${l} × ${w} = ${l * w}`, `Sides: 2 × ${l * h} + 2 × ${w * h} = ${2 * (l * h + w * h)}`, `Total: ${S} cm^2`], [[S + l * w, 'You counted the lid, but this box has none.']], fig.box(l, w, h, 'cm'));
    }],
    3: [r => {
      const s = r.int(3, 8);
      return Qn(`A cube has a surface area of ${6 * s * s} cm^2. How long is each edge? What is its volume?`, [num(s, { label: 'Edge', unit: 'cm' }), num(s ** 3, { label: 'Volume', unit: 'cm³' })], ['Divide by 6 to get the area of one face.', 'What number times itself gives that?'], [`${6 * s * s} ÷ 6 = ${s * s}`, `${s} × ${s} = ${s * s}, so each edge is ${s} cm`, `Volume: ${s} × ${s} × ${s} = ${s ** 3} cm^3`], [[s * s, 'That is the area of one face. What is the edge?']]);
    }, r => {
      const [a, b] = r.pick([[[4, 4, 4], [8, 4, 2]], [[3, 4, 6], [2, 6, 6]], [[6, 6, 6], [12, 6, 3]], [[2, 4, 5], [1, 5, 8]]]), S = ([l, w, h]) => 2 * (l * w + l * h + w * h), sa = S(a), sb = S(b), t = x => x.join(' by ');
      return Qn(`Box A is ${t(a)} cm. Box B is ${t(b)} cm. They hold the same amount. How much more wrapping paper does the one with the larger surface need?`, num(Math.abs(sa - sb), { unit: 'cm²' }), ['Find both surface areas.'], [`Box A: ${sa} cm^2`, `Box B: ${sb} cm^2`, `Difference: ${Math.abs(sa - sb)} cm^2`], [[Math.abs(sa - sb) / 2, 'Count both faces of every pair.']]);
    }]
  },
  volume: {
    1: [r => {
      const l = r.int(4, 12), w = r.int(3, 8), h = r.int(2, 9);
      return Qn('Find the volume of this box.', num(l * w * h, { unit: 'cm³' }), ['How many cubes fit in one layer? How many layers?'], [`${l} × ${w} × ${h} = ${l * w * h} cm^3`], [[2 * (l * w + l * h + w * h), 'That is the surface area. Volume is how much fits inside.'], [l + w + h, 'Multiply the three lengths. Do not add them.']], fig.box(l, w, h, 'cm'));
    }],
    2: [r => {
      const l = r.pick([q(5, 2), q(3, 2), q(7, 2)]), w = r.pick([q(3, 2), q(3, 4), q(2), q(4, 3)]), h = r.int(2, 5), V = l.mul(w).mul(h);
      return Qn(`A storage box is ${M(l)} feet long, ${M(w)} feet wide and ${h} feet tall. Find its volume.`, frac(V, { unit: 'ft³' }), ['Change the mixed numbers to fractions.', 'Length × width × height still works.'], [`${F(l)} × ${F(w)} × ${h} = ${F(V)}${V.whole ? '' : ` = ${M(V)}`} ft^3`], [[l.add(w).add(h), 'Multiply the three lengths. Do not add them.']]);
    }, r => {
      const l = r.pick([30, 40, 45, 60]), w = r.pick([20, 25, 30]), h = r.pick([20, 40, 24, 36]), f = r.pick([q(3, 4), q(1, 2), q(1, 4)]), V = q(l * w * h).mul(f);
      return Qn(`A fish tank is ${l} cm long, ${w} cm wide and ${h} cm tall. It is filled to ${F(f)} of its height. How many **liters** of water are in it? (1 liter = 1,000 cm^3)`, num(V.div(1000), { unit: 'liters' }), [`How deep is the water? Find ${F(f)} of ${h}.`, 'Find the volume in cm^3, then divide by 1,000.'], [`Depth: ${F(f)} of ${h} = ${N(f.mul(h))} cm`, `${l} × ${w} × ${N(f.mul(h))} = ${N(V)} cm^3`, `${N(V)} ÷ 1,000 = ${N(V.div(1000))} liters`], [[q(l * w * h, 1000), 'That is the full tank.'], [V, 'That is in cm^3. Change it to liters.']], fig.box(l, w, h, 'cm', { fill: f.v }));
    }],
    3: [r => {
      const l = r.pick([30, 40, 50]), w = r.pick([20, 25, 30]), up = r.pick([2, 3, 4]);
      return Qn(`A rock sinks to the bottom of a fish tank that is ${l} cm long and ${w} cm wide. The water level goes up ${up} cm. What is the volume of the rock?`, num(l * w * up, { unit: 'cm³' }), ['The rock pushes up exactly as much water as its own volume.', 'What shape is the extra layer of water?'], [`The extra water is a layer ${l} by ${w} by ${up} cm.`, `${l} × ${w} × ${up} = ${N(l * w * up)} cm^3`], [[l * w, 'That is the area of the bottom. How tall is the extra layer?']]);
    }, r => {
      const n = r.int(2, 4), l = q(r.int(3, 7), 2), w = q(r.pick([3, 5]), 2), h = r.int(2, 3), V = l.mul(w).mul(h), c = V.mul(8);
      return Qn(`How many cubes with edges of {1/2} foot fill a box that is ${M(l)} feet by ${M(w)} feet by ${h} feet?`, num(c, { unit: 'cubes' }), ['How many half-foot cubes fit along 1 foot?', `Along ${M(l)} feet there are ${N(l.mul(2))}.`], [`Along the edges: ${N(l.mul(2))}, ${N(w.mul(2))} and ${2 * h} cubes`, `${N(l.mul(2))} × ${N(w.mul(2))} × ${2 * h} = ${N(c)} cubes`], [[V, 'That is the volume in cubic feet. The cubes are smaller than that.'], [V.mul(2), 'It takes 8 small cubes to make 1 cubic foot, because it doubles in three directions.']]);
    }]
  },
  circumference: {
    1: [r => {
      const n = r.int(2, 15), d = r.next() < .5, C = PI.mul(d ? n : 2 * n);
      return Qn(`Find the circumference. ${PI_NOTE}`, num(C, { unit: 'cm' }), ['Circumference is a little more than 3 diameters.', d ? 'C = π × diameter' : 'The diameter is twice the radius.'], [d ? `3.14 × ${n} = ${N(C)} cm` : `Diameter: 2 × ${n} = ${2 * n}. Then 3.14 × ${2 * n} = ${N(C)} cm`], [d ? [PI.mul(2 * n), 'You doubled, but the picture already shows the diameter.'] : [PI.mul(n), 'You used the radius. The circumference needs the diameter.'], [PI.mul(q(d ? n : 2 * n, 2).pow(2)), 'That is the area. Circumference is the distance around.']], fig.circle(d ? 'd' : 'r', String(n), 'cm'));
    }],
    2: [r => {
      const d = r.pick([20, 30, 40, 50, 60, 70]), t = r.pick([100, 200, 50, 500]), v = PI.mul(d).mul(t).div(100);
      return Qn(`A wheel has a diameter of ${d} cm. How many **meters** does it roll in ${t} turns? ${PI_NOTE}`, num(v, { unit: 'meters' }), ['One full turn rolls one circumference.', 'There are 100 cm in a meter.'], [`One turn: 3.14 × ${d} = ${N(PI.mul(d))} cm`, `${t} turns: ${N(PI.mul(d).mul(t))} cm = ${N(v)} meters`], [[PI.mul(d).mul(t), 'That is in centimeters.'], [v.div(2), 'Use the diameter, not the radius.'], [v.mul(2), 'You doubled the diameter.']]);
    }, r => {
      const d = r.int(3, 25), C = PI.mul(d);
      return Qn(`A round pond has a circumference of ${N(C)} feet. What is its radius? ${PI_NOTE}`, num(q(d, 2), { unit: 'feet' }), ['Work backward. What times 3.14 gives the circumference?', 'The radius is half of the diameter.'], [`Diameter: ${N(C)} ÷ 3.14 = ${d}`, `Radius: ${d} ÷ 2 = ${N(q(d, 2))} feet`], [[d, 'That is the diameter. The radius is half of it.']]);
    }],
    3: [r => {
      const d = r.pick([50, 60, 40]), turns = r.pick([200, 300, 250, 400]), D = PI.mul(d).mul(turns).div(100);
      return Qn(`A bike wheel has a diameter of ${d} cm. The ride to school is ${N(D)} meters. How many times does the wheel turn? ${PI_NOTE}`, num(turns, { unit: 'turns' }), ['Find how far one turn goes, in meters.', 'Then see how many of those fit in the ride.'], [`One turn: 3.14 × ${d} = ${N(PI.mul(d))} cm = ${N(PI.mul(d).div(100))} m`, `${N(D)} ÷ ${N(PI.mul(d).div(100))} = ${turns} turns`]);
    }, r => {
      const w = r.pick([4, 6, 8, 10]), h = r.int(3, 9), v = PI.mul(w).div(2).add(w + 2 * h);
      return Qn(`A window is a rectangle with a half circle on top. Trim goes around the **outside edge** only. How many feet of trim are needed? ${PI_NOTE}`, num(v, { unit: 'feet' }), ['The dashed line is not on the outside.', 'You need two sides, the bottom, and half of a circumference.'], [`Half circle: 3.14 × ${w} ÷ 2 = ${N(PI.mul(w).div(2))}`, `Straight sides: ${h} + ${w} + ${h} = ${2 * h + w}`, `Total: ${N(v)} feet`], [[v.add(w), 'You counted the dashed line. It is inside the window.'], [v.add(PI.mul(w).div(2)), 'Only half of the circle is there.']], fig.windowShape(w, h, 'ft'));
    }]
  },
  'circle-area': {
    1: [r => {
      const n = r.int(2, 12), A = PI.mul(n * n);
      return Qn(`Find the area. ${PI_NOTE}`, num(A, { unit: 'cm²' }), ['A = π × *r* × *r*', 'Square the radius before you multiply by 3.14.'], [`${n} × ${n} = ${n * n}`, `3.14 × ${n * n} = ${N(A)} cm^2`], [[PI.mul(2 * n), n === 2 ? 'Check the rule.' : 'That is the circumference. Area uses the radius times itself.'], [PI.mul(n).pow(2).d < 1e8 ? PI.mul(n).pow(2) : 0, 'Square only the radius, not 3.14.']].filter(t => !(n === 2 && q(t[0]).eq(A))), fig.circle('r', String(n), 'cm'));
    }, r => {
      const o = r.pick([['the length of fence around a round pond', 1], ['the paint for the top of a round table', 0], ['how far a wheel rolls in one turn', 1], ['the grass inside a round garden', 0], ['the ribbon around the edge of a round hat', 1], ['the cheese that covers a pizza', 0]]);
      return Qn(`Which one do you need to find ${o[0]}?`, choice(r, o[1] ? 'Circumference' : 'Area', [o[1] ? 'Area' : 'Circumference'], { keep: ['Circumference', 'Area'] }), ['Are you measuring around the edge, or covering the inside?'], [o[1] ? 'It goes around the edge, so it is the circumference.' : 'It covers the inside, so it is the area.']);
    }],
    2: [r => {
      const d = r.int(3, 11) * 2, A = PI.mul(d * d / 4);
      return Qn(`A round table is ${d} feet across. What is the area of its top? ${PI_NOTE}`, num(A, { unit: 'ft²' }), ['“Across” is the diameter. What is the radius?'], [`Radius: ${d} ÷ 2 = ${d / 2}`, `3.14 × ${d / 2} × ${d / 2} = ${N(A)} ft^2`], [[PI.mul(d * d), 'You used the diameter. Cut it in half first.'], [PI.mul(d), 'That is the circumference.']]);
    }, r => {
      const w = r.pick([4, 6, 8, 10]), h = r.int(3, 9), v = PI.mul(w * w).div(8).add(w * h);
      return Qn(`A window is a rectangle with a half circle on top. Find the area of the whole window. ${PI_NOTE}`, num(v, { unit: 'ft²' }), [`The half circle has a diameter of ${w}, so its radius is ${w / 2}.`, 'Find half of the circle’s area and add the rectangle.'], [`Rectangle: ${w} × ${h} = ${w * h}`, `Half circle: 3.14 × ${w / 2} × ${w / 2} ÷ 2 = ${N(PI.mul(w * w).div(8))}`, `Total: ${N(v)} ft^2`], [[PI.mul(w * w).div(4).add(w * h), 'You added a whole circle. Only half of it is there.']], fig.windowShape(w, h, 'ft'));
    }],
    3: [r => {
      const [d, D, p, P2] = r.pick([[12, 24, 9, 30], [8, 16, 6, 18], [10, 20, 7, 24], [6, 12, 5, 16]]), a = PI.mul(d * d / 4), b = PI.mul(D * D / 4);
      return Qn(`A pizza that is ${d} inches across costs $${p}. One that is ${D} inches across costs $${P2}. How many times as much pizza is the large one? Which is the better deal?`, [num(4, { label: 'Times as much', unit: 'times' }), choice(r, `The ${D}-inch pizza`, [`The ${d}-inch pizza`, 'They are the same'], { label: 'Better deal' })], ['Compare areas, not widths.', `Four small pizzas cost 4 × $${p}.`], [`Small: 3.14 × ${d / 2}^2 = ${N(a)} in^2`, `Large: 3.14 × ${D / 2}^2 = ${N(b)} in^2, which is 4 times as much`, `4 small pizzas cost $${4 * p}, but the large one costs only $${P2}.`], [[2, 'It is twice as wide in both directions. Compare the areas.']]);
    }, r => {
      const s = r.pick([10, 16, 8, 12]), c = PI.mul(s * s / 4), v = q(s * s).sub(c);
      return Qn(`The largest possible circle is cut out of a square. What is the area of the shaded part that is left? ${PI_NOTE}`, num(v, { unit: 'cm²' }), ['The circle is as wide as the square.', 'Take the circle’s area from the square’s area.'], [`Square: ${s} × ${s} = ${s * s}`, `Circle: 3.14 × ${s / 2} × ${s / 2} = ${N(c)}`, `${s * s} − ${N(c)} = ${N(v)} cm^2`], [[c, 'That is the circle. The question asks for what is left.']], fig.squareWithCircle(s, 'cm'));
    }]
  }
};
