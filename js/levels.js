import { World } from './world.js';

const WARM = [1, 0.74, 0.42], COLD = [0.55, 0.75, 1], RED = [1, 0.25, 0.18], TOX = [0.28, 0.62, 0.2], FIRE = [1, 0.5, 0.15], WHITE = [0.95, 0.95, 0.85];
const E = Math.PI / 2, N = 0;

export const LEVELS = [
  {
    name: 'The Workshop Floor', song: 'jingle', par: 240,
    memo: { from: 'Elf Resources', re: 'Your conduct at the Christmas party (all 247 of them)', body: ['Dear Mr. Claus,', 'We asked for dental. You replied by throwing Kevin through a window. A closed window. On the fourth floor.', 'As of midnight, the workshop belongs to Local 1225. The reindeer have been given the new candy canes. They are feeling very festive.', 'Do not come down here.'], sign: 'Pip Tinselbeard, Shop Steward' },
    make() {
      const L = new World(47, 40, [0.27, 0.24, 0.29]);
      L.start = [5.5, 33.5, E];
      L.room(3, 30, 7, 6, { ft: 'carpet', wt: 'planks', c: 1.5 }).face(7, 29, 's', 'fireplace').face(2, 32, 'e', 'bar').face(2, 33, 'e', 'bar').face(6, 36, 'n', 'portrait').face(10, 31, 'w', 'wanted');
      L.door(4, 29, 'wood', { secret: true, tex: 'portrait' }).room(3, 26, 3, 3, { ft: 'carpet', wt: 'bar' });
      L.door(10, 33, 'wood').room(11, 32, 5, 3, { ft: 'floorwood', wt: 'planks' }).face(13, 31, 's', 'strike').face(14, 35, 'n', 'dental');
      L.room(16, 27, 15, 12, { ft: 'grate', wt: 'metal', ct: 'beams', c: 2.6 }).patch(19, 30, 9, 2, { f: 0.5, ft: 'side' });
      for (const [x, y] of [[18, 34], [28, 34], [23, 35]]) L.wall(x, y, 1, 1, 'candy');
      L.face(20, 26, 's', 'nohoho').face(27, 26, 's', 'strike').face(15, 29, 'e', 'dental').face(19, 39, 'n', 'shelf').face(20, 39, 'n', 'shelf').face(21, 39, 'n', 'shelf');
      L.door(23, 26, 'metal').room(22, 20, 3, 6, { ft: 'grate', wt: 'metal' });
      L.room(19, 13, 9, 7, { ft: 'checker', wt: 'wrapgreen', ct: 'beams', c: 2 }).wall(23, 16, 1, 1, 'candy');
      L.door(18, 16, 'wood').room(5, 10, 13, 11, { ft: 'floorwood', wt: 'wrapred', c: 2 }).wall(9, 13, 1, 5, 'shelf').wall(13, 13, 1, 5, 'shelf').face(7, 9, 's', 'nohoho').face(15, 21, 'n', 'dental');
      L.door(4, 16, 'wood', { secret: true, tex: 'wrapred' }).room(1, 15, 3, 3, { ft: 'carpet', wt: 'shelf' });
      L.door(28, 16, 'metal').room(29, 8, 14, 14, { ft: 'snow', wt: 'log', sky: 1, c: 2.2 }).patch(29, 15, 14, 3, { ft: 'path' }).wall(34, 11, 3, 2, 'log').wall(36, 19, 2, 1, 'log');
      L.door(31, 33, 'red').room(32, 29, 10, 8, { ft: 'checker', wt: 'planks', c: 1.8 }).face(36, 28, 's', 'bar').face(37, 28, 's', 'bar').face(38, 28, 's', 'bar').face(34, 37, 'n', 'wanted').patch(35, 31, 5, 1, { f: 0.45, ft: 'side' });
      L.door(42, 33, 'metal').room(43, 32, 2, 3, { ft: 'grate', wt: 'exit', c: 1.35 }).each(44, 32, 1, 3, c => L.exit[c] = 1);
      L.lamps(WARM, 7, 0.9, [6, 32, 1], [13, 33], [4, 27], [20, 28], [27, 28], [20, 36], [27, 36], [23, 23], [21, 14], [26, 18], [7, 12], [11, 15], [15, 12], [16, 19], [7, 19], [34, 34], [39, 30], [2, 16]);
      L.lamp(43, 33, TOX, 4, 0.7).lamp(7, 30, FIRE, 4, 0.9).lamps(WARM, 7, 1.1, [31, 13], [40, 13], [31, 20], [40, 20]);
      L.prop('lamp', [31, 13], [40, 13], [31, 20], [40, 20]).prop('tree', [30, 9], [41, 9], [33, 21]).prop('snowman', [38, 14]).prop('presents', [22, 30], [26, 31], [14, 10], [5, 20]).prop('keg', [17, 28], [30, 28], [30, 29], [35, 14], [40, 36], [27, 13]).prop('fire', [36, 16]).lamp(36, 16, FIRE, 5, 1).prop('guard', [19, 13], [16, 38]);
      L.mob('picket', [14, 32], [19, 33], [25, 33], [23, 22], [20, 18], [7, 13], [15, 15], [30, 17], [39, 18, 1], [35, 35], [12, 19, 1]);
      L.mob('nailer', [26, 29], [18, 37, 1], [26, 14], [11, 11], [38, 10], [40, 31], [33, 30, 2]).mob('charger', [40, 16], [32, 10, 1]).mob('foreman', [40, 34]).mob('bomber', [7, 18, 1]);
      L.item('eggnog', [4, 35], [14, 34], [29, 38], [24, 24], [19, 19], [16, 10], [42, 21], [33, 36]).item('whiskey', [4, 27], [11, 20], [38, 32], [30, 21]).item('bells', [8, 30], [17, 38], [22, 14], [12, 10], [42, 9], [36, 36]);
      L.item('shotgun', [23, 37]).item('coal', [3, 28], [27, 38], [27, 19], [6, 10], [42, 16], [32, 36], [2, 17]).item('coat', [2, 15]).item('plate', [21, 28], [17, 12], [31, 9]).item('keyred', [6, 14]);
      L.trig(5, 13, 3, 3, { need: 'keyred', spawn: [['picket', 11, 14], ['picket', 7, 19], ['bomber', 16, 17]], say: 'It was a trap. It was always going to be a trap.' });
      L.trig(16, 30, 2, 6, { say: 'The line has stopped. So have the elves. Unacceptable.' });
      return L;
    },
  },
  {
    name: 'The Candy Kitchen', song: 'plum', par: 330,
    memo: { from: 'Quality Assurance', re: 'Batch 666 (PEPPERMINT, WEAPONS GRADE)', body: ['Ingredients: sugar, corn syrup, reindeer steroids, antifreeze, thirty years of unpaid overtime.', 'Side effects in reindeer include foaming, screaming, and remembering everything you ever said to them.', 'Tasting notes: minty.'], sign: 'Dr. Bitsy Fudgewhistle, Head Confectioner (promoted herself)' },
    make() {
      const L = new World(49, 47, [0.25, 0.27, 0.27]);
      L.start = [23.5, 43.5, N];
      L.room(20, 40, 7, 5, { ft: 'tile', wt: 'tile' }).face(21, 39, 's', 'dental').door(23, 39, 'metal');
      L.room(14, 26, 19, 13, { ft: 'checker', wt: 'tile', ct: 'beams', c: 3 }).patch(18, 30, 11, 5, { f: -0.3, ft: 'toxic', hurt: 1 }).patch(23, 30, 1, 5, { f: 0, ft: 'grate' });
      L.patch(23, 30, 1, 5, { f: 0 }); for (let y = 30; y < 35; y++) L.hurt[y * L.w + 23] = 0;
      for (const x of [16, 17, 19, 27, 29, 30]) L.face(x, 25, 's', 'oven'); for (const x of [15, 18, 28, 31]) L.face(x, 39, 'n', 'oven');
      L.wall(16, 28, 1, 1, 'candy').wall(30, 28, 1, 1, 'candy').wall(16, 36, 1, 1, 'candy').wall(30, 36, 1, 1, 'candy');
      L.door(13, 32, 'metal').room(3, 27, 10, 11, { ft: 'snow', wt: 'ice', ct: 'metal', c: 2 }).wall(6, 30, 2, 2, 'ice').wall(9, 34, 2, 1, 'ice');
      L.door(8, 26, 'metal').room(7, 20, 3, 6, { ft: 'grate', wt: 'metal' }).room(3, 10, 11, 10, { ft: 'floorwood', wt: 'shelf', c: 2.2 }).wall(6, 13, 1, 4, 'wrapred').wall(10, 13, 1, 4, 'wrapred');
      L.door(8, 9, 'wood', { secret: true, tex: 'shelf' }).room(7, 6, 3, 3, { ft: 'carpet', wt: 'bar' });
      L.door(33, 32, 'metal').room(34, 26, 10, 13, { ft: 'grate', wt: 'ginger', c: 2.2 }).patch(36, 28, 1, 7, { f: 0.5, ft: 'side' }).patch(40, 30, 1, 7, { f: 0.5, ft: 'side' }).face(38, 25, 's', 'nohoho').face(44, 34, 'w', 'strike');
      L.door(44, 30, 'wood', { secret: true, tex: 'ginger' }).room(45, 29, 3, 3, { ft: 'carpet', wt: 'bar' });
      L.door(23, 25, 'green').room(20, 16, 7, 9, { ft: 'checker', wt: 'candy', c: 2 }).wall(21, 20, 1, 1, 'ginger').wall(25, 20, 1, 1, 'ginger');
      L.room(14, 4, 19, 12, { ft: 'tile', wt: 'tile', ct: 'metal', c: 3 }).patch(15, 5, 3, 9, { f: -0.3, ft: 'toxic', hurt: 1 }).patch(29, 5, 3, 9, { f: -0.3, ft: 'toxic', hurt: 1 }).patch(21, 8, 5, 3, { f: 0.3, ft: 'grate' }).face(20, 3, 's', 'oven').face(26, 3, 's', 'oven');
      L.door(23, 3, 'metal').room(22, 1, 3, 2, { ft: 'grate', wt: 'exit', c: 1.35 }).each(22, 1, 3, 1, c => L.exit[c] = 1);
      L.lamps(WHITE, 7, 0.85, [23, 42], [17, 27], [29, 27], [17, 37], [29, 37], [23, 28], [8, 23], [4, 12], [12, 12], [8, 18], [36, 27], [42, 36], [38, 32], [23, 22], [20, 14], [26, 14], [23, 5]);
      L.lamps(COLD, 7, 0.9, [5, 28], [11, 30], [5, 36], [11, 36]).lamp(20, 32, TOX, 7, 0.9).lamp(26, 32, TOX, 7, 0.9).lamp(16, 9, TOX, 7, 0.9).lamp(30, 9, TOX, 7, 0.9).lamps(WARM, 5, 1, [8, 7], [46, 30]);
      L.prop('cauldron', [15, 34], [31, 34], [22, 8], [24, 10], [35, 37]).prop('keg', [32, 27], [32, 28], [15, 27], [4, 34], [12, 18], [43, 27], [43, 28], [28, 15], [19, 15], [24, 17]).prop('presents', [36, 30], [40, 33], [4, 19]).prop('snowman', [4, 29], [11, 37]).prop('guard', [21, 24], [25, 24]).prop('tree', [35, 26]);
      L.mob('picket', [21, 28], [25, 28], [17, 33], [29, 33], [8, 23], [5, 18], [12, 15], [38, 30], [38, 36], [22, 18], [24, 21, 1], [31, 31, 1]);
      L.mob('nailer', [19, 27, 1], [28, 37], [4, 11], [12, 11, 1], [42, 28], [42, 35], [35, 33, 1], [20, 5], [26, 5]).mob('bomber', [8, 17], [30, 30, 1], [38, 27], [26, 23, 1], [8, 12, 2]).mob('foreman', [23, 27], [42, 32], [23, 7]);
      L.mob('charger', [5, 33], [11, 33, 1]).mob('spitter', [10, 29], [20, 12], [26, 12, 1]);
      L.item('sleigher', [4, 31]).item('launcher', [23, 13]).item('keygreen', [4, 10]).item('coat', [46, 29]).item('stars', [47, 31]);
      L.item('eggnog', [21, 44], [32, 38], [14, 38], [12, 28], [9, 24], [13, 19], [34, 38], [20, 24], [18, 15]).item('whiskey', [7, 6], [9, 6], [43, 38], [14, 26], [26, 19], [45, 31], [28, 4]).item('schnapps', [8, 6]);
      L.item('bells', [25, 44], [3, 28], [3, 32], [12, 37], [3, 16], [34, 27], [39, 38], [20, 17], [18, 4]).item('coal', [31, 38], [14, 28], [7, 21], [13, 10], [43, 33], [26, 17], [28, 12]).item('gifts', [22, 13], [24, 13], [27, 4], [45, 30], [19, 4]).item('plate', [12, 34], [37, 26], [22, 24], [27, 15], [9, 19]);
      L.trig(3, 10, 3, 2, { need: 'keygreen', spawn: [['bomber', 8, 18], ['picket', 13, 17], ['nailer', 12, 11], ['picket', 8, 11]], say: 'Somebody labelled this key LUNCH. Cute.' });
      L.trig(20, 14, 7, 2, { spawn: [['picket', 19, 6], ['picket', 27, 6], ['spitter', 23, 5]], say: 'So this is the lab. Smells like peppermint and lawsuits.' });
      return L;
    },
  },
  {
    name: 'The Stables', song: 'godrest', par: 360,
    memo: { from: 'The Reindeer (dictated, foaming)', re: 'All of the other reindeer', body: ['You laughed. You called him names.', 'You let us not play in any reindeer games, and then one foggy night you suddenly needed a favour.', 'Come outside, fat man. His nose has never been brighter.'], sign: 'Dasher, Vixen, and what is left of Blitzen' },
    make() {
      const L = new World(47, 48, [0.22, 0.22, 0.29]);
      L.start = [5.5, 42.5, E];
      L.room(3, 40, 8, 6, { ft: 'floorwood', wt: 'log', c: 1.7 }).face(6, 39, 's', 'fireplace').face(8, 46, 'n', 'nohoho').door(11, 42, 'wood');
      L.room(12, 30, 23, 16, { ft: 'snow', wt: 'log', sky: 1, c: 2.4 }).wall(19, 36, 6, 4, 'log').patch(12, 41, 23, 3, { ft: 'path' }).patch(21, 30, 3, 6, { ft: 'path' }).patch(28, 34, 5, 4, { f: 0.3 }).patch(30, 35, 2, 2, { f: 0.6 });
      L.door(35, 36, 'wood', { secret: true, tex: 'log' }).room(36, 35, 3, 3, { ft: 'hay', wt: 'bar' });
      L.door(15, 29, 'wood').room(8, 14, 12, 15, { ft: 'hay', wt: 'stable', c: 2.4 }); for (const y of [17, 21, 25]) { L.wall(8, y, 3, 1, 'stable'); L.wall(17, y, 3, 1, 'stable'); }
      L.door(7, 19, 'wood', { secret: true, tex: 'stable' }).room(4, 18, 3, 3, { ft: 'hay', wt: 'stable' });
      L.door(29, 29, 'red').room(25, 14, 12, 15, { ft: 'hay', wt: 'stable', c: 2.4 }); for (const y of [18, 22, 26]) { L.wall(25, y, 3, 1, 'stable'); L.wall(34, y, 3, 1, 'stable'); } L.patch(29, 18, 4, 5, { f: -0.25, ft: 'toxic', hurt: 1 });
      L.door(22, 29, 'gold').room(21, 13, 3, 16, { ft: 'path', wt: 'ice', sky: 1, c: 2.4 });
      L.room(8, 2, 30, 11, { ft: 'snow', wt: 'ice', sky: 1, c: 3 }); for (const [x, y] of [[13, 5], [32, 5], [13, 9], [32, 9], [18, 7], [27, 7]]) L.wall(x, y, 1, 1, 'candy');
      L.each(21, 2, 3, 1, c => L.exit[c] = 1);
      L.lamps(WARM, 7, 0.9, [6, 42, 1], [13, 16], [13, 22], [13, 27], [31, 16], [31, 27], [5, 19], [37, 36]).lamp(30, 20, TOX, 7, 1).lamps(WARM, 7, 1.1, [15, 40], [26, 40], [33, 32], [17, 32], [20, 13], [24, 13], [10, 4], [35, 4], [10, 11], [35, 11]).lamp(22, 7, RED, 9, 0.5).lamp(6, 40, FIRE, 4, 0.8);
      L.prop('lamp', [15, 40], [26, 40], [33, 32], [17, 32], [20, 12], [24, 12], [10, 4], [35, 4], [10, 11], [35, 11]).prop('fire', [29, 43], [14, 34]).lamp(29, 43, FIRE, 6, 1.1).lamp(14, 34, FIRE, 6, 1.1);
      L.prop('tree', [12, 45], [20, 45], [34, 45], [34, 30], [12, 30], [25, 31], [19, 31]).prop('snowman', [17, 37], [27, 33], [9, 7]).prop('keg', [28, 45], [18, 35], [16, 15], [19, 28], [33, 14], [36, 27], [28, 28], [15, 7], [30, 7], [18, 10]).prop('presents', [33, 44], [9, 22], [35, 20]);
      L.mob('picket', [16, 42], [24, 43], [30, 41], [18, 34], [22, 33], [13, 23], [31, 24], [22, 20], [26, 35, 1]).mob('nailer', [30, 35], [31, 36, 1], [27, 44], [22, 16], [11, 28], [33, 28, 1]).mob('bomber', [32, 40], [16, 31], [22, 24], [35, 16, 1]);
      L.mob('charger', [32, 43], [27, 32], [9, 19], [18, 23], [18, 27, 1], [35, 24], [26, 20, 1]).mob('spitter', [9, 27], [26, 24], [35, 15], [26, 16]).mob('foreman', [23, 31], [13, 15], [31, 15]).mob('rudolph', [22, 4]);
      L.item('keyred', [9, 15]).item('keygold', [35, 28]).item('schnapps', [37, 35], [22, 14]).item('coat', [5, 18]).item('stars', [5, 20], [37, 37]).item('topper', [36, 36]);
      L.item('eggnog', [4, 45], [10, 45], [33, 41], [13, 31], [18, 15], [12, 27], [26, 28], [21, 26], [8, 12], [37, 12], [37, 2], [8, 2]).item('whiskey', [31, 35], [18, 19], [8, 23], [36, 17], [23, 26], [12, 7], [33, 7], [25, 45]);
      L.item('bells', [10, 40], [34, 38], [12, 38], [19, 18], [8, 28], [36, 21], [25, 28], [23, 18], [11, 2], [34, 2], [11, 12], [34, 12]).item('coal', [4, 40], [23, 45], [34, 34], [8, 18], [19, 26], [25, 14], [21, 18], [17, 12], [28, 12], [20, 3]).item('gifts', [30, 36], [8, 14], [27, 14], [23, 14], [16, 2], [29, 2], [25, 3], [15, 12]).item('plate', [21, 45], [19, 14], [32, 28], [21, 22], [8, 7], [37, 7]);
      L.trig(8, 14, 3, 3, { need: 'keyred', spawn: [['charger', 13, 26], ['picket', 12, 24], ['picket', 14, 24]], say: 'Hoofbeats. Angry ones.' });
      L.trig(33, 27, 4, 2, { need: 'keygold', spawn: [['spitter', 31, 16], ['bomber', 30, 15], ['bomber', 32, 15]], say: 'Even the hay hates me.' });
      L.trig(10, 3, 26, 9, { say: 'Rudolph. Buddy. You look well. Bit rabid, but well.', boss: 'rudolph' });
      return L;
    },
  },
  {
    name: 'The Union Hall', song: 'carol', par: 330,
    memo: { from: 'Local 1225, Strike Committee', re: 'Final offer', body: ['One (1) dental plan. One (1) day off: the 26th. Zero (0) defenestrations.', 'You have ignored nineteen letters, so we built something from the parade float. It is nine feet tall and it cracks nuts.', 'Yours are first.'], sign: 'Pip Tinselbeard, aboard the Nutcracker' },
    make() {
      const L = new World(45, 45, [0.26, 0.23, 0.28]);
      L.start = [21.5, 41.5, N];
      L.room(18, 38, 7, 5, { ft: 'carpet', wt: 'planks' }).face(19, 37, 's', 'portrait').door(21, 37, 'wood');
      L.room(13, 26, 17, 11, { ft: 'carpet', wt: 'wrapred', c: 3 }).patch(19, 27, 5, 2, { f: 0.3, ft: 'floorwood' }); for (const [x, y] of [[16, 29], [26, 29], [16, 33], [26, 33]]) L.wall(x, y, 1, 1, 'candy');
      for (const [x, t] of [[15, 'strike'], [18, 'nohoho'], [24, 'dental'], [27, 'strike']]) L.face(x, 25, 's', t);
      L.door(12, 31, 'metal').room(3, 27, 9, 9, { ft: 'grate', wt: 'metal', c: 2 }).patch(6, 30, 3, 3, { f: 0.3, ft: 'floorwood' }).face(5, 26, 's', 'wanted');
      L.door(2, 34, 'wood', { secret: true, tex: 'metal' }); L.room(1, 33, 1, 3, { ft: 'carpet', wt: 'bar' });
      L.door(30, 31, 'wood').room(31, 27, 10, 9, { ft: 'checker', wt: 'bar', c: 1.8 }).patch(34, 30, 5, 1, { f: 0.45, ft: 'side' });
      L.door(36, 36, 'wood', { secret: true, tex: 'bar' }).room(35, 37, 3, 3, { ft: 'carpet', wt: 'shelf' });
      L.door(21, 25, 'red').room(19, 20, 5, 5, { ft: 'grate', wt: 'metal', c: 1.8 }).door(21, 19, 'green');
      L.room(7, 3, 29, 16, { ft: 'path', wt: 'ginger', sky: 1, c: 3.2 }).patch(18, 8, 7, 5, { f: 0.3, ft: 'snow' }).wall(21, 10, 1, 1, 'candy'); for (const [x, y] of [[11, 6], [31, 6], [11, 14], [31, 14], [16, 15], [26, 15], [16, 5], [26, 5]]) L.wall(x, y, 1, 1, 'candy');
      L.lamps(WARM, 8, 0.95, [21, 40], [15, 28], [28, 28], [15, 35], [28, 35], [21, 31], [21, 22]).lamps(WHITE, 6, 0.9, [4, 28], [10, 34], [7, 31]).lamps(RED, 7, 1, [33, 29], [38, 34]).lamps(WARM, 6, 0.8, [38, 28], [33, 34], [36, 38], [1, 34]).lamps(WARM, 8, 1.1, [9, 4], [34, 4], [9, 17], [34, 17], [18, 17], [25, 17]).lamp(20, 8, WARM, 6, 0.7).lamp(23, 12, WARM, 6, 0.7);
      L.prop('lamp', [9, 4], [34, 4], [9, 17], [34, 17], [18, 17], [25, 17]).prop('tree', [19, 9], [23, 9], [19, 11], [23, 11], [14, 27], [28, 27]).prop('keg', [13, 35], [29, 27], [11, 27], [40, 35], [13, 9], [29, 9], [8, 10], [34, 10], [21, 4]).prop('guard', [19, 21], [23, 21], [18, 29], [24, 29]).prop('fire', [14, 12], [28, 12]).lamp(14, 12, FIRE, 5, 1).lamp(28, 12, FIRE, 5, 1).prop('snowman', [32, 8]).prop('presents', [36, 30], [10, 17]);
      L.mob('picket', [18, 32], [24, 32], [20, 30], [22, 30], [33, 28], [39, 33], [5, 29], [21, 22], [14, 32, 1], [28, 32, 1]).mob('nailer', [20, 27], [22, 27], [28, 30], [14, 30], [32, 34], [39, 28], [10, 28], [4, 34, 1]).mob('bomber', [25, 35], [17, 35], [36, 28], [7, 34], [22, 21]).mob('foreman', [21, 28], [7, 28], [37, 34], [20, 23, 1]);
      L.mob('charger', [38, 32], [10, 32, 1]).mob('spitter', [4, 32]).mob('nutcracker', [21, 6]);
      L.item('keyred', [40, 28]).item('keygreen', [4, 28]).item('topper', [7, 31]).item('stars', [6, 30], [8, 32], [1, 33], [15, 9], [27, 9]).item('schnapps', [36, 38], [21, 24]).item('coat', [1, 35], [35, 39]);
      L.item('eggnog', [18, 42], [24, 42], [29, 36], [13, 26], [3, 35], [11, 35], [31, 35], [8, 3], [35, 3], [7, 18], [35, 18], [21, 14]).item('whiskey', [32, 27], [35, 29], [37, 29], [39, 29], [37, 38], [1, 34], [13, 4], [29, 4], [12, 16], [30, 16]);
      L.item('bells', [20, 42], [29, 26], [3, 30], [40, 32], [19, 24], [7, 8], [35, 8], [19, 17], [23, 17], [20, 9]).item('coal', [22, 42], [13, 36], [11, 29], [31, 28], [23, 24], [7, 12], [35, 12], [18, 3], [24, 3]).item('gifts', [24, 38], [3, 27], [35, 38], [19, 20], [23, 20], [10, 9], [32, 11], [17, 18], [25, 18]).item('plate', [18, 38], [40, 27], [8, 35], [22, 24], [8, 6], [34, 15]);
      L.trig(31, 27, 10, 9, { need: 'keyred', spawn: [['bomber', 33, 34], ['bomber', 34, 34], ['foreman', 32, 31]], say: 'Last call.' });
      L.trig(3, 27, 9, 9, { need: 'keygreen', spawn: [['nailer', 10, 34], ['picket', 9, 34], ['charger', 10, 30]], say: 'They built a whole armoury on my payroll.' });
      L.trig(9, 4, 25, 13, { say: 'You weaponised the NUTCRACKER?', boss: 'nutcracker' });
      return L;
    },
  },
];
