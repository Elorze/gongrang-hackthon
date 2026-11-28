const User=require('../../models/User'); const Pod=require('../../models/Pod');
const {setupMongoDb,closeMongoDb}=require('../utils/testUtils');
beforeAll(async()=>{await setupMongoDb();await User.init();process.env.JWT_SECRET='fixture-secret-only';});afterAll(closeMongoDb);
test('community Semi identity has durable native session without forced membership or first-user admin',async()=>{
 const {resolveCommunitySemiIdentity}=require('../../services/communitySemiIdentityService');
 const key='9'.repeat(64);const rows=await Promise.all([resolveCommunitySemiIdentity(key),resolveCommunitySemiIdentity(key)]);
 expect(rows[0].user.id).toBe(rows[1].user.id);
 const u=await User.findById(rows[0].user.id);expect(u.role).toBe('user');expect(u.email).toBeUndefined();expect(u.password).toBeUndefined();expect(u.verified).toBe(false);
 expect(u.entitlements.cloudAgents).toBe(false);expect(await Pod.countDocuments({members:u._id})).toBe(0);
 expect(rows[0].next).toBe('/v2');
 const jwt=require('jsonwebtoken');expect(jwt.verify(rows[0].token,process.env.JWT_SECRET).id).toBe(String(u._id));
 expect(JSON.stringify(rows[0])).not.toContain(key);
 await User.updateOne({_id:u._id},{$set:{banned:true}});await expect(resolveCommunitySemiIdentity(key)).rejects.toThrow();
});
test('community Semi identity rejects malformed source key instead of normalizing it',async()=>{
 const {resolveCommunitySemiIdentity}=require('../../services/communitySemiIdentityService');
 await expect(resolveCommunitySemiIdentity(' '+ '8'.repeat(64))).rejects.toThrow();
 expect(await User.countDocuments({semiIdentityKey:'8'.repeat(64)})).toBe(0);
});
