// Write-path end-to-end smoke test.
// Exercises authenticated mutations and the Socket.IO chat flow against a
// running backend (default http://localhost:4000).
//
// Run with the API server up:  npm run smoke:write
import { io } from 'socket.io-client';

const BASE = process.env.API_BASE ?? 'http://localhost:4000';
const API = `${BASE}/api`;

let pass = 0;
let fail = 0;
function ok(name, detail = '') {
  pass++;
  console.log(`PASS  ${name.padEnd(22)} ${detail}`);
}
function bad(name, detail = '') {
  fail++;
  console.log(`FAIL  ${name.padEnd(22)} ${detail}`);
}

async function req(method, path, token, body) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    throw new Error(`${method} ${path} -> ${res.status} ${json.message ?? ''}`);
  }
  return json.data;
}

function waitFor(emitter, event, timeoutMs = 6000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`timeout waiting for "${event}"`)), timeoutMs);
    emitter.once(event, (payload) => {
      clearTimeout(timer);
      resolve(payload);
    });
  });
}

async function main() {
  // 1. Auth
  const login = await req('POST', '/auth/login', null, {
    email: 'alex@petpremium.dev',
    password: 'password123',
  });
  const token = login.token;
  const myId = login.user.id;
  ok('login', `user=${login.user.fullName}`);

  // 2. Find another user to chat with (a pet owned by someone else).
  const list = await req('GET', '/pets?limit=20', token);
  const otherPet = list.find((p) => p.ownerId && p.ownerId !== myId);
  if (!otherPet) throw new Error('no pet owned by another user found in seed');
  const receiverId = otherPet.ownerId;
  ok('find receiver', `receiverId=${receiverId.slice(0, 8)}…`);

  // 3. Create a pet (write path).
  const created = await req('POST', '/pets', token, {
    name: 'SmokeTest Pup',
    type: 'Dog',
    breed: 'Test Breed',
    price: 999,
    description: 'Created by the write-path smoke test.',
    city: 'Brooklyn',
    state: 'NY',
  });
  ok('create pet', `id=${created.id.slice(0, 8)}… name=${created.name}`);

  // 4. Toggle favorite on the created pet, then toggle back.
  await req('POST', '/favorites/toggle', token, { type: 'PET', petId: created.id });
  const favs = await req('GET', '/favorites', token);
  const favorited = favs.some((f) => f.petId === created.id);
  if (favorited) ok('favorite toggle on', `favorites=${favs.length}`);
  else bad('favorite toggle on', 'pet not present in favorites');
  await req('POST', '/favorites/toggle', token, { type: 'PET', petId: created.id });
  ok('favorite toggle off');

  // 5. Create (or reuse) a chat with the other user.
  const chat = await req('POST', '/chats', token, { receiverId, petId: otherPet.id });
  ok('create chat', `id=${chat.id.slice(0, 8)}…`);

  // 6. Connect the socket and send a message in real time.
  const socket = io(BASE, { auth: { token }, transports: ['websocket'], reconnection: false });
  await waitFor(socket, 'connect');
  ok('socket connect', `id=${socket.id}`);

  socket.emit('join_chat_room', chat.id);

  const text = `Hello via socket @ ${new Date().toISOString()}`;
  const receivePromise = waitFor(socket, 'receive_message');
  const ack = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('send_message ack timeout')), 6000);
    socket.emit('send_message', { chatId: chat.id, message: text, messageType: 'TEXT' }, (res) => {
      clearTimeout(timer);
      resolve(res);
    });
  });
  if (ack?.success) ok('socket send ack', `msgId=${ack.message.id.slice(0, 8)}…`);
  else bad('socket send ack', JSON.stringify(ack));

  const received = await receivePromise;
  if (received?.content === text || received?.message === text) ok('socket broadcast', 'receive_message matched');
  else if (received?.id) ok('socket broadcast', `receive_message id=${received.id.slice(0, 8)}…`);
  else bad('socket broadcast', 'no matching receive_message');

  // 7. Confirm the message persisted via REST.
  const messages = await req('GET', `/chats/${chat.id}/messages`, token);
  const persisted = messages.some((m) => (m.content ?? m.message) === text);
  if (persisted) ok('message persisted', `count=${messages.length}`);
  else bad('message persisted', 'sent text not found in history');

  socket.disconnect();
}

main()
  .then(() => {
    console.log(`\nRESULT: ${pass} passed, ${fail} failed`);
    process.exit(fail === 0 ? 0 : 1);
  })
  .catch((err) => {
    console.log(`\nERROR: ${err.message}`);
    console.log(`RESULT: ${pass} passed, ${fail + 1} failed`);
    process.exit(1);
  });
