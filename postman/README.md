# 🧪 IRUKA Postman Collection

## 📦 Files

- `IRUKA_Auth.postman_collection.json` - Authentication APIs
- `IRUKA_Local.postman_environment.json` - Local development environment

---

## 🚀 Quick Start

### 1. Import vào Postman

1. Mở Postman
2. Click **Import** (góc trên bên trái)
3. Chọn cả 2 files:
   - `IRUKA_Auth.postman_collection.json`
   - `IRUKA_Local.postman_environment.json`

### 2. Chọn Environment

1. Click dropdown góc phải trên (No Environment)
2. Chọn **IRUKA - Local Development**

### 3. Start Server

```powershell
npm run dev
```

### 4. Test APIs theo thứ tự

#### ✅ Step 1: Register
- Request: `POST /auth/register`
- Tự động lưu token vào environment

#### ✅ Step 2: Login
- Request: `POST /auth/login`
- Tự động lưu token vào environment

#### ✅ Step 3: Get Profile
- Request: `GET /auth/me`
- Tự động dùng token từ environment

---

## 🔑 Environment Variables

| Variable | Description | Auto-set |
|----------|-------------|----------|
| `base_url` | API base URL | ❌ Manual |
| `test_email` | Test email | ❌ Manual |
| `test_password` | Test password | ❌ Manual |
| `auth_token` | JWT token | ✅ Auto |
| `parent_id` | Parent ID | ✅ Auto |
| `child_id` | Child ID | ✅ Auto |

---

## 📋 Test Scripts

Mỗi request có **test scripts** tự động:

### Register & Login
- ✅ Check status code
- ✅ Check response structure
- ✅ Auto-save token to environment
- ✅ Auto-save user ID

### Get Me
- ✅ Check status code
- ✅ Check children array
- ✅ Check lastLogin field

---

## 🧪 Manual Testing Steps

### Test 1: Register New Account

```http
POST http://localhost:3000/auth/register
Content-Type: application/json

{
  "email": "newuser@iruka.com",
  "password": "123456",
  "name": "New User",
  "phone": "0909999999"
}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbG...",
    "parent": { ... }
  },
  "message": "Registration successful"
}
```

---

### Test 2: Login

```http
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "newuser@iruka.com",
  "password": "123456"
}
```

---

### Test 3: Get Profile (Protected Route)

```http
GET http://localhost:3000/auth/me
Authorization: Bearer <token_from_login>
```

---

## ❌ Error Cases

### 1. Register với email đã tồn tại

**Response:**
```json
{
  "success": false,
  "error": "Email already registered"
}
```

### 2. Login sai password

**Response:**
```json
{
  "success": false,
  "error": "Invalid email or password"
}
```

### 3. Get Me không có token

**Response:**
```json
{
  "success": false,
  "error": "No token provided"
}
```

### 4. Token không hợp lệ

**Response:**
```json
{
  "success": false,
  "error": "Invalid token"
}
```

---

## 🔄 Run Collection

### Option 1: Manual (Click từng request)
1. Register → Login → Get Me

### Option 2: Collection Runner
1. Click **IRUKA - Authentication** folder
2. Click **Run**
3. Select environment: **IRUKA - Local Development**
4. Click **Run IRUKA - Authentication**

---

## 📊 Example Test Results

```
✓ Status code is 201
✓ Response has token
✓ Response has parent info
Token saved: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

✓ Status code is 200
✓ Response has token
✓ Response has parent info with childCount
Login successful. Token saved.

✓ Status code is 200
✓ Response has parent with children array
✓ Response has lastLogin
Response time: 45 ms
```

---

## 🛠️ Troubleshooting

### Server không chạy
```powershell
npm run dev
```

### MongoDB chưa khởi động
```powershell
# Windows
net start MongoDB

# hoặc dùng MongoDB Compass
```

### Port 3000 đã được dùng
Sửa trong `.env`:
```env
PORT=3001
```

Sau đó update `base_url` trong Postman environment.

---

## 📝 Notes

- Token có thời hạn **7 ngày**
- Password được hash bằng **bcrypt**
- Response **không bao gồm** password field
- Auto-save token giúp test nhanh hơn

---

## 🎯 Next Steps

Sau khi test xong Auth APIs, bạn có thể:

1. Tạo Child account
2. Test Learning Path APIs
3. Test Session APIs
4. Test Progress APIs

---

**Happy Testing! 🚀**