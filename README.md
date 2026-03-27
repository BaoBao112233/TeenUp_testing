# TeenUp Mini LMS

Ứng dụng web quản lý học sinh – phụ huynh, lịch học và gói học tập (subscription).

## Tech Stack

| Layer      | Technology                            |
|------------|---------------------------------------|
| Backend    | Python 3.12 · FastAPI · SQLAlchemy    |
| Database   | PostgreSQL 16                         |
| Frontend   | Next.js 14 (App Router) · TypeScript  |
| Container  | Docker · docker-compose               |

---

## Kiến trúc MVC (Backend)

```
backend/
└── app/
    ├── models/          # M – SQLAlchemy ORM models
    │   ├── parent.py
    │   ├── student.py
    │   ├── class_.py
    │   ├── registration.py
    │   └── subscription.py
    ├── schemas/         # V – Pydantic request/response schemas
    │   └── …
    ├── controllers/     # C – FastAPI route handlers
    │   ├── parents.py
    │   ├── students.py
    │   ├── classes.py
    │   ├── registrations.py
    │   └── subscriptions.py
    ├── services/        # Business logic (tách khỏi controller)
    │   └── registration_service.py
    ├── database.py      # SQLAlchemy engine + session
    ├── main.py          # FastAPI app entry-point
    └── seed.py          # Dữ liệu mẫu
```

---

## Cách dựng & chạy (Docker)

### Yêu cầu
- Docker ≥ 24
- docker-compose ≥ 2

### Bước 1 – Clone & cấu hình

```bash
git clone <repo-url>
cd TeenUp_testing
cp .env.example .env   # tuỳ chỉnh nếu cần
```

### Bước 2 – Build & start

```bash
docker compose up --build
```

Sau khi khởi động:
| Service   | URL                              |
|-----------|----------------------------------|
| Frontend  | http://localhost:3000            |
| Backend   | http://localhost:8000            |
| API Docs  | http://localhost:8000/docs       |
| DB        | localhost:5432 (teenup/teenup123)|

Seed dữ liệu mẫu chạy tự động khi backend khởi động lần đầu.

### Dừng

```bash
docker compose down          # giữ volume
docker compose down -v       # xóa cả volume (reset DB)
```

---

## Database Schema

```
parents
  id PK | name | phone | email*

students
  id PK | name | dob | gender | current_grade | parent_id FK→parents

classes
  id PK | name | subject | day_of_week(0–6) | time_slot("HH:MM-HH:MM") | teacher_name | max_students

class_registrations
  id PK | class_id FK→classes | student_id FK→students | registered_at

subscriptions
  id PK | student_id FK→students | package_name | start_date | end_date | total_sessions | used_sessions
```

---

## API Endpoints

### Parents
| Method | Path                  | Mô tả             |
|--------|-----------------------|-------------------|
| POST   | /api/parents          | Tạo phụ huynh     |
| GET    | /api/parents          | Danh sách         |
| GET    | /api/parents/{id}     | Chi tiết          |

### Students
| Method | Path                           | Mô tả                  |
|--------|--------------------------------|------------------------|
| POST   | /api/students                  | Tạo học sinh           |
| GET    | /api/students                  | Danh sách              |
| GET    | /api/students/{id}             | Chi tiết + parent info |
| GET    | /api/students/{id}/registrations | Lịch đã đăng ký      |

### Classes
| Method | Path                        | Mô tả                              |
|--------|-----------------------------|------------------------------------|
| POST   | /api/classes                | Tạo lớp                            |
| GET    | /api/classes                | Danh sách (tuỳ chọn `?day=monday`) |
| GET    | /api/classes/{id}           | Chi tiết lớp                       |

### Registrations
| Method | Path                              | Mô tả                                      |
|--------|-----------------------------------|--------------------------------------------|
| POST   | /api/classes/{id}/register        | Đăng ký học sinh (kèm kiểm tra đầy đủ)    |
| DELETE | /api/registrations/{id}           | Hủy (hoàn buổi nếu > 24h trước giờ học)   |

### Subscriptions
| Method | Path                          | Mô tả                    |
|--------|-------------------------------|--------------------------|
| POST   | /api/subscriptions            | Tạo gói học              |
| GET    | /api/subscriptions            | Danh sách                |
| GET    | /api/subscriptions/{id}       | Trạng thái gói           |
| PATCH  | /api/subscriptions/{id}/use   | Đánh dấu dùng 1 buổi    |

---

## Ví dụ curl

```bash
# Tạo phụ huynh
curl -X POST http://localhost:8000/api/parents \
  -H "Content-Type: application/json" \
  -d '{"name":"Nguyễn Văn An","phone":"0901234567","email":"an@example.com"}'

# Tạo học sinh
curl -X POST http://localhost:8000/api/students \
  -H "Content-Type: application/json" \
  -d '{"name":"Nguyễn Minh Khoa","dob":"2012-03-15","gender":"male","current_grade":"6","parent_id":1}'

# Tạo lớp (Thứ 2, 08:00-09:30)
curl -X POST http://localhost:8000/api/classes \
  -H "Content-Type: application/json" \
  -d '{"name":"Toán A","subject":"Mathematics","day_of_week":0,"time_slot":"08:00-09:30","teacher_name":"Phạm Dũng","max_students":15}'

# Tạo gói học
curl -X POST http://localhost:8000/api/subscriptions \
  -H "Content-Type: application/json" \
  -d '{"student_id":1,"package_name":"Gói 20 buổi","start_date":"2026-03-01","end_date":"2026-09-01","total_sessions":20}'

# Đăng ký học sinh vào lớp
curl -X POST http://localhost:8000/api/classes/1/register \
  -H "Content-Type: application/json" \
  -d '{"student_id":1}'

# Hủy đăng ký
curl -X DELETE http://localhost:8000/api/registrations/1

# Danh sách lớp ngày Thứ 2
curl http://localhost:8000/api/classes?day=monday
```

---

## Dữ liệu seed (chạy tự động)

| Parents      | Students                     | Classes                          |
|--------------|------------------------------|----------------------------------|
| Nguyễn Văn An | Nguyễn Minh Khoa (lớp 6)    | Toán nâng cao A – T2 08:00-09:30 |
| Trần Thị Bình | Nguyễn Thu Hà (lớp 4)       | Tiếng Anh – T4 14:00-15:30       |
|              | Trần Quốc Bảo (lớp 7)       | Lập trình Python – T7 09:00-11:00|

---

## Business Rules

| Rule | Mô tả |
|------|-------|
| Capacity | Không đăng ký khi lớp đạt `max_students` |
| Time overlap | Không đăng ký 2 lớp trùng `time_slot` cùng `day_of_week` |
| Subscription | Chỉ đăng ký khi còn gói hợp lệ (`end_date ≥ hôm nay` & `used < total`) |
| Cancel > 24h | Hoàn 1 buổi vào gói học |
| Cancel ≤ 24h | Xóa đăng ký, không hoàn buổi |
