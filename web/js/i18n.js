// SPDX-License-Identifier: GPL-3.0-or-later
// Korean, English, Japanese. Only substitute values into plain text.
const messages = {
  settings: ["화면 설정", "Display settings", "表示設定"],
  connecting: ["연결 중", "Connecting", "接続中"],
  theme: ["테마 변경", "Switch theme", "テーマを切り替える"],
  helpLabel: ["ArcDrop 사용 안내", "ArcDrop help", "ArcDrop の使い方"],
  help: ["사용 안내", "Help", "使い方"],
  dismiss: ["알림 닫기", "Dismiss notification", "通知を閉じる"],
  devices: ["내 기기와 주변 기기", "This device and nearby devices", "このデバイスと周辺のデバイス"],
  starting: ["연결 중…", "Connecting…", "接続中…"],
  profile: ["내 기기 설정", "Device settings", "デバイス設定"],
  rename: ["기기 이름·아이콘 설정", "Change device name and icon", "デバイス名とアイコンを変更"],
  self: ["내 기기", "This device", "このデバイス"],
  targets: ["파일을 보낼 주변 기기", "Nearby devices to send files to", "ファイルを送信できる周辺のデバイス"],
  looking: ["주변 기기 검색 중", "Searching for nearby devices", "周辺のデバイスを検索中"],
  fileInput: ["선택한 기기로 보낼 파일", "File to send to the selected device", "選択したデバイスに送信するファイル"],
  privacy: ["같은 로컬 네트워크에서 기기 간 직접 전송 · 공유기에 파일을 저장하지 않습니다.", "Files transfer directly on your local network. The router never stores them.", "同じローカルネットワーク内で直接転送します。ファイルはルーターに保存されません。"],
  request: ["파일 수신 요청", "Incoming file", "ファイルの受信リクエスト"],
  acceptPrompt: ["파일을 받으시겠습니까?", "Accept this file?", "ファイルを受信しますか？"],
  accept: ["파일 받기", "Accept", "受信"],
  decline: ["거절", "Decline", "拒否"],
  direct: ["기기 간 직접 전송", "Direct transfer", "デバイス間の直接転送"],
  preparing: ["연결 준비 중", "Preparing connection", "接続準備中"],
  progressLabel: ["파일 전송 진행률", "File transfer progress", "ファイル転送の進捗"],
  cancelTransfer: ["전송 취소", "Cancel transfer", "転送をキャンセル"],
  complete: ["전송 완료", "Transfer complete", "転送完了"],
  received: ["파일을 받았습니다", "File received", "ファイルを受信しました"],
  saveFile: ["파일 저장", "Save file", "ファイルを保存"],
  close: ["닫기", "Close", "閉じる"],
  saveHint: ["받은 파일은 이 브라우저에만 있습니다. 다른 곳에 저장하려면 파일 저장을 누르세요.", "The file is only in this browser. Choose Save file to keep a copy.", "ファイルはこのブラウザー内にのみあります。「ファイルを保存」を押して保存してください。"],
  downloadStarted: ["다운로드를 요청했습니다.", "Download requested. Closing in", "ダウンロードを開始しました。"],
  autoClose: [" 후 자동으로 닫힙니다.", ".", "後に自動で閉じます。"],
  name: ["기기 이름", "Device name", "デバイス名"],
  icon: ["기기 아이콘", "Device icon", "デバイスアイコン"],
  laptop: ["노트북", "Laptop", "ノートパソコン"],
  desktop: ["데스크톱", "Desktop", "デスクトップ"],
  tablet: ["태블릿", "Tablet", "タブレット"],
  phone: ["스마트폰", "Smartphone", "スマートフォン"],
  profileHint: ["이름과 아이콘은 이 브라우저의 표시용 설정입니다.", "The name and icon are display settings for this browser.", "名前とアイコンはこのブラウザーの表示設定です。"],
  save: ["저장", "Save", "保存"],
  cancel: ["취소", "Cancel", "キャンセル"],
  how: ["ArcDrop 사용 방법", "How to use ArcDrop", "ArcDrop の使い方"],
  instructions: ["같은 신뢰된 LAN에서 다른 기기의 ArcDrop을 엽니다. 주변 기기를 누른 후 파일을 선택하고, 상대방이 수락하면 직접 전송합니다.", "Open ArcDrop on another device on the same trusted local network. Select a nearby device and choose a file. The transfer starts when the recipient accepts.", "同じ信頼できる LAN 上の別のデバイスで ArcDrop を開きます。周辺のデバイスを選んでファイルを指定すると、相手の承認後に直接転送が始まります。"],
  limits: ["파일은 공유기를 경유하거나 공유기에 저장되지 않습니다. 최대 64 MiB 파일 1개를 전송할 수 있으며, 브라우저에서 신뢰하는 HTTPS 연결이 필요합니다.", "The router does not relay or store files. Send one file at a time, up to 64 MiB. Your browser must trust the HTTPS connection.", "ルーターはファイルを中継・保存しません。一度に送信できるのは 64 MiB 以下のファイル 1 件です。ブラウザーが信頼する HTTPS 接続が必要です。"],
  ok: ["확인", "OK", "確認"],
  invalidName: ["기기 이름은 30자, UTF-8 48바이트 이하여야 합니다.", "Use up to 30 characters and 48 UTF-8 bytes for the device name.", "デバイス名は 30 文字以内かつ UTF-8 で 48 バイト以内にしてください。"],
  checkConnection: ["기기 연결을 먼저 확인해주세요.", "Check your device connection first.", "先にデバイスの接続を確認してください。"],
  saveFailed: ["기기 설정 저장 실패: {}", "Could not save device settings: {}", "デバイス設定を保存できませんでした。{}"],
  online: ["로컬 연결", "Connected locally", "ローカル接続"],
  signalFailed: ["연결 신호 처리에 실패했습니다. 다시 시도합니다.", "Could not process the connection signal. Retrying…", "接続信号を処理できませんでした。再試行します。"],
  negotiationFailed: ["연결 협상 실패: {}", "Connection negotiation failed: {}", "接続の確立に失敗しました。{}"],
  requestFailed: ["기기 연결 요청 처리 실패: {}", "Could not process the connection request: {}", "接続リクエストを処理できませんでした。{}"],
  restoring: ["세션 복구 중", "Restoring session", "セッションを復旧中"],
  waiting: ["재연결 대기", "Waiting to reconnect", "再接続待ち"],
  restoreFailed: ["연결 복구 실패: {}", "Could not reconnect: {}", "再接続できませんでした。{}"],
  retrying: ["재연결 중", "Reconnecting", "再接続中"],
  retryServer: ["서버 연결 재시도 중: {}", "Retrying server connection: {}", "サーバーへの接続を再試行中です。{}"],
  https: ["HTTPS 필요", "HTTPS required", "HTTPS が必要です"],
  secureHint: ["신뢰할 수 있는 HTTPS 연결과 WebRTC 지원 브라우저가 필요합니다. 공유기의 HTTPS 인증서 상태를 확인해주세요.", "Use a trusted HTTPS connection and a browser that supports WebRTC. Check your router’s HTTPS certificate.", "信頼できる HTTPS 接続と WebRTC 対応ブラウザーが必要です。ルーターの HTTPS 証明書を確認してください。"],
  single: ["전송할 파일을 하나만 선택해주세요.", "Choose just one file to send.", "送信するファイルを 1 件だけ選択してください。"],
  send: ["파일 보내기", "Send file", "ファイルを送信"],
  nearby: ["주변 기기 {}대", "{} nearby devices", "周辺のデバイス {} 台"],
  searching: ["주변 기기를 찾는 중", "Looking for nearby devices", "周辺のデバイスを検索中"],
  busy: ["전송 중", "Transferring", "転送中"],
  away: ["자리 비움", "Away", "離席中"],
  stale: ["응답 지연", "Slow response", "応答が遅れています"],
  invalidResponse: ["서버 응답을 읽지 못했습니다.", "Could not read the server response.", "サーバーの応答を読み取れませんでした。"],
  serverTimeout: ["서버 요청 시간이 초과되었습니다.", "The server request timed out.", "サーバーへのリクエストがタイムアウトしました。"],
  connectionError: ["연결 오류 ({})", "Connection error ({})", "接続エラー（{}）"],
  iceFailed: ["기기 간 ICE 연결에 실패했습니다. 동일한 LAN과 무선 격리 설정을 확인해주세요.", "ICE connection failed. Check that both devices are on the same LAN and wireless isolation is off.", "ICE 接続に失敗しました。同じ LAN に接続されているか、無線端末間の通信が制限されていないか確認してください。"],
  disconnected: ["기기 간 직접 연결이 종료되었습니다.", "The direct connection closed.", "直接接続が切断されました。"],
  iceStopped: ["ICE 후보 수집이 중단되었습니다.", "ICE candidate gathering stopped.", "ICE 候補の収集が中断されました。"],
  iceTimeout: ["ICE 후보 수집 시간이 초과되었습니다. 브라우저 네트워크 설정을 확인해주세요.", "ICE candidate gathering timed out. Check your browser’s network settings.", "ICE 候補の収集がタイムアウトしました。ブラウザーのネットワーク設定を確認してください。"],
  noIce: ["LAN 연결을 위한 ICE 후보가 생성되지 않았습니다. 브라우저의 네트워크 접근 권한을 확인해주세요.", "No ICE candidates for the LAN connection. Check your browser’s network permissions.", "LAN 接続用の ICE 候補がありません。ブラウザーのネットワークアクセス権限を確認してください。"],
  other: ["다른 기기", "Another device", "別のデバイス"],
  expired: ["파일 수신 요청이 만료되었습니다. 다시 요청해주세요.", "The file request expired. Please try again.", "受信リクエストの期限が切れました。再度リクエストしてください。"],
  incoming: ["{}에서 파일을 보내려고 합니다.", "{} wants to send you a file.", "{} からファイルが届いています。"],
  withdrawn: ["상대방이 전송 요청을 취소했습니다.", "The sender canceled the request.", "相手が転送リクエストを取り消しました。"],
  declined: ["상대방이 파일 전송을 거절했습니다.", "The recipient declined the transfer.", "相手がファイル転送を拒否しました。"],
  ended: ["상대방이 전송을 종료했습니다.", "The other device ended the transfer.", "相手が転送を終了しました。"],
  seconds: ["{}초", "{}s", "{}秒"],
  saveAgain: ["다시 저장", "Save again", "もう一度保存"],
  canceled: ["전송이 취소되었습니다.", "Transfer canceled.", "転送をキャンセルしました。"],
  timeout: ["연결 시간이 초과되었습니다.", "The connection timed out.", "接続がタイムアウトしました。"],
  tooLarge: ["파일은 최대 64 MiB까지 전송할 수 있습니다.", "Files must be 64 MiB or smaller.", "転送できるファイルは 64 MiB 以下です。"],
  pending: ["승인 대기 중", "Awaiting approval", "承認待ち"],
  approval: ["{}에서 수신 승인을 기다립니다.", "Waiting for {} to accept.", "{} の承認を待っています。"],
  prepareReceive: ["수신 준비 중", "Preparing to receive", "受信準備中"],
  connectTo: ["{}와 직접 연결합니다.", "Connecting directly to {}.", "{} に直接接続します。"],
  receiving: ["수신 중", "Receiving", "受信中"],
  receiveFrom: ["{}에서 파일을 받습니다.", "Receiving a file from {}.", "{} からファイルを受信します。"],
  channelError: ["전송 채널에 오류가 발생했습니다.", "A transfer channel error occurred.", "転送チャネルでエラーが発生しました。"],
  interrupted: ["전송이 중단되었습니다.", "Transfer interrupted.", "転送が中断されました。"],
  sending: ["파일 전송 중", "Sending file", "ファイルを送信中"],
  sendingTo: ["{}에 직접 전송 중", "Sending directly to {}", "{} に直接送信中"],
  awaitAck: ["저장 확인 대기", "Awaiting confirmation", "受信確認待ち"],
  confirming: ["수신 기기에서 전송 완료를 확인합니다.", "The receiving device is confirming the transfer.", "受信側で転送の完了を確認しています。"],
  integrityFailed: ["파일 무결성 검사에 실패했습니다.", "File integrity check failed.", "ファイルの整合性チェックに失敗しました。"],
  saveNow: ["수신이 완료되었습니다. 파일 저장 버튼을 눌러주세요.", "File received. Select Save file to keep it.", "受信が完了しました。「ファイルを保存」を押してください。"],
  mismatch: ["요청 정보와 전송 파일이 다릅니다.", "The file does not match the request.", "ファイルがリクエスト内容と一致しません。"],
  unsupported: ["지원하지 않는 파일 검증 형식입니다.", "Unsupported file verification format.", "サポートされていないファイル検証形式です。"],
  invalidHash: ["잘못된 파일 검증 정보입니다.", "Invalid file verification data.", "ファイルの検証情報が正しくありません。"],
  missingHash: ["파일 무결성 검증값이 누락되었습니다.", "Missing file checksum.", "ファイルのチェックサムがありません。"],
  sent: ["파일 전송이 완료되었습니다.", "File sent.", "ファイルを送信しました。"],
  unexpected: ["예상하지 못한 전송 메시지입니다.", "Unexpected transfer message.", "予期しない転送メッセージです。"],
  invalidData: ["잘못된 파일 데이터가 도착했습니다.", "Invalid file data received.", "不正なファイルデータを受信しました。"],
  receivingFile: ["파일 수신 중", "Receiving file", "ファイルを受信中"],
  receivingFrom: ["{}에서 직접 전송 중", "Receiving directly from {}", "{} から直接受信中"],
  finished: ["SHA-256 계산이 완료되었습니다.", "SHA-256 calculation is complete.", "SHA-256 の計算は完了しています。"],
  bytes: ["SHA-256 입력은 바이트 배열이어야 합니다.", "SHA-256 input must be a byte array.", "SHA-256 の入力にはバイト配列が必要です。"],
  oneNearby: ["주변 기기 {}대", "{} nearby device", "周辺のデバイス {} 台"],
  unknown: ["알 수 없는 오류", "Unknown error", "不明なエラー"],
  language: ["언어", "Language", "言語"],
};

const languages = ['ko', 'en', 'ja'];
let language = 'ko';

export function languageFor(saved, browser) {
  const base = String(browser).toLowerCase().split('-')[0];
  return languages.includes(saved) ? saved : languages.includes(base) ? base : 'en';
}

export function tr(key, value) {
  const text = messages[key][languages.indexOf(language)];
  return value === undefined ? text : text.replace('{}', () => value);
}

export function initLanguage(saved, onChange) {
  const menu = document.querySelector('#language');
  if (!menu) return;
  const trigger = document.getElementById('language-trigger');
  const name = document.getElementById('language-name');
  const options = menu.querySelectorAll('[data-language]');

  function apply(lang) {
    language = lang;
    document.documentElement.lang = lang;
    for (const node of document.querySelectorAll('[data-msg]')) node.textContent = tr(node.dataset.msg);
    for (const node of document.querySelectorAll('[data-label]')) node.setAttribute('aria-label', tr(node.dataset.label));
    for (const node of document.querySelectorAll('[data-title]')) node.title = tr(node.dataset.title);
    for (const option of options) {
      const selected = option.dataset.language === lang;
      option.setAttribute('aria-pressed', String(selected));
      if (selected) name.textContent = option.textContent.trim();
    }
    name.lang = lang;
    trigger.querySelector('use').setAttribute('href', '#flag-' + lang);
    trigger.setAttribute('aria-label', tr('language') + ': ' + name.textContent);
  }

  function closeMenu() {
    menu.open = false;
    trigger.focus();
  }

  apply(languageFor(saved, navigator.language));
  for (const option of options) {
    option.addEventListener('click', () => {
      closeMenu();
      apply(option.dataset.language);
      onChange(language);
    });
  }
  menu.addEventListener('keydown', (event) => {
    if (menu.open && event.key === 'Escape') {
      event.preventDefault();
      closeMenu();
    }
  });
  document.addEventListener('click', (event) => {
    if (!menu.contains(event.target)) menu.open = false;
  });
  menu.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
  });
}
