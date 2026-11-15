/// Địa chỉ API. Android emulator dùng 10.0.2.2 thay vì 127.0.0.1.
/// Chạy: flutter run --dart-define=API_BASE=http://10.0.2.2:3000
const apiBase = String.fromEnvironment(
  'API_BASE',
  defaultValue: 'http://127.0.0.1:3000',
);
