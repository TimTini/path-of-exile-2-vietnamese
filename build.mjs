import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  decompressedBundleSize,
  decompressSliceInBundle,

  readIndexBundle,
} from 'pathofexile-dat/bundles.js';
import { murmur64a } from './node_modules/pathofexile-dat/dist/utils/murmur2.js';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const outRoot = path.resolve(scriptDir, 'package');

const HEADER_BYTES = 60;
const CHUNK_SIZE = 262144;
const FILE_RECORD_BYTES = 20;
const BUNDLE_SUFFIX = '.bundle.bin';

function fail(message) {
  throw new Error(message);
}

function assertPositiveInt32(value, label) {
  if (!Number.isInteger(value) || value < 0 || value > 0x7fffffff) {
    fail(label + ' does not fit in a positive int32');
  }
}

function assertInside(root, target) {
  const resolvedRoot = path.resolve(root);
  const resolvedTarget = path.resolve(target);
  const relative = path.relative(resolvedRoot, resolvedTarget);
  if (relative === '' || relative.startsWith('..') || path.isAbsolute(relative)) {
    fail('path escapes ' + resolvedRoot + ': ' + resolvedTarget);
  }
  return resolvedTarget;
}

function assertSafeSegment(segment, label) {
  if (segment === '.' || segment === '..' || !/^[A-Za-z0-9_.-]+$/.test(segment)) {
    fail('unsafe ' + label + ' segment: ' + segment);
  }
}

function assertSafeRelative(relativePath, label) {
  if (typeof relativePath !== 'string' || relativePath.length === 0) {
    fail('missing ' + label);
  }
  if (relativePath.includes('\\') || relativePath.includes('\0') || relativePath.includes('//')) {
    fail('unsafe ' + label + ': ' + relativePath);
  }
  if (relativePath.startsWith('/') || relativePath.endsWith('/')) {
    fail('unsafe ' + label + ': ' + relativePath);
  }
  const segments = relativePath.split('/');
  for (const segment of segments) {
    assertSafeSegment(segment, label);
  }
  return segments;
}

function sameBytes(left, right) {
  if (left.length !== right.length) {
    return false;
  }
  return Buffer.compare(left, right) === 0;
}

function decompressWholeBundle(compressed) {
  if (compressed.length < HEADER_BYTES) {
    fail('bundle is shorter than the 60 byte header');
  }
  const size = decompressedBundleSize(compressed);
  assertPositiveInt32(size, 'decompressed bundle size');
  if (size === 0) {
    fail('decompressed bundle is empty');
  }
  const raw = Buffer.alloc(size);
  decompressSliceInBundle(compressed, 0, raw);
  return raw;
}

function splitRawChunks(raw) {
  const chunks = [];
  const fullCount = Math.floor(raw.length / CHUNK_SIZE);
  const tail = raw.length % CHUNK_SIZE;
  for (let index = 0; index < fullCount; index += 1) {
    const start = index * CHUNK_SIZE;
    chunks.push(raw.subarray(start, start + CHUNK_SIZE));
  }
  if (tail === 0) {
    // pathofexile-dat treats the last chunk as size % 262144, so an exact
    // multiple needs one extra empty chunk. The bytes themselves stay exact.
    chunks.push(Buffer.alloc(0));
  } else {
    chunks.push(raw.subarray(fullCount * CHUNK_SIZE));
  }

  let covered = 0;
  for (let index = 0; index < chunks.length; index += 1) {
    const isLast = index === chunks.length - 1;
    const expected = isLast ? raw.length % CHUNK_SIZE : CHUNK_SIZE;
    if (chunks[index].length !== expected) {
      fail('chunk split does not match the decompressor');
    }
    covered += chunks[index].length;
  }
  if (covered !== raw.length) {
    fail('chunks do not cover the raw payload');
  }
  return chunks;
}

function packRawChunk(rawChunk) {
  const packed = Buffer.alloc(2 + rawChunk.length);
  packed[0] = 0xcc;
  packed[1] = 0x0c;
  if (rawChunk.length > 0) {
    packed.set(rawChunk, 2);
  }
  return packed;
}

function assertHeaderTemplate(header, template) {
  const keptRanges = [
    [12, 20],
    [44, 60],
  ];
  for (const range of keptRanges) {
    for (let offset = range[0]; offset < range[1]; offset += 1) {
      if (header[offset] !== template[offset]) {
        fail('bundle header template changed at offset ' + offset);
      }
    }
  }
}

function repackBundle(originalCompressed, raw) {
  assertPositiveInt32(raw.length, 'raw payload size');
  if (originalCompressed.length < HEADER_BYTES) {
    fail('bundle is shorter than the 60 byte header');
  }
  const template = Buffer.from(originalCompressed.subarray(0, HEADER_BYTES));
  const header = Buffer.from(template);
  const rawChunks = splitRawChunks(raw);
  const packedChunks = [];
  let packedPayloadSize = 0;
  for (const rawChunk of rawChunks) {
    const packedChunk = packRawChunk(rawChunk);
    packedPayloadSize += packedChunk.length;
    assertPositiveInt32(packedPayloadSize, 'packed payload size');
    packedChunks.push(packedChunk);
  }

  const chunkCount = packedChunks.length;
  const headSize = 48 + 4 * chunkCount;
  assertPositiveInt32(headSize, 'bundle head size');
  header.writeUInt32LE(raw.length, 0);
  header.writeUInt32LE(packedPayloadSize, 4);
  header.writeUInt32LE(headSize, 8);
  header.writeBigUInt64LE(BigInt(raw.length), 20);
  header.writeBigUInt64LE(BigInt(packedPayloadSize), 28);
  header.writeUInt32LE(chunkCount, 36);
  header.writeUInt32LE(CHUNK_SIZE, 40);
  assertHeaderTemplate(header, template);

  const chunkTable = Buffer.alloc(chunkCount * 4);
  for (let index = 0; index < chunkCount; index += 1) {
    chunkTable.writeUInt32LE(packedChunks[index].length, index * 4);
  }
  const packed = Buffer.concat([header, chunkTable, ...packedChunks]);
  if (packed.length !== 12 + headSize + packedPayloadSize) {
    fail('packed bundle length does not match the header');
  }

  const view = new DataView(packed.buffer, packed.byteOffset, packed.byteLength);
  if (view.getUint32(0, true) !== raw.length) {
    fail('header raw size was not stored');
  }
  if (view.getUint32(4, true) !== packedPayloadSize) {
    fail('header packed size was not stored');
  }
  if (view.getUint32(8, true) !== headSize) {
    fail('header head size was not stored');
  }
  if (view.getBigUint64(20, true) !== BigInt(raw.length)) {
    fail('header raw size 64 was not stored');
  }
  if (view.getBigUint64(28, true) !== BigInt(packedPayloadSize)) {
    fail('header packed size 64 was not stored');
  }
  if (view.getUint32(36, true) !== chunkCount) {
    fail('header chunk count was not stored');
  }
  if (view.getUint32(40, true) !== CHUNK_SIZE) {
    fail('header chunk size was not stored');
  }

  let payloadOffset = HEADER_BYTES + chunkCount * 4;
  for (let index = 0; index < chunkCount; index += 1) {
    const chunkLength = view.getUint32(HEADER_BYTES + index * 4, true);
    if (chunkLength !== packedChunks[index].length) {
      fail('chunk length table does not match the payload');
    }
    if (packed[payloadOffset] !== 0xcc || packed[payloadOffset + 1] !== 0x0c) {
      fail('chunk is missing the CC 0C frame');
    }
    payloadOffset += chunkLength;
  }
  if (payloadOffset !== packed.length) {
    fail('payload size does not match the chunk lengths');
  }

  const roundtrip = Buffer.alloc(raw.length);
  decompressSliceInBundle(packed, 0, roundtrip);
  if (decompressedBundleSize(packed) !== raw.length || !sameBytes(roundtrip, raw)) {
    fail('decompressed roundtrip does not match the expected payload');
  }
  return packed;
}

function readFileRecord(filesInfo, recordAt) {
  if (recordAt < 0 || recordAt + FILE_RECORD_BYTES > filesInfo.length) {
    fail('filesInfo record is outside the table');
  }
  const view = new DataView(filesInfo.buffer, filesInfo.byteOffset, filesInfo.byteLength);
  return {
    bundleIndex: view.getInt32(recordAt + 8, true),
    offset: view.getInt32(recordAt + 12, true),
    size: view.getInt32(recordAt + 16, true),
  };
}

function writeFileLocation(filesInfo, recordAt, fileOffset, fileSize) {
  assertPositiveInt32(fileOffset, 'file offset');
  assertPositiveInt32(fileSize, 'file size');
  const view = new DataView(filesInfo.buffer, filesInfo.byteOffset, filesInfo.byteLength);
  view.setUint32(recordAt + 12, fileOffset, true);
  view.setUint32(recordAt + 16, fileSize, true);
  if (view.getUint32(recordAt + 12, true) !== fileOffset || view.getUint32(recordAt + 16, true) !== fileSize) {
    fail('file offset and size were not stored');
  }
}

function readBundleEntry(bundlesInfo, bundleIndex) {
  if (!Number.isInteger(bundleIndex) || bundleIndex < 0) {
    fail('bundle index is invalid');
  }
  const view = new DataView(bundlesInfo.buffer, bundlesInfo.byteOffset, bundlesInfo.byteLength);
  let offset = 0;
  for (let index = 0; index <= bundleIndex; index += 1) {
    if (offset + 8 > bundlesInfo.length) {
      fail('bundlesInfo ended before bundle ' + bundleIndex);
    }
    const nameLength = view.getInt32(offset, true);
    if (nameLength <= 0 || nameLength > bundlesInfo.length - offset - 8) {
      fail('bundle name length is invalid at index ' + index);
    }
    const nameStart = offset + 4;
    const sizeOffset = nameStart + nameLength;
    if (index === bundleIndex) {
      return {
        nameBytes: bundlesInfo.subarray(nameStart, sizeOffset),
        sizeOffset,
      };
    }
    offset = sizeOffset + 4;
  }
  fail('bundle index was not found');
}

function writeBundleSize(bundlesInfo, sizeOffset, byteLength) {
  assertPositiveInt32(byteLength, 'bundle decompressed size');
  if (sizeOffset < 0 || sizeOffset + 4 > bundlesInfo.length) {
    fail('bundle size field is outside bundlesInfo');
  }
  const view = new DataView(bundlesInfo.buffer, bundlesInfo.byteOffset, bundlesInfo.byteLength);
  view.setUint32(sizeOffset, byteLength, true);
  if (view.getUint32(sizeOffset, true) !== byteLength) {
    fail('bundle decompressed size was not stored');
  }
}

import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const json = name => JSON.parse(fs.readFileSync(path.join(scriptDir,name),'utf8'));
if (process.argv.length !== 3) fail('Usage: node build.mjs <game folder>');
const game = path.resolve(process.argv[2]);
const vi = json('vi.json');
const plan = json('patch.json');
const expected = json('checksums.json');
const original = fs.readFileSync(path.join(game,'Bundles2','_.index.bin'));
assert.equal(hash(original),expected.index,'Incompatible game index. Use an unmodified supported build.');
if (fs.existsSync(outRoot)) fail('Output package already exists. Move it before building.');
fs.mkdirSync(outRoot);

function write(relative, bytes) {
  const dest = assertInside(outRoot,path.join(outRoot,...assertSafeRelative(relative,'output')));
  assert.equal(hash(bytes),expected.files[relative],relative);
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.writeFileSync(dest,bytes,{flag:'wx'});
  assert.equal(hash(fs.readFileSync(dest)),expected.files[relative]);
  delete expected.files[relative];
}

function editTable(src, spec, wide) {
  const fixed = Buffer.from(src);
  const offsets = new Map();
  const parts = [fixed];
  let end = src.length - spec.start;
  for (const [pos,key] of spec.pointers) {
    if (!offsets.has(key)) {
      const text = vi[key];
      const bytes = wide ? Buffer.alloc(Array.from(text).length * 4) : Buffer.from(text,'utf16le');
      if (wide) {
        let at = 0;
        for (const c of text) at = bytes.writeUInt32LE(c.codePointAt(0),at);
      }
      offsets.set(key,end);
      parts.push(bytes,Buffer.alloc(4));
      end += bytes.length + 4;
    }
    fixed.writeBigUInt64LE(BigInt(offsets.get(key)),pos);
  }
  return Buffer.concat(parts);
}

const fonts = json('font-delta.json');
function translate(name,src) {
  if (name.endsWith('.ttf')) {
    return Buffer.concat(fonts[path.basename(name)].map(op => {
      if (typeof op === 'string') return Buffer.from(op,'base64');
      const [start,length] = op;
      assert(start >= 0 && length > 0 && start + length <= src.length);
      return src.subarray(start,start + length);
    }));
  }
  const spec = plan[name] ?? plan[name.replace('.datcl64','.datc64')];
  if (spec.pointers) return editTable(src,spec,name.endsWith('.datcl64'));
  const chunks = [];
  let last = 0;
  for (const [start,stop,key] of spec.edits) {
    assert(start >= last && stop <= src.length && start <= stop);
    chunks.push(src.subarray(last,start),Buffer.from(vi[key],'utf16le'));
    last = stop;
  }
  return Buffer.concat([...chunks,src.subarray(last)]);
}

for (const [name,spec] of Object.entries(plan)) {
  if (!spec.srt) continue;
  assertSafeRelative(name,'subtitles');
  const raw = fs.readFileSync(path.join(game,name));
  assert.equal(hash(raw),spec.hash,name);
  const text = raw.toString('utf8');
  const cues = new Map(spec.srt);
  const output = text.split(/(\r\n\r\n)/).map(block=>{
    const match = /^(\uFEFF?(\d+)\r\n[^\n]+\n)([\s\S]*)$/.exec(block);
    if (!match || !cues.has(match[2])) return block;
    const value = vi[cues.get(match[2])].replace(/\r?\n/g,'\r\n');
    return match[1] + value + match[3].match(/(?:\r\n)*$/)[0];
  }).join('');
  write(name,Buffer.from(output));
}
const indexRaw=decompressWholeBundle(original);
const views=readIndexBundle(indexRaw);
const targets=new Map(),groups=new Map();
for(const name of Object.keys(expected.assets)){
 assertSafeRelative(name,'asset');
 const key=Buffer.from(murmur64a(name)).readBigUInt64LE();
 assert(!targets.has(key));targets.set(key,name);
}
const files=Buffer.from(views.filesInfo.buffer,views.filesInfo.byteOffset,views.filesInfo.length);
const found=new Set();
for(let pos=0;pos<files.length;pos+=20){
 const name=targets.get(files.readBigUInt64LE(pos));if(!name)continue;
 assert(!found.has(name),name);found.add(name);
 const r=readFileRecord(files,pos);
 if(!groups.has(r.bundleIndex))groups.set(r.bundleIndex,[]);
 groups.get(r.bundleIndex).push({...r,name,pos});
}
assert.equal(found.size,targets.size);
console.log(found.size,groups.size);
for (const [id,items] of groups) {
  const entry = readBundleEntry(views.bundlesInfo,id);
  const file = Buffer.from(entry.nameBytes).toString()+BUNDLE_SUFFIX;
  assertSafeRelative(file,'bundle');
  const compressed = fs.readFileSync(path.join(game,'Bundles2',file));
  const raw = decompressWholeBundle(compressed);
  const parts = [raw];
  let end = raw.length;
  for (const {pos,name,offset,size} of items) {
    assert(offset >= 0 && size > 0 && offset + size <= raw.length);
    const asset = translate(name,raw.subarray(offset,offset+size));
    assert.equal(hash(asset),expected.assets[name],name);
    parts.push(asset);
    writeFileLocation(files,pos,end,asset.length);
    end += asset.length;
  }
  writeBundleSize(views.bundlesInfo,entry.sizeOffset,end);
  write('Bundles2/'+file,repackBundle(compressed,Buffer.concat(parts)));
}
write('Bundles2/_.index.bin',repackBundle(original,indexRaw));
assert.deepEqual(Object.keys(expected.files),[]);
console.log('Verified all files in package.');
