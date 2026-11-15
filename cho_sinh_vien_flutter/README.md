# Chợ Sinh Viên – Flutter

Client Flutter gọi API tại `backend/`.

```bash
# Terminal 1
cd ../backend && npm install && npm start

# Terminal 2
flutter pub get
flutter run -d chrome --dart-define=API_BASE=http://127.0.0.1:3000
```

Tài khoản: `an@student.edu.vn` / `Student123!` — admin: `admin@chosinhvien.vn` / `Admin123!`

## Kiểm tra và tạo bản web

```bash
flutter analyze
flutter test
flutter build web --dart-define=API_BASE=http://127.0.0.1:3000
```

Android emulator: `flutter run --dart-define=API_BASE=http://10.0.2.2:3000`.
Bản debug cho phép HTTP tới emulator/localhost. Bản phát hành dùng API HTTPS.
Cấu hình Android đã có sẵn; máy hiện còn thiếu Android cmdline-tools và bước xác nhận giấy phép.

SDK trên máy: `C:\Users\ASUS\development\flutter`. Mở terminal mới nếu lệnh Flutter chưa được nhận.
