// SPDX-License-Identifier: GPL-3.0-or-later
import { tr } from './i18n.js';
// ArcDrop browser transfer module.
import { state, LIMIT, CHUNK, sleep, sizeText, wakePoll } from './core.js';
import { $, show, notice, progress } from './ui.js';
import { signal, newSignalId } from './api.js';
import { renderPeers } from './discovery.js';
import { Sha256 } from './sha256.js';

export const UI_UPDATE_INTERVAL_MS = 100;
export const RECEIVE_SEGMENT_BYTES = 1024 * 1024;
// WebCrypto digest() requires a contiguous buffer; use incremental SHA-256
// above this threshold (or when WebCrypto is unavailable) to avoid extra RAM.
export const INTEGRITY_MAX_BYTES = 8 * 1024 * 1024;

async function smallFileDigest(file) {
  if (file.size > INTEGRITY_MAX_BYTES || !globalThis.crypto?.subtle?.digest) return null;
  const result = await globalThis.crypto.subtle.digest('SHA-256', await file.arrayBuffer());
  return Array.from(new Uint8Array(result), (x) => x.toString(16).padStart(2, '0')).join('');
}

export function transferProgress(t, title, current, total, details, force = false) {
  const now = Date.now();
  if (!force && t.lastUiAt !== undefined && now - t.lastUiAt < UI_UPDATE_INTERVAL_MS) return;
  t.lastUiAt = now;
  progress(title, current, total, details);
}

function flushReceiveSegment(t) {
  if (!t.received?.length) return;
  if (!t.parts) t.parts = [];
  t.parts.push(new Blob(t.received, { type: 'application/octet-stream' }));
  t.received = [];
  t.segmentBytes = 0;
}

export function clearIncoming() {
  const request = state.incoming;
  if (request?.timeout) clearTimeout(request.timeout);
  state.incoming = null;
  show('incoming', false);
  wakePoll();
  return request;
}

export const DOWNLOAD_CLOSE_MS = 5000;
let downloadCountdownTimer = null;

function stopDownloadCountdown() {
  if (downloadCountdownTimer !== null) clearInterval(downloadCountdownTimer);
  downloadCountdownTimer = null;
  $('download-countdown').classList.add('hidden');
  $('download-hint').classList.remove('hidden');
  $('download-link').textContent = tr('saveFile');
}

function renderDownloadCountdown(remaining) {
  $('download-countdown-value').textContent = tr('seconds', remaining);
}

export function cleanDownload() {
  stopDownloadCountdown();
  if (state.blobUrl) URL.revokeObjectURL(state.blobUrl);
  state.blobUrl = null;
  show('download', false);
}

// The browser does not expose a reliable "saved to disk" event. Start only
// when the user requests a download, and keep the Blob URL alive for 5s.
export function startDownloadCountdown() {
  if (!state.blobUrl || $('download').classList.contains('hidden')) return;
  if (downloadCountdownTimer !== null) clearInterval(downloadCountdownTimer);
  const deadline = Date.now() + DOWNLOAD_CLOSE_MS;
  $('download-link').textContent = tr('saveAgain');
  $('download-hint').classList.add('hidden');
  $('download-countdown').classList.remove('hidden');
  const update = () => {
    const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    if (remaining === 0) { cleanDownload(); return; }
    renderDownloadCountdown(remaining);
  };
  update();
  downloadCountdownTimer = setInterval(update, 250);
}

export function resetTransfer() {
  const t = state.active;
  if (t) {
    if (t.timeout) clearTimeout(t.timeout);
    t.received = [];
    t.parts = [];
    if (t.channel && t.channel.readyState !== 'closed') t.channel.close();
    if (t.pc) t.pc.close();
  }
  state.active = null;
  clearIncoming();
  wakePoll();
  show('transfer', false);
  renderPeers();
}

export async function cancelTransfer(reason = () => tr('canceled'), notify = true) {
  const peer = state.active?.peerId || state.incoming?.from;
  const transferId = state.active?.transferId || state.incoming?.transferId || null;
  resetTransfer();
  notice(reason, true);
  if (notify && peer && state.session) {
    try { await signal(peer, 'bye', {}, transferId); } catch { /* peer already disconnected */ }
  }
}
// The server's directory iteration order is unstable. Preserve known order,
// allocate fixed visual slots, and reuse existing DOM nodes during polling.

export function armTimeout(active) {
  active.deadline = Date.now() + 30000;
  if (active.timeout) return;
  const check = () => {
    active.timeout = null;
    if (state.active !== active || active.finished) return;
    if (Date.now() >= active.deadline) {
      void cancelTransfer(() => tr('timeout'));
      return;
    }
    active.timeout = setTimeout(check, Math.max(1, active.deadline - Date.now()));
  };
  active.timeout = setTimeout(check, 30000);
}

export async function beginInvite(peer, file) {
  if (state.active || state.incoming) return;
  if (!file) return;
  if (file.size > LIMIT) { notice(() => tr('tooLarge'), true); return; }
  cleanDownload();
  const active = { peerId: peer.id, peerName: peer.name, role: 'sender', file, pc: null, channel: null, candidates: [], received: [], parts: [], segmentBytes: 0, bytes: 0, timeout: null, phase: 'awaiting-approval', transferId: peer.protocolVersion === 2 ? newSignalId() : null };
  state.active = active;
  wakePoll();
  armTimeout(active); renderPeers();
  progress(tr('pending'), 0, file.size, tr('approval', peer.name));
  try { await signal(peer.id, 'invite', { name: file.name, size: file.size }, active.transferId); }
  catch (err) { if (state.active === active) await cancelTransfer(err.message, false); }
}

export async function acceptIncoming() {
  const request = state.incoming;
  if (!request || state.active) return;
  clearIncoming();
  const t = { peerId: request.from, peerName: request.sender, role: 'receiver',
    offer: request.body, pc: null, channel: null, candidates: [], received: [], parts: [], segmentBytes: 0, bytes: 0, timeout: null, phase: 'awaiting-offer', transferId: request.transferId || null };
  state.active = t;
  wakePoll();
  armTimeout(t); renderPeers();
  progress(tr('prepareReceive'), 0, t.offer.size, tr('connectTo', t.peerName));
  try { await signal(t.peerId, 'accept', {}, t.transferId); }
  catch (err) { await cancelTransfer(err.message, false); }
}

export async function declineIncoming() {
  const request = clearIncoming();
  renderPeers();
  if (request) try { await signal(request.from, 'decline', {}, request.transferId); } catch { /* disconnected */ }
}

export function installChannel(t, channel) {
  t.channel = channel;
  channel.binaryType = 'arraybuffer';
  channel.bufferedAmountLowThreshold = 256 * 1024;
  channel.onopen = () => {
    if (state.active !== t) return;
    armTimeout(t);
    if (t.role === 'sender') void sendFile(t).catch((err) => {
      if (state.active === t) void cancelTransfer(err.message);
    });
    else { t.phase = 'receiving'; progress(tr('receiving'), 0, t.offer.size, tr('receiveFrom', t.peerName)); }
  };
  channel.onmessage = (ev) => {
    if (state.active !== t) return;
    try { receiveMessage(t, ev.data); }
    catch (err) { void cancelTransfer(err.message); }
  };
  channel.onerror = () => {
    if (state.active === t && !t.finished)
      void cancelTransfer(() => tr('channelError'));
  };
}

export async function sendFile(t) {
  const channel = t.channel;
  if (state.active !== t || channel.readyState !== 'open') throw Error(tr('interrupted'));
  t.phase = 'sending';
  const sha256 = await smallFileDigest(t.file);
  const streamHash = sha256 === null ? new Sha256() : null;
  if (state.active !== t || channel.readyState !== 'open') throw Error(tr('interrupted'));
  channel.send(JSON.stringify({ type: 'meta', name: t.file.name, size: t.file.size, integrity: 'sha256' }));
  for (let offset = 0; offset < t.file.size; offset += CHUNK) {
    if (state.active !== t || channel.readyState !== 'open') throw Error(tr('interrupted'));
    while (channel.bufferedAmount > 1024 * 1024) {
      if (state.active !== t || channel.readyState !== 'open') throw Error(tr('interrupted'));
      await sleep(30);
    }
    const bytes = await t.file.slice(offset, Math.min(t.file.size, offset + CHUNK)).arrayBuffer();
    if (state.active !== t || channel.readyState !== 'open') throw Error(tr('interrupted'));
    if (streamHash) streamHash.update(new Uint8Array(bytes));
    channel.send(bytes);
    t.bytes = Math.min(t.file.size, offset + bytes.byteLength);
    armTimeout(t);
    transferProgress(t, tr('sending'), t.bytes, t.file.size, tr('sendingTo', t.peerName));
  }
  if (state.active !== t || channel.readyState !== 'open') throw Error(tr('interrupted'));
  t.phase = 'awaiting-ack';
  channel.send(JSON.stringify({ type: 'end', sha256: sha256 ?? streamHash.digestHex() }));
  transferProgress(t, tr('awaitAck'), t.file.size, t.file.size, tr('confirming'), true);
  armTimeout(t);
}

async function verifyAndComplete(t, blob, expected) {
  const result = await globalThis.crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
  const digest = Array.from(new Uint8Array(result), (x) => x.toString(16).padStart(2, '0')).join('');
  if (digest !== expected) throw Error(tr('integrityFailed'));
  if (state.active !== t) return;
  completeReceive(t, blob);
}

function completeReceive(t, blob) {
  if (state.active !== t) return;
  t.phase = 'complete';
  cleanDownload(); state.blobUrl = URL.createObjectURL(blob);
  $('download-link').href = state.blobUrl;
  $('download-link').download = t.offer.name;
  $('download-title').textContent = `${t.offer.name} · ${sizeText(t.bytes)}`;
  show('transfer', false);
  show('download', true);
  $('done').focus();
  t.finished = true;
  // The file is already verified. A peer that closes during the ACK
  // handshake must not turn successful reception into a false error.
  try { t.channel.send(JSON.stringify({ type: 'ack' })); }
  catch { /* remote peer disconnected after the payload arrived */ }
  notice(() => tr('saveNow'));
  setTimeout(() => { if (state.active === t) resetTransfer(); }, 800);
}

export function receiveMessage(t, data) {
  if (typeof data === 'string') {
    const msg = JSON.parse(data);
    if (msg.type === 'meta' && t.role === 'receiver' && t.phase === 'receiving' && !t.started) {
      if (msg.name !== t.offer.name || msg.size !== t.offer.size) throw Error(tr('mismatch'));
      if (msg.integrity !== undefined && msg.integrity !== 'sha256')
        throw Error(tr('unsupported'));
      t.integrityRequired = msg.integrity === 'sha256';
      t.started = true; return;
    }
    if (msg.type === 'end' && t.role === 'receiver' && t.phase === 'receiving' &&
        t.started && t.bytes === t.offer.size) {
      const sha = msg.sha256;
      if (sha !== undefined && (typeof sha !== 'string' || !/^[0-9a-f]{64}$/.test(sha)))
        throw Error(tr('invalidHash'));
      flushReceiveSegment(t);
      const blob = new Blob(t.parts, { type: 'application/octet-stream' });
      t.parts = [];
      t.phase = 'verifying';
      // New senders require SHA-256; legacy senders without integrity metadata
      // remain compatible with the previous optional-hash protocol.
      if (t.integrityRequired && !sha) throw Error(tr('missingHash'));
      if (sha && (blob.size > INTEGRITY_MAX_BYTES || !globalThis.crypto?.subtle?.digest)) {
        const digest = (t.streamHash || new Sha256()).digestHex();
        if (digest !== sha) throw Error(tr('integrityFailed'));
        completeReceive(t, blob);
      } else if (sha) {
        armTimeout(t);
        void verifyAndComplete(t, blob, sha).catch((err) => {
          if (state.active === t) void cancelTransfer(err.message);
        });
      } else completeReceive(t, blob);
      return;
    }
    if (msg.type === 'ack' && t.role === 'sender' && t.phase === 'awaiting-ack' &&
        t.bytes === t.file.size) {
      t.phase = 'complete';
      t.finished = true; notice(() => tr('sent')); resetTransfer(); return;
    }
    throw Error(tr('unexpected'));
  }
  if (t.role !== 'receiver' || t.phase !== 'receiving' || !t.started || t.finished ||
      !(data instanceof ArrayBuffer) || data.byteLength === 0 || data.byteLength > CHUNK ||
      t.bytes + data.byteLength > t.offer.size) throw Error(tr('invalidData'));
  if (t.offer.size > INTEGRITY_MAX_BYTES || !globalThis.crypto?.subtle?.digest) {
    if (!t.streamHash) t.streamHash = new Sha256();
    t.streamHash.update(new Uint8Array(data));
  }
  t.received.push(data); t.bytes += data.byteLength;
  t.segmentBytes = (t.segmentBytes || 0) + data.byteLength;
  if (t.segmentBytes >= RECEIVE_SEGMENT_BYTES) flushReceiveSegment(t);
  armTimeout(t);
  transferProgress(t, tr('receivingFile'), t.bytes, t.offer.size, tr('receivingFrom', t.peerName));
}
