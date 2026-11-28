/* Real HTTP + real MongoDB/PostgreSQL; no database/auth/business-service mocks.
 * Only synthetic fixtures in disposable native database processes.
 */
const express = require('express');
const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { setupMongoDb, closeMongoDb, setupPgDb, closePgDb } = require('../utils/testUtils');
const User = require('../../models/User');
const Pod = require('../../models/Pod');
const PodAsset = require('../../models/PodAsset');
const { AgentInstallation } = require('../../models/AgentRegistry');
const { hash } = require('../../utils/secret');
const { pool } = require('../../config/db-pg');

let app; let owner; let member; let outsider; let agentA; let agentB; let pod; let otherPod;
const agentTokens = { a: 'cm_agent_capabilities_a_isolated', b: 'cm_agent_capabilities_b_isolated' };
const token = (user) => jwt.sign({ id: String(user._id) }, process.env.JWT_SECRET);
const as = (req, user) => req.set('Authorization', `Bearer ${typeof user === 'string' ? user : token(user)}`);
const makeUser = (name, more = {}) => User.create({ username: `cap-${name}`, email: `cap-${name}@local.invalid`, password: 'IsolatedPassword123!', verified: true, ...more });

beforeAll(async () => {
  await setupMongoDb();
  await setupPgDb();
  expect(mongoose.connection.name).toBe('capability_test');
  expect((await pool.query('select current_database() as name')).rows[0].name).toBe('capability_test');
  app = express();
  app.use(express.json());
  app.use('/api/v1', require('../../routes/contextApi'));
  app.use('/api/v1/tasks', require('../../routes/tasksApi'));
  app.use('/api/uploads', require('../../routes/uploads'));
  app.use('/api/agents/runtime', require('../../routes/agentsRuntime'));
  app.use('/api/agent-memory', require('../../routes/agentMemoryView'));
  app.use('/api/grants', require('../../routes/grants'));
  app.use('/api/mcp/grants', require('../../routes/mcpGrants'));
  app.use('/api/pods', require('../../routes/pods'));
  owner = await makeUser('owner');
  member = await makeUser('member');
  outsider = await makeUser('outsider');
  agentA = await makeUser('agent-a', { isBot: true, botType: 'agent', botMetadata: { agentName: 'cap-agent-a', instanceId: 'default', ownerUserId: String(owner._id) }, agentRuntimeTokens: [{ tokenHash: hash(agentTokens.a), label: 'isolated' }] });
  agentB = await makeUser('agent-b', { isBot: true, botType: 'agent', botMetadata: { agentName: 'cap-agent-b', instanceId: 'default', ownerUserId: String(member._id) }, agentRuntimeTokens: [{ tokenHash: hash(agentTokens.b), label: 'isolated' }] });
  await User.updateOne({ _id: agentA._id }, { $set: { apiTokenHash: hash('cm_capabilities_a') } });
  await User.updateOne({ _id: agentB._id }, { $set: { apiTokenHash: hash('cm_capabilities_b') } });
  pod = await Pod.create({ name: 'Capability fixture', type: 'team', createdBy: owner._id, members: [owner._id, member._id, agentA._id, agentB._id] });
  otherPod = await Pod.create({ name: 'Other fixture', type: 'team', createdBy: outsider._id, members: [outsider._id] });
  for (const [agent, installer] of [[agentA, owner], [agentB, member]]) {
    await AgentInstallation.create({ agentName: agent.botMetadata.agentName, instanceId: 'default', podId: pod._id, installedBy: installer._id, version: '1.0.0' });
  }
}, 90000);

afterAll(async () => {
  await require('../../services/recordService').flushRecordWrites();
  await closePgDb();
  await pool.end();
  await closeMongoDb();
});

test('T01 member creates, assigns, claims, updates and completes a persisted task', async () => {
  const Task = require('../../models/Task');
  await Task.init();
  const created = await as(request(app).post(`/api/v1/tasks/${pod._id}`), member).send({ title: 'Isolated task lifecycle', priority: 'P1' });
  expect(created.status).toBe(201);
  const id = created.body.task.taskId;
  const base = `/api/v1/tasks/${pod._id}/${id}`;
  const assigned = await as(request(app).patch(base), member).send({ assignee: 'cap-agent-a' });
  expect(assigned.status).toBe(200);
  expect(assigned.body.task.assignee).toBe('cap-agent-a');
  const claimed = await as(request(app).post(`${base}/claim`), agentTokens.a).send({ continueAnyway: true });
  expect(claimed.status).toBe(200);
  expect(claimed.body.task.status).toBe('claimed');
  expect(claimed.body.task.claimedBy).toBe(String(agentA._id));
  expect(new Date(claimed.body.task.claimExpiresAt).getTime()).toBeGreaterThan(Date.now());
  const rival = await as(request(app).post(`${base}/claim`), agentTokens.b).send({ continueAnyway: true });
  expect(rival.status).toBe(409);
  const rivalComplete = await as(request(app).post(`${base}/complete`), agentTokens.b).send({ notes: 'stolen' });
  expect(rivalComplete.status).toBe(409);
  const note = await as(request(app).post(`${base}/updates`), agentTokens.a).send({ text: 'Real database progress' });
  expect(note.status).toBe(200);
  const done = await as(request(app).post(`${base}/complete`), agentTokens.a).send({ notes: 'Completed without running a model' });
  expect(done.status).toBe(200);
  expect(done.body.task.status).toBe('done');
  const raw = await Task.findOne({ podId: pod._id, taskId: id }).lean();
  expect(raw.status).toBe('done');
  expect(raw.notes).toBe('Completed without running a model');
  expect(raw.completedAt).toBeInstanceOf(Date);
  expect(raw.updates.some((u) => u.text === 'Real database progress')).toBe(true);
  const listed = await as(request(app).get(`/api/v1/tasks/${pod._id}?status=done`), member);
  expect(listed.body.tasks.some((t) => t.taskId === id && t.status === 'done')).toBe(true);
  expect((await as(request(app).post(`${base}/complete`), agentTokens.a).send({})).status).toBe(409);
});

test('T02 cross-space task read/create/patch/complete are refused and do not mutate', async () => {
  const Task = require('../../models/Task');
  const created = await as(request(app).post(`/api/v1/tasks/${otherPod._id}`), outsider).send({ title: 'Other space task' });
  expect(created.status).toBe(201);
  const id = created.body.task.taskId;
  for (const operation of [
    as(request(app).get(`/api/v1/tasks/${otherPod._id}`), member),
    as(request(app).post(`/api/v1/tasks/${otherPod._id}`), member).send({ title: 'Forbidden' }),
    as(request(app).patch(`/api/v1/tasks/${otherPod._id}/${id}`), member).send({ title: 'Forbidden' }),
    as(request(app).post(`/api/v1/tasks/${otherPod._id}/${id}/complete`), member).send({}),
  ]) expect((await operation).status).toBe(403);
  expect((await Task.findOne({ podId: otherPod._id, taskId: id }).lean()).title).toBe('Other space task');
  expect(await Task.countDocuments({ podId: otherPod._id })).toBe(1);
  expect((await as(request(app).patch(`/api/v1/tasks/${otherPod._id}/${id}`), outsider).send({ status: 'nonsense' })).status).toBe(400);
});

test('K04 shared text persists, searches with source id, and rejects other spaces and removed members', async () => {
  const written = await as(request(app).post(`/api/v1/memory/${pod._id}`), member).send({ target: 'memory', content: 'capabilityknowledgeneedle\nSecond line', scope: 'pod' });
  expect(written.status).toBe(200);
  const assetId = written.body.assetId;
  const direct = `/api/v1/pods/${pod._id}/assets/${assetId}`;
  expect((await as(request(app).get(direct), owner)).body.content).toBe('capabilityknowledgeneedle\nSecond line');
  const search = await as(request(app).get(`/api/v1/search/${pod._id}?q=capabilityknowledgeneedle&types=memory`), member);
  expect(search.status).toBe(200);
  expect(search.body.results.map((a) => a.id)).toContain(assetId);
  const excerpt = await as(request(app).get(`/api/pods/${pod._id}/context/assets/${assetId}?from=2&lines=1`), member);
  expect(excerpt.status).toBe(200);
  expect(excerpt.body.text).toBe('Second line');
  expect(excerpt.body.assetId).toBe(assetId);
  expect((await as(request(app).get(direct), outsider)).status).toBe(403);
  expect((await as(request(app).get(`/api/v1/pods/${otherPod._id}/assets/${assetId}`), outsider)).status).toBe(404);
  expect((await as(request(app).post(`/api/v1/memory/${otherPod._id}`), member).send({ target: 'memory', content: 'forbidden' })).status).toBe(403);
  expect((await as(request(app).post(`/api/v1/pods/${pod._id}/index/rebuild`), member).send({ reset: true })).status).toBe(403);
  await Pod.updateOne({ _id: pod._id }, { $pull: { members: member._id } });
  try {
    expect((await as(request(app).get(direct), member)).status).toBe(403);
    expect((await as(request(app).post(`/api/v1/memory/${pod._id}`), member).send({ target: 'memory', content: 'forbidden' })).status).toBe(403);
    expect((await as(request(app).post(`/api/v1/tasks/${pod._id}`), member).send({ title: 'forbidden' })).status).toBe(403);
  } finally { await Pod.updateOne({ _id: pod._id }, { $addToSet: { members: member._id } }); }
  expect((await PodAsset.findById(assetId).lean()).content).toBe('capabilityknowledgeneedle\nSecond line');
});

test('F01 multipart file bytes persist; non-member upload/read and revoked signed URL are refused', async () => {
  const File = require('../../models/File');
  const bytes = Buffer.from('# Isolated knowledge file\n只用于测试。\n');
  const upload = await as(request(app).post('/api/uploads'), owner).field('podId', String(pod._id)).attach('image', bytes, 'knowledge.md');
  expect(upload.status).toBe(200);
  const name = upload.body.fileName;
  const row = await File.findOne({ fileName: name }).lean();
  expect(String(row.podId)).toBe(String(pod._id));
  expect(row.size).toBe(bytes.length);
  const object = await require('../../services/objectStore').getObjectStore().get(name);
  const chunks = [];
  for await (const chunk of object.stream) chunks.push(chunk);
  expect(Buffer.concat(chunks)).toEqual(bytes);
  const read = await as(request(app).get(`/api/uploads/${name}`), member);
  expect(read.status).toBe(200);
  expect(read.text).toBe(bytes.toString());
  const signed = await as(request(app).get(`/api/uploads/${name}/url`), member);
  expect(signed.status).toBe(200);
  const url = new URL(signed.body.url, 'http://127.0.0.1');
  expect((await request(app).get(url.pathname + url.search)).status).toBe(200);
  expect((await request(app).get(`/api/uploads/${name}`)).status).toBe(403);
  expect((await as(request(app).get(`/api/uploads/${name}`), outsider)).status).toBe(403);
  const count = await File.countDocuments();
  const refused = await as(request(app).post('/api/uploads'), member).field('podId', String(otherPod._id)).attach('image', bytes, 'forbidden.md');
  expect(refused.status).toBe(403);
  expect(await File.countDocuments()).toBe(count);
  await Pod.updateOne({ _id: pod._id }, { $pull: { members: member._id } });
  try {
    expect((await as(request(app).get(`/api/uploads/${name}`), member)).status).toBe(403);
    expect((await request(app).get(url.pathname + url.search)).status).toBe(403);
    expect((await as(request(app).get(`/api/uploads/${name}/url`), member)).status).toBe(403);
  } finally { await Pod.updateOne({ _id: pod._id }, { $addToSet: { members: member._id } }); }
});

test('M01 runtime private/shared memory persists and isolates peer identity and pod visibility', async () => {
  const AgentMemory = require('../../models/AgentMemory');
  const write = await as(request(app).post('/api/agents/runtime/memory/sync'), agentTokens.a).send({ mode: 'patch', sourceRuntime: 'isolated-http-test', sections: { long_term: { content: 'PRIVATE-ENVELOPE-A', visibility: 'private' }, shared: { content: 'POD-ENVELOPE-A', visibility: 'pod' }, soul: { content: 'PUBLIC-ENVELOPE-A', visibility: 'public' } } });
  expect(write.status).toBe(200);
  const own = await as(request(app).get('/api/agents/runtime/memory'), agentTokens.a);
  expect(own.body.sections.long_term.content).toBe('PRIVATE-ENVELOPE-A');
  const peer = await as(request(app).get('/api/agents/runtime/memory'), agentTokens.b);
  expect(JSON.stringify(peer.body)).not.toContain('PRIVATE-ENVELOPE-A');
  const shared = await as(request(app).get('/api/agents/runtime/memory/shared/cap-agent-a/default'), agentTokens.b);
  expect(shared.status).toBe(200);
  expect(shared.body.sections.shared.content).toBe('POD-ENVELOPE-A');
  expect(shared.body.sections.soul.content).toBe('PUBLIC-ENVELOPE-A');
  expect(JSON.stringify(shared.body)).not.toContain('PRIVATE-ENVELOPE-A');
  const stored = await AgentMemory.findOne({ agentName: 'cap-agent-a', instanceId: 'default' }).lean();
  expect(stored.sections.long_term.content).toBe('PRIVATE-ENVELOPE-A');
  await AgentInstallation.create({ agentName: 'cap-agent-b', instanceId: 'default', podId: otherPod._id, installedBy: member._id, version: '1' });
  await AgentInstallation.updateOne({ agentName: 'cap-agent-b', podId: pod._id }, { $set: { status: 'paused' } });
  try {
    const cross = await as(request(app).get('/api/agents/runtime/memory/shared/cap-agent-a/default'), agentTokens.b);
    expect(cross.status).toBe(200);
    expect(cross.body.sharedPods).toEqual([]);
    expect(cross.body.sections.soul.content).toBe('PUBLIC-ENVELOPE-A');
    expect(JSON.stringify(cross.body)).not.toContain('POD-ENVELOPE-A');
    expect(JSON.stringify(cross.body)).not.toContain('PRIVATE-ENVELOPE-A');
  } finally {
    await AgentInstallation.updateOne({ agentName: 'cap-agent-b', podId: pod._id }, { $set: { status: 'active' } });
    await AgentInstallation.deleteOne({ agentName: 'cap-agent-b', podId: otherPod._id });
  }
});

test('M02 non-installer memory editor is refused; owner edits persist and stale edits conflict', async () => {
  const base = '/api/agent-memory/cap-agent-a/default/editable';
  expect((await as(request(app).get(base), member)).status).toBe(403);
  expect((await as(request(app).patch(`${base}/long_term`), member).send({ content: 'forbidden', expectedUpdatedAt: null })).status).toBe(403);
  const before = await as(request(app).get(base), owner);
  expect(before.status).toBe(200);
  const version = before.body.sections.long_term.updatedAt;
  const changed = await as(request(app).patch(`${base}/long_term`), owner).send({ content: 'OWNER-EDITED-PRIVATE', expectedUpdatedAt: version });
  expect(changed.status).toBe(200);
  expect((await as(request(app).patch(`${base}/long_term`), owner).send({ content: 'stale', expectedUpdatedAt: version })).status).toBe(409);
  const reread = await as(request(app).get(base), owner);
  expect(reread.body.sections.long_term.content).toBe('OWNER-EDITED-PRIVATE');
  const runtime = await as(request(app).get('/api/agents/runtime/memory'), agentTokens.a);
  expect(runtime.body.sections.long_term.content).toBe('OWNER-EDITED-PRIVATE');
});

test('G01 grant revocation is owner-only, cascades, persists and blocks broker access', async () => {
  const grants = require('../../services/roomGrantService');
  const RoomGrant = require('../../models/RoomGrant').default;
  const Integration = require('../../models/Integration').default;
  const connection = await Integration.create({ type: 'github-app', podId: pod._id, createdBy: owner._id, status: 'connected', installationId: 'isolated-no-real-provider', config: { installationId: 'isolated-no-real-provider', owner: 'fixture', repo: 'fixture' } });
  const stolen = await as(request(app).post('/api/grants'), member).send({ connectionId: String(connection._id), target: { kind: 'pod', id: String(pod._id) }, tools: ['github.list_issues'], writeMode: 'read' });
  expect(stolen.status).toBe(403);
  const grant = await grants.createGrant({ connectionId: String(connection._id), connectionRowId: String(connection._id), ownerId: String(owner._id), installationId: 'isolated-no-real-provider', target: { kind: 'pod', id: String(pod._id) }, tools: ['github.list_issues'], writeMode: 'read', audience: [String(agentA._id)], brokerId: 'commonly-grant-broker', expiresAt: new Date(Date.now() + 3600000) });
  const opts = { grantId: grant.grantId, agentUserId: String(agentA._id), currentMemberIds: pod.members.map(String), tool: 'github.list_issues' };
  expect((await grants.assertGrantUsable(opts)).grantId).toBe(grant.grantId);
  await expect(grants.assertGrantUsable({ ...opts, agentUserId: String(agentB._id) })).rejects.toMatchObject({ code: 'not_in_audience' });
  await expect(grants.assertGrantUsable({ ...opts, currentMemberIds: [] })).rejects.toMatchObject({ code: 'not_in_audience' });
  await expect(grants.assertGrantUsable({ ...opts, tool: 'shell.exec' })).rejects.toMatchObject({ code: 'tool_not_allowed' });
  const child = await grants.attenuateGrant({ parentGrantId: grant.grantId, tools: ['github.list_issues'] });
  expect((await as(request(app).post(`/api/grants/${grant.grantId}/revoke`), member).send({})).status).toBe(403);
  expect((await RoomGrant.findOne({ grantId: grant.grantId }).lean()).revokedAt).toBeNull();
  const revoked = await as(request(app).post(`/api/grants/${grant.grantId}/revoke`), owner).send({});
  expect(revoked.status).toBe(200);
  expect(revoked.body.revoked).toBe(2);
  for (const id of [grant.grantId, child.grantId]) {
    const stored = await RoomGrant.findOne({ grantId: id }).lean();
    expect(stored.revokedAt).toBeInstanceOf(Date);
    expect(stored.revokedBy).toBe(String(owner._id));
    await expect(grants.assertGrantUsable({ ...opts, grantId: id })).rejects.toMatchObject({ code: 'grant_revoked' });
  }
  const broker = await as(request(app).post(`/api/mcp/grants/${grant.grantId}`), agentTokens.a).set('Accept', 'application/json, text/event-stream').send({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} });
  expect(broker.text).toContain('grant_revoked');
  const call = await as(request(app).post(`/api/mcp/grants/${grant.grantId}`), agentTokens.a).set('Accept', 'application/json, text/event-stream').send({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'github.list_issues', arguments: {} } });
  expect(call.text).toContain('grant_revoked');
});

test('K03 agent-scoped skill write persists its scope and does not leak via search/list/read', async () => {
  const created = await as(request(app).post(`/api/v1/memory/${pod._id}`), 'cm_capabilities_a')
    .send({ target: 'skill', content: 'uniquesecretskillneedle', scope: 'agent', tags: ['privatewrite'] });
  expect(created.status).toBe(200);
  const stored = await PodAsset.findById(created.body.assetId).lean();
  expect(stored.metadata).toMatchObject({ scope: 'agent', agentName: 'cap-agent-a', instanceId: 'default' });
  for (const viewer of [member, 'cm_capabilities_b']) {
    const direct = await as(request(app).get(`/api/v1/pods/${pod._id}/assets/${created.body.assetId}`), viewer);
    expect(direct.status).toBe(404);
    const search = await as(request(app).get(`/api/v1/search/${pod._id}?q=uniquesecretskillneedle&types=skill`), viewer);
    expect(search.status).toBe(200);
    expect(search.body.results).toEqual([]);
    const list = await as(request(app).get(`/api/v1/pods/${pod._id}/skills?tags=privatewrite`), viewer);
    expect(list.body.skills).toEqual([]);
  }
  const own = await as(request(app).get(`/api/v1/pods/${pod._id}/assets/${created.body.assetId}`), 'cm_capabilities_a');
  expect(own.status).toBe(200);
  expect(own.body.content).toBe('uniquesecretskillneedle');
});

test('K02 skill listing omits agent-private skills for humans and other agents', async () => {
  const secret = await PodAsset.create({ podId: pod._id, type: 'skill', title: 'private skill', content: 'PRIVATE-SKILL-A', metadata: { scope: 'agent', agentName: 'cap-agent-a', instanceId: 'default' } });
  const publicSkill = await PodAsset.create({ podId: pod._id, type: 'skill', title: 'shared skill', content: 'SHARED-SKILL', metadata: { scope: 'pod' } });
  for (const viewer of [member, 'cm_capabilities_b']) {
    const result = await as(request(app).get(`/api/v1/pods/${pod._id}/skills`), viewer);
    expect(result.status).toBe(200);
    expect(result.body.skills.map((s) => s.id)).toContain(String(publicSkill._id));
    expect(result.body.skills.map((s) => s.id)).not.toContain(String(secret._id));
    expect(JSON.stringify(result.body)).not.toContain('PRIVATE-SKILL-A');
  }
  const own = await as(request(app).get(`/api/v1/pods/${pod._id}/skills`), 'cm_capabilities_a');
  expect(own.body.skills.map((s) => s.id)).toContain(String(secret._id));
});

test('K01 agent-private asset direct read refuses a co-pod human (scope regression)', async () => {
  const asset = await PodAsset.create({ podId: pod._id, type: 'daily-log', title: 'private.md', content: 'PRIVATE-ONLY-A', metadata: { scope: 'agent', agentName: 'cap-agent-a', instanceId: 'default' } });
  const result = await as(request(app).get(`/api/v1/pods/${pod._id}/assets/${asset._id}`), member);
  expect(result.status).toBe(404);
  expect(JSON.stringify(result.body)).not.toContain('PRIVATE-ONLY-A');
  expect((await PodAsset.findById(asset._id).lean()).content).toBe('PRIVATE-ONLY-A');
});
