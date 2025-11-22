# 📋 Tài Liệu Thiết Kế Hệ Thống IRUKA Backend MVP

> **Phiên bản:** 1.0
> **Ngày:** 22/11/2025

---

## 📌 Mục Lục

1. [Phân Tích Bài Toán](#1-phân-tích-bài-toán)
2. [Thiết Kế Database](#2-thiết-kế-database)
3. [Thiết Kế Module & API](#3-thiết-kế-module--api)
4. [Xử Lý Edge Cases](#4-xử-lý-edge-cases)
5. [Tech Stack](#5-tech-stack)
6. [Flow Tổng Thể](#6-flow-tổng-thể)

---

## 1. PHÂN TÍCH BÀI TOÁN

### 1.1 Các Đối Tượng Chính

| Đối tượng | Mô tả | File Model |
|-----------|-------|-----------|
| **User (Parent)** | Phụ huynh quản lý tài khoản | `parent.model.ts` |
| **Child** | Trẻ học (3-10 tuổi) | `child.model.ts` |
| **Lesson** | Bài học chứa nhiều hoạt động | `lesson.model.ts` |
| **Activity** | Hoạt động cụ thể trong bài học | `activity.model.ts` |
| **Session** | Buổi học (1 lần làm bài) | `session.model.ts` |
| **ActivityLog** | Kết quả từng hoạt động | `activityLog.model.ts` |
| **Progress** | Tiến độ tổng hợp theo ngày | `progress.model.ts` |

---

### 1.2 Bảy Hành Động Backend Đã Xây Dựng

#### 1. **Đăng ký/Đăng nhập Parent** 🔐
- **Module:** Authentication
- **Endpoints:** `POST /auth/register`, `POST /auth/login`, `GET /auth/profile`
- **Logic:** JWT token-based authentication với bcrypt password hashing

#### 2. **Quản lý Child Profile** 👶
- **Module:** Child Management
- **Endpoints:** `POST /children`, `GET /children`, `GET /children/:id`, `PUT /children/:id`, `DELETE /children/:id`
- **Logic:** CRUD operations với parent authentication

#### 3. **Lấy bài học tiếp theo** 📚
- **Module:** Learning Path
- **Endpoints:** `GET /path/next-lesson`, `GET /path/overview`
- **Logic:** `lesson.difficulty === child.learningProfile.currentLevels[subject]`

#### 4. **Bắt đầu Session** 🎮
- **Module:** Session Management
- **Endpoints:** `POST /session/start`
- **Logic:** Tạo session mới với status `in_progress`, validate child & lesson

#### 5. **Ghi log Activity** ✍️
- **Module:** Session Management
- **Endpoints:** `POST /session/:id/activity-log`
- **Logic:**
  - Lưu kết quả từng activity
  - Cập nhật session progress
  - Idempotency check để tránh duplicate

#### 6. **Kết thúc Session** 🎯
- **Module:** Session Management
- **Endpoints:** `POST /session/:id/finish`
- **Logic:**
  - Tính điểm: baseScore + timeBonus + accuracyBonus
  - Update child totalPoints & currentLevel
  - Update learning profile (strengths/weaknesses)
  - Create/update daily progress

#### 7. **Xem Progress & Statistics** 📊
- **Module:** Progress Tracking
- **Endpoints:** 
  - `GET /progress/today`
  - `GET /progress/history`
  - `GET /progress/statistics`
  - `GET /progress/achievements`
- **Logic:** Aggregation từ sessions và activity logs

---

### 1.3 Giới Hạn Scope

#### ❌ KHÔNG làm trong MVP:
- AI recommendations phức tạp
- Payment & subscription
- Social features (leaderboard, friends)
- Admin panel
- Multi-language
- Push notifications
- Real-time với WebSocket

#### ✅ ĐÃ triển khai:
- Flow học: start → log activities → finish
- Đa môn học: math, reading, memory
- 5 loại activity: warm-up, quiz, exercise, game, review
- Progress tracking & achievements
- JWT authentication
- Input validation với Joi
- Error handling middleware

---

## 2. THIẾT KẾ DATABASE

### 2.1 Lựa Chọn: MongoDB

**Lý do chọn NoSQL:**

| Tiêu chí | MongoDB | PostgreSQL |
|---------|---------|-----------|
| Schema flexibility | ✅ Dễ thay đổi | ❌ Cần migration |
| Nested data | ✅ Native support | ⚠️ Cần JSONB |
| Development speed | ✅ Nhanh (MVP) | ❌ Chậm hơn |
| Relationships | ⚠️ Manual populate | ✅ Foreign keys |
| Transactions | ⚠️ Cơ bản | ✅ ACID mạnh |
| Scaling | ✅ Horizontal | ⚠️ Vertical |

**Kết luận**: MongoDB phù hợp cho MVP này vì:
1. Activities có nhiều dạng khác nhau → schema linh hoạt
2. Session data có tính chất nested
3. Ít cần transactions phức tạp
4. Đọc nhiều hơn ghi (báo cáo)
5. Phát triển nhanh (MVP)
6. Dễ scale horizontal

---

### 2.2 Sơ Đồ Quan Hệ Thực Tế

```
┌─────────────┐
│   Parent    │
│  (Users)    │
└──────┬──────┘
       │ 1:N (parentId)
       ▼
┌──────────────┐       ┌─────────────┐
│   Child      │──N:1──│   Lesson    │
└──────┬───────┘       └──────┬──────┘
       │ 1:N                  │ 1:N
       │                      │
       ▼                      ▼
┌──────────────┐       ┌─────────────┐
│   Session    │───────│  Activity   │
└──────┬───────┘       └─────────────┘
       │ 1:N
       ▼
┌──────────────┐
│ ActivityLog  │
└──────────────┘

┌──────────────┐
│   Progress   │ (Daily summary)
└──────────────┘
```

---

### 2.3 Schemas Chi Tiết (Code Thực Tế)

#### Model: `parent.model.ts`

```typescript
interface IParent extends Document {
  email: string;           // unique, lowercase
  password: string;        // bcrypt hashed
  name: string;
  phone?: string;
  avatar?: string;
  role: 'parent';
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

---

#### Model: `child.model.ts`

```typescript
interface IChild extends Document {
  parentId: mongoose.Types.ObjectId;  // ref: Parent
  name: string;
  age: number;                        // 3-10
  avatar: string;                     // bear, cat, dog, fox, rabbit
  currentLevel: number;               // 1-10, default 1
  totalPoints: number;                // default 0
  learningProfile: {
    strengths: string[];              // e.g., ["counting", "addition"]
    weaknesses: string[];             // e.g., ["subtraction"]
    recommendedGames: string[];
    currentLevels: {
      math: number;                   // default 1
      reading: number;
      memory: number;
    };
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

---

#### Model: `lesson.model.ts`

```typescript
interface ILesson extends Document {
  title: string;
  subject: 'math' | 'reading' | 'memory';
  difficulty: number;                 // 1-10
  description: string;
  thumbnailUrl?: string;
  activities: mongoose.Types.ObjectId[]; // refs: Activity
  estimatedDuration: number;          // minutes
  learningGoals: string[];
  tags: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

---

#### Model: `activity.model.ts`

```typescript
interface IActivity extends Document {
  lessonId: mongoose.Types.ObjectId;  // ref: Lesson
  type: 'warm-up' | 'quiz' | 'exercise' | 'game' | 'review';
  title: string;
  description: string;
  order: number;                      // sequence trong lesson
  duration: number;                   // phút
  content: {
    question?: string;
    options?: string[];
    correctAnswer?: any;
    media?: {
      type: 'image' | 'audio' | 'video';
      url: string;
    };
    // Flexible content cho các loại activity khác nhau
  };
  createdAt: Date;
  updatedAt: Date;
}
```

---

#### Model: `session.model.ts`

```typescript
interface ISession extends Document {
  childId: mongoose.Types.ObjectId;   // ref: Child
  lessonId: mongoose.Types.ObjectId;  // ref: Lesson
  status: 'in_progress' | 'completed' | 'abandoned';
  startTime: Date;
  endTime?: Date;
  progress: number;                   // 0-100%
  currentActivity: number;            // index
  score?: number;                     // calculated on finish
  accuracyRate?: number;              // percentage
  createdAt: Date;
  updatedAt: Date;
}
```

---

#### Model: `activityLog.model.ts`

```typescript
interface IActivityLog extends Document {
  sessionId: mongoose.Types.ObjectId; // ref: Session
  childId: mongoose.Types.ObjectId;   // ref: Child (denormalized)
  lessonId: mongoose.Types.ObjectId;  // ref: Lesson (denormalized)
  activityIndex: number;
  activityType: string;
  activityTitle: string;
  isCorrect: boolean;
  timeTaken: number;                  // seconds
  answer?: any;                       // Mixed
  feedback?: string;
  timestamp: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

---

#### Model: `progress.model.ts`

```typescript
interface IProgress extends Document {
  childId: mongoose.Types.ObjectId;   // ref: Child
  date: Date;                         // YYYY-MM-DD 00:00:00
  sessionsCompleted: number;
  totalTimeSpent: number;             // seconds
  totalScore: number;
  subjectBreakdown: Map<string, {
    lessonsCompleted: number;
    score: number;
    timeSpent: number;
  }>;
  achievements: Array<{
    type: string;                     // 'first-session', 'perfect', 'dedicated'
    description: string;
    earnedAt: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}
```

---

## 3. THIẾT KẾ MODULE & API

### 3.1 Module: Authentication

**File:** `src/controllers/auth.controller.ts`, `src/routes/auth.routes.ts`

**Endpoints:**

#### POST /auth/register
#### POST /auth/login
#### GET /auth/profile

---

### 3.2 Module: Child Management

**File:** `src/controllers/child.controller.ts`, `src/routes/child.routes.ts`

**Endpoints:**

#### POST /children
#### GET /children
#### GET /children/:id
#### PUT /children/:id
#### DELETE /children/:id

---

### 3.3 Module: Learning Path

**File:** `src/services/learningPath.service.ts`, `src/controllers/path.controller.ts`

#### GET /path/next-lesson?childId={id}
#### GET /path/overview?childId={id}

---

### 3.4 Module: Session Management

**File:** `src/services/session.service.ts`, `src/controllers/session.controller.ts`

#### POST /session/start
#### POST /session/:id/activity-log
#### POST /session/:id/finish
#### GET /session/:id

---

### 3.5 Module: Progress Tracking

**File:** `src/services/progress.service.ts`, `src/controllers/progress.controller.ts`

#### GET /progress/today?childId={id}
#### GET /progress/history?childId={id}&days=7
#### GET /progress/statistics?childId={id}
#### GET /progress/achievements?childId={id}

---

## 4. XỬ LÝ EDGE CASES

### 4.1 Mất kết nối khi đang học

**Vấn đề:** Frontend mất mạng khi gửi activity-log

**Giải pháp đã implement:**
```typescript
// Backend: Idempotency check
const existingLog = await ActivityLog.findOne({
  sessionId,
  activityIndex,
  timestamp: { $gte: Date.now() - 5000 }
});

if (existingLog) {
  return res.json({ 
    success: true,
    message: 'Already recorded' 
  });
}
```

**Khuyến nghị Frontend:**
- Lưu logs vào `localStorage`
- Retry khi có mạng
- Batch upload

---

### 4.2 Gửi activity-log trùng lặp

**Giải pháp:**
- Unique compound index: `{sessionId, activityIndex, timestamp}`
- Idempotency check trong code
- Return 200 (không throw error)

---

### 4.3 Session bỏ dở

**Vấn đề:** Trẻ thoát giữa chừng

**Giải pháp đề xuất:**
```typescript
// Cron job (chưa implement)
cron.schedule('*/30 * * * *', async () => {
  const abandonedSessions = await Session.find({
    status: 'in_progress',
    startTime: { $lt: Date.now() - 3600000 } // > 1 hour
  });
  
  for (const session of abandonedSessions) {
    await SessionService.finishSession(session._id);
    // Vẫn tính điểm cho phần đã làm
  }
});
```

**Hiện tại:**
- Parent có thể manually finish session
- Frontend nên có timeout warning

---

### 4.4 Duplicate session in_progress

**Giải pháp đã implement:**
```typescript
// Check trước khi start session mới
const existingSession = await Session.findOne({
  childId,
  status: 'in_progress'
});

if (existingSession) {
  throw new Error('Child has an unfinished session');
}
```

---

### 4.5 Level up logic

**Đã implement:**
```typescript
// Trong finishSession
child.totalPoints += totalScore;

// Check level up (mỗi 500 points = 1 level)
const newLevel = Math.floor(child.totalPoints / 500) + 1;
if (newLevel > child.currentLevel) {
  child.currentLevel = newLevel;
  // Log level up event
}
```

---

## 5. TECH STACK

### Core
```
Runtime:     Node.js 18+
Language:    TypeScript 5.x
Framework:   Express.js 5.x
Database:    MongoDB 8.x
ODM:         Mongoose 8.x
```

### Authentication & Security
```
JWT:         jsonwebtoken
Password:    bcryptjs
CORS:        cors
Validation:  Joi (custom middleware)
```

### Development Tools
```
Hot Reload:  nodemon
Compiler:    ts-node
Testing:     Jest + Supertest (ready but not implemented)
Linting:     ESLint (optional)
```

### Project Structure
```
src/
├── config/
│   └── database.ts           # MongoDB connection
├── controllers/
│   ├── auth.controller.ts
│   ├── child.controller.ts
│   ├── path.controller.ts
│   ├── session.controller.ts
│   └── progress.controller.ts
├── middlewares/
│   ├── auth.middleware.ts    # JWT verification
│   ├── error.middleware.ts   # Global error handler
│   └── validation.middleware.ts
├── models/
│   ├── parent.model.ts
│   ├── child.model.ts
│   ├── lesson.model.ts
│   ├── activity.model.ts
│   ├── session.model.ts
│   ├── activityLog.model.ts
│   └── progress.model.ts
├── routes/
│   ├── auth.routes.ts
│   ├── child.routes.ts
│   ├── path.routes.ts
│   ├── session.routes.ts
│   └── progress.routes.ts
├── services/
│   ├── learningPath.service.ts
│   ├── session.service.ts
│   └── progress.service.ts
├── scripts/
│   └── seed.ts              # Seed sample lessons
├── types/
│   └── index.ts             # TypeScript types
└── index.ts                 # Entry point
```

---

## 6. FLOW TỔNG THỂ

### 6.1 Flow Chính (Happy Path)

```
┌─────────────────┐
│ 1. Parent Login │
│  POST /auth/login
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 2. Create Child │
│  POST /children │
└────────┬────────┘
         │
         ▼
┌──────────────────────┐
│ 3. Get Next Lesson   │
│  GET /path/next-lesson
└────────┬─────────────┘
         │
         ▼
┌──────────────────────┐
│ 4. Start Session     │
│  POST /session/start │ → Create session (in_progress)
└────────┬─────────────┘
         │
         ▼
┌──────────────────────────┐
│ 5. Do Activities (loop)  │
│  POST /session/:id/      │ ───┐
│       activity-log       │ ◄──┘ Repeat 3-5 times
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│ 6. Finish Session        │
│  POST /session/:id/finish│ → Calculate score
└────────┬─────────────────┘   Update child
         │                      Update progress
         ▼
┌──────────────────────────┐
│ 7. View Progress         │
│  GET /progress/today     │
│  GET /progress/statistics│
└──────────────────────────┘
```

---

### 6.2 Flow Xử Lý Lỗi

```
Session timeout (>1h)
    │
    ▼
┌────────────────┐
│ Cron job       │ (Future: auto-finish)
│ detects        │
└───────┬────────┘
        │
        ▼
┌────────────────┐
│ Auto finish    │ → status = 'abandoned'
│ with partial   │ → Tính điểm cho phần đã làm
│ results        │
└────────────────┘

Duplicate activity-log
    │
    ▼
┌────────────────┐
│ Idempotency    │ → Check existing log
│ check          │ → Return 200 (already recorded)
└────────────────┘

Parent tries to start new session
    │
    ▼
┌────────────────┐
│ Check existing │ → Found in_progress session
│ sessions       │ → Throw error: "Please finish current session"
└────────────────┘
```

---

## 7. DATABASE INDEXES

### Đã implement:

```typescript
// Parent
email: unique index

// Child
parentId: index
{parentId, isActive}: compound index

// Lesson
{subject, difficulty, isActive}: compound index

// Session
{childId, status}: compound index
lessonId: index
startTime: descending index

// ActivityLog
{sessionId, activityIndex}: compound index
{childId, timestamp}: compound index (desc)

// Progress
{childId, date}: compound index (desc)
```

---

## 8. SECURITY FEATURES

### Đã implement:
- ✅ JWT token-based authentication
- ✅ bcrypt password hashing (salt rounds: 10)
- ✅ CORS configuration
- ✅ Input validation middleware (Joi)
- ✅ Error handling middleware
- ✅ Protected routes với auth middleware
- ✅ User ID từ JWT token (không trust client input)

### Khuyến nghị thêm:
- Rate limiting (express-rate-limit)
- Helmet.js cho HTTP headers
- MongoDB injection prevention
- Request logging (Winston/Morgan)
- Environment-based configs

---

## 9. KẾT LUẬN

### ✅ Đã Hoàn Thành

1. **Authentication Module** - JWT-based auth với bcrypt
2. **Child Management** - Full CRUD operations
3. **Learning Path** - Algorithm đề xuất bài học
4. **Session Management** - Start, log activities, finish với scoring
5. **Progress Tracking** - Daily progress, history, statistics
6. **Database Design** - 7 collections với proper indexes
7. **API Documentation** - Đầy đủ endpoints với examples
8. **Error Handling** - Global error middleware
9. **Validation** - Input validation với Joi
