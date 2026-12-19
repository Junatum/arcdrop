// SPDX-License-Identifier: GPL-3.0-or-later
import { tr } from './i18n.js';
// ArcDrop browser signaling module.
import { state, LIMIT, sizeText, wakePoll } from './core.js';
import { $, notice, show } from './ui.js';
import { signal } from './api.js';
import { renderPeers } from './discovery.js';
import { clearIncoming, cancelTransfer, armTimeout, installChannel } from './transfer.js';

export const rtcConfig = { iceServers: [] }; // No external STUN/TURN; LAN P2P only.

export const ICE_GATHER_TIMEOUT_MS = 10000;

export const INVITE_RESPONSE_TIMEOUT_MS = 30000;
// Poll frequently during a transfer, but reduce idle/background CGI traffic.
// The server expires sessions after 45 seconds, including when backgrounded.

export function createConnection(t) {
  const pc = new RTCPeerConnection(rtcConfig);
  t.pc = pc;
  // Gather local LAN candidates into the SDP before signaling. Safari/WebKit
  // and Firefox can otherwise observe candidate/SDP events in a different
  // order when each trickled candidate uses a separate CGI request.
  pc.onconnectionstatechange = () => {
    if (state.active !== t) return;
    if (!t.finished && pc.connectionState === 'failed')
      void cancelTransfer(() => tr('iceFailed'), false);
    else if (!t.finished && pc.connectionState === 'closed')
      void cancelTransfer(() => tr('disconnected'), false);
  };
  if (t.role === 'receiver') pc.ondatachannel = (event) => installChannel(t, event.channel);
  return pc;
}

export function waitForIceGathering(pc) {
  if (pc.iceGatheringState === 'complete') return Promise.resolve();
  return new Promise((resolve, reject) => {
    let settled = false;
    let timeout;
    function finish(error) {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      pc.removeEventListener('icegatheringstatechange', onChange);
      pc.removeEventListener('signalingstatechange', onChange);
      if (error) reject(error);
      else resolve();
    }
    function onChange() {
      if (pc.iceGatheringState === 'complete') finish();
      else if (pc.signalingState === 'closed') finish(new Error(tr('iceStopped')));
    }
    pc.addEventListener('icegatheringstatechange', onChange);
    pc.addEventListener('signalingstatechange', onChange);
    timeout = setTimeout(() => finish(new Error(tr('iceTimeout'))), ICE_GATHER_TIMEOUT_MS);
    onChange();
  });
}

export async function localSdpWithCandidates(pc) {
  await waitForIceGathering(pc);
  const sdp = pc.localDescription?.toJSON();
  if (!sdp || !/a=candidate:/i.test(sdp.sdp))
    throw new Error(tr('noIce'));
  return sdp;
}

export async function addRemoteCandidate(t, candidate) {
  if (state.active !== t || !t.pc || t.pc.signalingState === 'closed') return;
  try { await t.pc.addIceCandidate(candidate); }
  catch (err) {
    // Older ArcDrop versions still trickle ICE candidates. A single
    // browser-specific/mDNS candidate failure must not discard the other
    // candidates delivered by the same poll response.
    console.warn('ArcDrop: remote ICE candidate was rejected', err?.name || 'unknown');
  }
}

export async function addPendingCandidates(t) {
  if (!t.pc?.remoteDescription) return;
  for (const candidate of t.candidates.splice(0)) await addRemoteCandidate(t, candidate);
}

export async function makeOffer(t) {
  const pc = createConnection(t);
  const channel = pc.createDataChannel('arcdrop-file', { ordered: true });
  installChannel(t, channel);
  await pc.setLocalDescription(await pc.createOffer());
  const sdp = await localSdpWithCandidates(pc);
  if (state.active === t) await signal(t.peerId, 'offer', { sdp }, t.transferId);
}

/* A rejected local/remote SDP must not leave the transfer stuck in a
   non-retryable phase. Disconnect failed negotiation without cancelling the
   whole approved transfer until its bounded signaling retries are exhausted. */
function resetNegotiation(t, phase) {
  if (t.channel) {
    t.channel.onerror = null;
    t.channel.onopen = null;
    t.channel.onmessage = null;
    try { if (t.channel.readyState !== 'closed') t.channel.close(); } catch { /* already closed */ }
    t.channel = null;
  }
  if (t.pc) {
    t.pc.onconnectionstatechange = null;
    t.pc.ondatachannel = null;
    try { t.pc.close(); } catch { /* already closed */ }
    t.pc = null;
  }
  t.phase = phase;
}

export async function handleSignal(message) {
  const { from, kind, body, transferId = null } = message;
  const t = state.active;
  const matches = (current) => (current?.transferId || null) === transferId;
  if (kind === 'invite') {
    if (t || state.incoming || !Number.isSafeInteger(body?.size) || body.size < 0 || body.size > LIMIT ||
        typeof body?.name !== 'string' || body.name.length > 255) {
      await signal(from, 'decline', {}, transferId); return;
    }
    const sender = state.peers.find((x) => x.id === from)?.name || tr('other');
    const incoming = { from, sender, body, transferId, timeout: null };
    state.incoming = incoming;
    incoming.timeout = setTimeout(() => {
      if (state.incoming !== incoming) return;
      clearIncoming();
      renderPeers();
      notice(() => tr('expired'));
      void signal(from, 'decline', {}, transferId).catch(() => {});
    }, INVITE_RESPONSE_TIMEOUT_MS);
    wakePoll();
    $('incoming-title').textContent = tr('incoming', sender);
    $('incoming-detail').textContent = `${body.name} · ${sizeText(body.size)}`;
    show('incoming', true); renderPeers();
    return;
  }
  // A sender may cancel before the receiver accepts. Do not leave a stale
  // consent dialog visible until its 30s timeout.
  if (kind === 'bye' && state.incoming?.from === from && matches(state.incoming)) {
    clearIncoming(); renderPeers(); notice(() => tr('withdrawn')); return;
  }
  if (kind === 'decline' && t?.peerId === from && matches(t)) { await cancelTransfer(() => tr('declined'), false); return; }
  if (kind === 'bye' && t?.peerId === from && matches(t)) { await cancelTransfer(() => tr('ended'), false); return; }
  if (!t || t.peerId !== from || !matches(t)) return;
  if (kind === 'accept' && t.role === 'sender' && t.phase === 'awaiting-approval' && !t.pc) {
    t.phase = 'negotiating'; armTimeout(t);
    try { await makeOffer(t); }
    catch (err) { if (state.active === t) resetNegotiation(t, 'awaiting-approval'); throw err; }
    return;
  }
  if (kind === 'offer' && t.role === 'receiver' && t.phase === 'awaiting-offer' &&
      !t.pc && body?.sdp?.type === 'offer') {
    t.phase = 'negotiating';
    try {
      const pc = createConnection(t);
      await pc.setRemoteDescription(body.sdp);
      await addPendingCandidates(t);
      await pc.setLocalDescription(await pc.createAnswer());
      const sdp = await localSdpWithCandidates(pc);
      if (state.active === t) await signal(t.peerId, 'answer', { sdp }, t.transferId);
    } catch (err) {
      if (state.active === t) resetNegotiation(t, 'awaiting-offer');
      throw err;
    }
    return;
  }
  if (kind === 'answer' && t.role === 'sender' && t.phase === 'negotiating' &&
      t.pc && !t.pc.remoteDescription && body?.sdp?.type === 'answer') {
    await t.pc.setRemoteDescription(body.sdp);
    await addPendingCandidates(t); return;
  }
  if (kind === 'candidate' && body?.candidate) {
    if (t.pc?.remoteDescription) await addRemoteCandidate(t, body.candidate);
    else if (t.candidates.length < 40) t.candidates.push(body.candidate);
  }
}
