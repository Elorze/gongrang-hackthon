// Full production mount table, real Mongo + PG. Synthetic accounts only; no external integrations.
const request=require('supertest');const User=require('../../models/User');const Pod=require('../../models/Pod');
const {setupMongoDb,closeMongoDb,setupPgDb,closePgDb}=require('../utils/testUtils');
const {issueSessionToken}=require('../../services/sessionTokenService');const {mirrorUser}=require('../../services/pgMirrorWrite');
let app,owner,guest,outsider,podId,messageId; const as=(req,u=owner)=>req.set('Authorization',`Bearer ${issueSessionToken(u)}`);
beforeAll(async()=>{await setupMongoDb();await setupPgDb();
 for(const name of ['owner','invited','outsider']){const u=await User.create({username:'full-'+name,email:name+'@fixture.invalid',password:'FixtureOnly123!',verified:true});await mirrorUser(u);if(name==='owner')owner=u;else if(name==='invited')guest=u;else outsider=u;}
 app=require('../../server').createApp();
},90000);
afterAll(async()=>{await require('../../services/recordService').flushRecordWrites();app?.locals.socketServer.close();await closePgDb();await require('../../config/db-pg').pool.end();await closeMongoDb();});
test('full app creates separate spaces and native one-use invite without granting instance admin',async()=>{
 const created=await as(request(app).post('/api/pods')).send({name:'Full staging fixture',type:'chat',joinPolicy:'invite-only'});expect(created.status).toBe(200);podId=String(created.body._id);
 const other=await as(request(app).post('/api/pods'),outsider).send({name:'Other private fixture',type:'chat',joinPolicy:'invite-only'});expect(other.status).toBe(200);
 const invite=await as(request(app).post(`/api/pods/${podId}/invites`)).send({maxUses:1});expect(invite.status).toBe(201);
 const joined=await as(request(app).post(`/api/invites/${invite.body.token}/redeem`),guest).send({});expect(joined.status).toBe(200);
 const spent=await as(request(app).post(`/api/invites/${invite.body.token}/redeem`),outsider).send({});expect(spent.status).toBe(404);
 const raw=await Pod.findById(podId);expect(raw.members.map(String)).toContain(String(guest._id));expect(raw.members.map(String)).not.toContain(String(outsider._id));expect((await User.findById(owner._id)).role).toBe('user');
});
test('full app persists PG thread/reaction/edit/delete and refuses outside-space reads',async()=>{
 const sent=await as(request(app).post(`/api/messages/${podId}`)).send({content:'Native full app message'});expect(sent.status).toBe(200);messageId=String(sent.body.id||sent.body._id);
 const reply=await as(request(app).post(`/api/messages/${podId}`),guest).send({content:'Thread reply',replyToMessageId:messageId,threadRootId:messageId});expect(reply.status).toBe(200);
 const row=(await require('../../config/db-pg').pool.query('SELECT * FROM messages WHERE id=$1',[String(reply.body.id||reply.body._id)])).rows[0];expect(String(row.thread_root_id)).toBe(messageId);expect(String(row.reply_to_message_id)).toBe(messageId);
 expect((await as(request(app).post(`/api/messages/${messageId}/reactions`),guest).send({emoji:'👍'})).status).toBe(200);
 const edited=await as(request(app).put(`/api/pg/messages/${messageId}`)).send({content:'Edited native full app message'});expect(edited.status).toBe(200);
 expect((await as(request(app).get(`/api/messages/${podId}`),outsider)).status).toBe(401);
 expect((await request(app).post(`/api/messages/${podId}`).send({content:'anonymous'})).status).toBe(401);
 const deleted=await as(request(app).delete(`/api/messages/${messageId}`)).send({});expect(deleted.status).toBe(200);
 expect((await require('../../config/db-pg').pool.query('SELECT count(*) n FROM messages WHERE id=$1',[messageId])).rows[0].n).toBe('0');
});
