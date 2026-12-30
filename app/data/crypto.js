// The website is public, so the key that opens the saved work is locked here.
//   site key   32 random bytes, made once at setup, locks the GitHub key
//   login      username + password, stretched with PBKDF2, unlock the site key
const ITERATIONS = 600000;
const text = new TextEncoder(), back = new TextDecoder();
export const toB64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768)); return btoa(s); };
export const fromB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export const random = n => crypto.getRandomValues(new Uint8Array(n));
export const newKey = () => random(32);
export const importKey = bytes => crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt', 'decrypt']);

const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
// Layout: version 1, flag (1 = gzip), 12-byte nonce, ciphertext.
export async function sealBytes(key, bytes) {
  let flag = 0;
  if (typeof CompressionStream === 'function') { const small = await pipe(bytes, new CompressionStream('gzip')); if (small.length < bytes.length) { bytes = small; flag = 1; } }
  const head = new Uint8Array([1, flag]), iv = random(12);
  const box = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: head }, key, bytes));
  const out = new Uint8Array(14 + box.length); out.set(head); out.set(iv, 2); out.set(box, 14); return out;
}
export async function openBytes(key, data) {
  if (data[0] !== 1) throw new Error('This file is not in a format the site knows.');
  const bytes = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(2, 14), additionalData: data.slice(0, 2) }, key, data.slice(14)));
  return data[1] ? pipe(bytes, new DecompressionStream('gzip')) : bytes;
}
export const seal = (key, value) => sealBytes(key, text.encode(JSON.stringify(value)));
export const open = async (key, data) => JSON.parse(back.decode(await openBytes(key, data)));

async function loginKey(username, password, salt, iterations) {
  const secret = text.encode(`${username.trim().toLowerCase()}\n${password.normalize('NFKC')}`);
  const base = await crypto.subtle.importKey('raw', secret, 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
// An entry shows only which of the two logins it is. The username is not stored.
export async function makeLogin(role, username, password, dataKey, iterations = ITERATIONS) {
  const salt = random(16), key = await loginKey(username, password, salt, iterations);
  return { role, salt: toB64(salt), iterations, box: toB64(await seal(key, { role, key: toB64(dataKey) })) };
}
export async function tryLogin(accounts, username, password) {
  const tries = await Promise.all(accounts.users.map(async u => {
    try { return await open(await loginKey(username, password, fromB64(u.salt), u.iterations), fromB64(u.box)); } catch { return null; }
  }));
  return tries.find(Boolean) || null;
}
export function passwordProblem(p) {
  if (p.length < 10) return 'Use at least 10 characters. Four short words work well.';
  if (new Set(p.toLowerCase()).size < 5) return 'Use more different letters.';
  if (/^(.)\1+$|password|12345|qwerty/i.test(p)) return 'That is easy to guess. Try four random words.';
  return '';
}
const WORDS = 'acorn amber anchor apple arrow atlas autumn badge bagel bamboo banjo barley basil basket beacon beaver bench birch biscuit blanket blossom bottle boulder branch bridge bronze brook bucket buffalo bundle butter cabin cactus camel candle canoe canvas canyon carpet carrot castle cedar cello cherry chess chimney cider circle clover cobalt cobra cocoa comet compass copper coral cotton cougar coyote cradle crater cricket crystal daisy dolphin donkey dragon drum eagle easel echo elbow ember engine falcon feather ferry fiddle fern field finch flag flint flute forest fossil fox galaxy garden garlic garnet geyser ginger glacier goose granite grape gravel guitar hammer hammock harbor harvest hazel helmet heron hiking hollow honey hornet igloo indigo island ivory jacket jaguar jasmine jelly jigsaw jungle kayak kettle kitten koala ladder lagoon lantern lemon lentil lily lizard llama lobster locket lunar magnet mango maple marble meadow melon mint mirror mitten monsoon moose mosaic muffin mustard nectar needle nickel noodle nutmeg oasis oatmeal ocean olive onion orbit orchid otter oyster paddle panda panther parrot pasta peach peanut pebble pelican pencil penguin pepper piano pickle pigeon pillow pine planet plum pocket pony popcorn poppy potato prairie pretzel pumpkin puzzle quartz quilt rabbit raccoon radish rainbow raisin raven ribbon river robin rocket saddle saffron salmon sandal satin saturn scarf scooter seal shadow shell sierra silver sketch sled spider spinach spruce squash squid stable statue stream sunset swan sweater syrup tango teapot tiger timber toast tomato tower tractor trail tulip tundra turkey turnip turtle umbrella valley vanilla velvet violet violin walnut walrus willow window winter wizard wombat yogurt zebra zigzag'.split(' ');
export function suggestPassword() {
  const pick = n => { for (;;) { const [x] = crypto.getRandomValues(new Uint32Array(1)); if (x < 2 ** 32 - 2 ** 32 % n) return x % n; } };
  return [0, 1, 2, 3].map(() => WORDS[pick(WORDS.length)]).join('-') + '-' + (10 + pick(90));
}
