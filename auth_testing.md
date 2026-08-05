# Auth-Gated App Testing Playbook (Emergent Google Auth)

## Step 1: Create Test User & Session via mongosh
mongosh --eval "
use('test_database');
var userId = 'test-user-' + Date.now();
var sessionToken = 'test_session_' + Date.now();
db.users.insertOne({
  user_id: userId,
  email: 'khadijaashraf319@gmail.com',
  name: 'Test Admin',
  picture: 'https://via.placeholder.com/150',
  created_at: new Date()
});
db.user_sessions.insertOne({
  user_id: userId,
  session_token: sessionToken,
  expires_at: new Date(Date.now() + 7*24*60*60*1000),
  created_at: new Date()
});
print('Session token: ' + sessionToken);
print('User ID: ' + userId);
"

## Step 2: Test Backend API
API=https://storm-shield-pro-1.preview.emergentagent.com
curl -X GET "$API/api/auth/me" -H "Authorization: Bearer <TOKEN>"
curl -X GET "$API/api/admin/leads" -H "Authorization: Bearer <TOKEN>"

## Step 3: Browser Testing (Playwright)
await page.context.add_cookies([{
    "name": "session_token",
    "value": "<TOKEN>",
    "domain": "storm-shield-pro-1.preview.emergentagent.com",
    "path": "/",
    "httpOnly": True,
    "secure": True,
    "sameSite": "None"
}]);

## Admin Whitelist
Only emails in ADMIN_EMAILS env var can access /admin routes:
- khadijaashraf319@gmail.com (from .env)

## Cleanup
mongosh --eval "
use('test_database');
db.users.deleteMany({email: /test\./});
db.user_sessions.deleteMany({session_token: /test_session/});
"
