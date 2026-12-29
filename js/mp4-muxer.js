/* 純 JS H.264 MP4 封裝器（ISO-BMFF），搭配 WebCodecs VideoEncoder (avc: { format: 'avc' }) 使用，零外部套件。
   用法：const mux = MP4Muxer.create({ width, height, fps });
   mux.addSample(bytes, timestampUs, durationUs, isKey, avcC);
   const blob = mux.finish(); 或 const u8 = mux.finishBytes(); */
const MP4Muxer = (() => {
  const TS = 90000;
  const enc = s => { const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u };
  const concat = list => {
    let n = 0; for (const a of list) n += a.byteLength;
    const out = new Uint8Array(n); let o = 0;
    for (const a of list) { out.set(a, o); o += a.byteLength }
    return out;
  };
  const u32b = v => { const a = new Uint8Array(4); new DataView(a.buffer).setUint32(0, v >>> 0, false); return a };
  const box = (type, ...parts) => {
    const body = concat(parts), out = new Uint8Array(8 + body.byteLength);
    new DataView(out.buffer).setUint32(0, out.byteLength, false);
    out.set(enc(type), 4);
    out.set(body, 8);
    return out;
  };
  const fbox = (type, version, flags, ...parts) => {
    const h = new Uint8Array(4);
    h[0] = version & 0xff;
    h[1] = (flags >> 16) & 0xff;
    h[2] = (flags >> 8) & 0xff;
    h[3] = flags & 0xff;
    return box(type, h, ...parts);
  };
  const buf = size => { const a = new Uint8Array(size); return [a, new DataView(a.buffer)] };

  function makeFtyp() {
    return box('ftyp', enc('isom'), u32b(512), enc('isom'), enc('iso2'), enc('avc1'), enc('mp41'));
  }

  function makeMvhd(durTicks) {
    const [b, v] = buf(96);
    // creation(4), mod(4), timescale(4), duration(4)
    v.setUint32(8, TS, false);
    v.setUint32(12, Math.max(0, Math.round(durTicks)), false);
    v.setUint32(16, 0x00010000, false); // rate 1.0
    v.setUint16(20, 0x0100, false);     // volume 1.0
    // matrix (36 bytes at offset 32)
    v.setUint32(32, 0x00010000, false);
    v.setUint32(48, 0x00010000, false);
    v.setUint32(64, 0x40000000, false);
    // next_track_ID at offset 92
    v.setUint32(92, 2, false);
    return fbox('mvhd', 0, 0, b);
  }

  function makeTkhd(width, height, durTicks) {
    const [b, v] = buf(80);
    // track_ID at 8, duration at 16
    v.setUint32(8, 1, false);
    v.setUint32(16, Math.max(0, Math.round(durTicks)), false);
    // matrix (36 bytes at offset 36)
    v.setUint32(36, 0x00010000, false);
    v.setUint32(52, 0x00010000, false);
    v.setUint32(68, 0x40000000, false);
    // width & height 16.16 fixed-point at 72, 76
    v.setUint32(72, (width & 0xffff) << 16, false);
    v.setUint32(76, (height & 0xffff) << 16, false);
    return fbox('tkhd', 0, 3, b);
  }

  function makeMdhd(durTicks) {
    const [b, v] = buf(20);
    v.setUint32(8, TS, false);
    v.setUint32(12, Math.max(0, Math.round(durTicks)), false);
    v.setUint16(16, 0x55C4, false); // 'und'
    return fbox('mdhd', 0, 0, b);
  }

  function makeHdlr() {
    const [b, v] = buf(20);
    b.set(enc('vide'), 4);
    const name = enc('VideoHandler\0');
    return fbox('hdlr', 0, 0, b, name);
  }

  function makeVmhd() {
    const [b] = buf(8);
    return fbox('vmhd', 0, 1, b);
  }

  function makeDinf() {
    const url = fbox('url ', 0, 1);
    const dref = fbox('dref', 0, 0, u32b(1), url);
    return box('dinf', dref);
  }

  function makeStsd(width, height, avcCBytes) {
    const [b, v] = buf(78);
    // 6 reserved + 2 data_ref_index(1)
    v.setUint16(6, 1, false);
    // width(24), height(26)
    v.setUint16(24, width, false);
    v.setUint16(26, height, false);
    // horiz/vert resolution 72 dpi (0x00480000)
    v.setUint32(28, 0x00480000, false);
    v.setUint32(32, 0x00480000, false);
    // frame_count = 1
    v.setUint16(40, 1, false);
    // compressor name (32 bytes at 42..73) = zeros
    // depth = 24 at 74, pre_defined = -1 at 76
    v.setUint16(74, 0x0018, false);
    v.setInt16(76, -1, false);
    const avcC = box('avcC', avcCBytes);
    const pasp = box('pasp', u32b(1), u32b(1));
    const avc1 = box('avc1', b, avcC, pasp);
    return fbox('stsd', 0, 0, u32b(1), avc1);
  }

  function makeStts(deltas) {
    const runs = [];
    for (const d of deltas) {
      if (runs.length && runs[runs.length - 1][1] === d) runs[runs.length - 1][0]++;
      else runs.push([1, d]);
    }
    const [b, v] = buf(4 + runs.length * 8);
    v.setUint32(0, runs.length, false);
    for (let i = 0; i < runs.length; i++) {
      v.setUint32(4 + i * 8, runs[i][0], false);
      v.setUint32(8 + i * 8, runs[i][1], false);
    }
    return fbox('stts', 0, 0, b);
  }

  function makeCtts(offsets) {
    if (!offsets.some(x => x !== 0)) return null;
    const minOff = Math.min(...offsets);
    const useV1 = minOff < 0;
    const runs = [];
    for (const d of offsets) {
      if (runs.length && runs[runs.length - 1][1] === d) runs[runs.length - 1][0]++;
      else runs.push([1, d]);
    }
    const [b, v] = buf(4 + runs.length * 8);
    v.setUint32(0, runs.length, false);
    for (let i = 0; i < runs.length; i++) {
      v.setUint32(4 + i * 8, runs[i][0], false);
      if (useV1) v.setInt32(8 + i * 8, runs[i][1], false);
      else v.setUint32(8 + i * 8, runs[i][1], false);
    }
    return fbox('ctts', useV1 ? 1 : 0, 0, b);
  }

  function makeStss(keys) {
    const [b, v] = buf(4 + keys.length * 4);
    v.setUint32(0, keys.length, false);
    for (let i = 0; i < keys.length; i++) v.setUint32(4 + i * 4, keys[i], false);
    return fbox('stss', 0, 0, b);
  }

  function makeStsc() {
    const [b, v] = buf(16);
    v.setUint32(0, 1, false); // entry_count
    v.setUint32(4, 1, false); // first_chunk
    v.setUint32(8, 1, false); // samples_per_chunk
    v.setUint32(12, 1, false); // sample_description_index
    return fbox('stsc', 0, 0, b);
  }

  function makeStsz(sizes) {
    const [b, v] = buf(8 + sizes.length * 4);
    v.setUint32(0, 0, false); // sample_size = 0 (variable)
    v.setUint32(4, sizes.length, false);
    for (let i = 0; i < sizes.length; i++) v.setUint32(8 + i * 4, sizes[i], false);
    return fbox('stsz', 0, 0, b);
  }

  function makeStco(offsets) {
    const big = offsets.some(o => o > 0xffffffff);
    if (!big) {
      const [b, v] = buf(4 + offsets.length * 4);
      v.setUint32(0, offsets.length, false);
      for (let i = 0; i < offsets.length; i++) v.setUint32(4 + i * 4, offsets[i], false);
      return fbox('stco', 0, 0, b);
    }
    const [b, v] = buf(4 + offsets.length * 8);
    v.setUint32(0, offsets.length, false);
    for (let i = 0; i < offsets.length; i++) {
      const hi = Math.floor(offsets[i] / 0x100000000);
      const lo = offsets[i] >>> 0;
      v.setUint32(4 + i * 8, hi, false);
      v.setUint32(8 + i * 8, lo, false);
    }
    return fbox('co64', 0, 0, b);
  }

  function create({ width, height, fps = 30 }) {
    const samples = [];
    const sizes = [];
    const deltas = [];
    const ctsOffsets = [];
    const keys = [];
    let avcCBytes = null;
    let totalBytes = 0;
    let dtsTicks = 0;
    const defaultDelta = Math.max(1, Math.round(TS / fps));

    function addSample(bytes, timestampUs, durationUs, isKey, avcC) {
      const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
      if (avcC && !avcCBytes) {
        if (avcC instanceof Uint8Array) avcCBytes = avcC.slice();
        else if (ArrayBuffer.isView(avcC)) avcCBytes = new Uint8Array(avcC.buffer, avcC.byteOffset, avcC.byteLength).slice();
        else avcCBytes = new Uint8Array(avcC).slice();
      }
      const delta = durationUs && durationUs > 0 ? Math.max(1, Math.round(durationUs * TS / 1e6)) : defaultDelta;
      const pts = timestampUs != null ? Math.round(timestampUs * TS / 1e6) : dtsTicks;
      const idx = samples.length + 1;
      samples.push(u8);
      sizes.push(u8.byteLength);
      deltas.push(delta);
      ctsOffsets.push(pts - dtsTicks);
      if (isKey) keys.push(idx);
      totalBytes += u8.byteLength;
      dtsTicks += delta;
    }

    function finishBytes() {
      if (!samples.length) throw new Error('MP4Muxer: 沒有任何影格資料');
      if (!avcCBytes) throw new Error('MP4Muxer: 缺少 H.264 avcC 設定資訊');
      const ftyp = makeFtyp();
      const mdatHeaderSize = totalBytes + 8 > 0xffffffff ? 16 : 8;
      const mdatDataOffset = ftyp.byteLength + mdatHeaderSize;
      const offsets = [];
      let cur = mdatDataOffset;
      for (const sz of sizes) { offsets.push(cur); cur += sz }

      let mdatHead;
      if (mdatHeaderSize === 8) {
        mdatHead = new Uint8Array(8);
        new DataView(mdatHead.buffer).setUint32(0, 8 + totalBytes, false);
        mdatHead.set(enc('mdat'), 4);
      } else {
        mdatHead = new Uint8Array(16);
        const dv = new DataView(mdatHead.buffer);
        dv.setUint32(0, 1, false);
        mdatHead.set(enc('mdat'), 4);
        const bigSize = 16 + totalBytes;
        dv.setUint32(8, Math.floor(bigSize / 0x100000000), false);
        dv.setUint32(12, bigSize >>> 0, false);
      }

      const stblParts = [makeStsd(width, height, avcCBytes), makeStts(deltas)];
      const ctts = makeCtts(ctsOffsets);
      if (ctts) stblParts.push(ctts);
      stblParts.push(makeStss(keys), makeStsc(), makeStsz(sizes), makeStco(offsets));

      const minf = box('minf', makeVmhd(), makeDinf(), box('stbl', ...stblParts));
      const mdia = box('mdia', makeMdhd(dtsTicks), makeHdlr(), minf);
      const trak = box('trak', makeTkhd(width, height, dtsTicks), mdia);
      const moov = box('moov', makeMvhd(dtsTicks), trak);

      return concat([ftyp, mdatHead, ...samples, moov]);
    }

    function finish() {
      return new Blob([finishBytes()], { type: 'video/mp4' });
    }

    return { addSample, finish, finishBytes, get count() { return samples.length }, get durationSec() { return dtsTicks / TS } };
  }

  return { create };
})();
