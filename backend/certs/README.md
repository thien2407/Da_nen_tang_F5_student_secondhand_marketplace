# Supabase CA

supabase-ca.crt là chứng chỉ CA công khai dùng để xác thực TLS PostgreSQL, không phải khóa bí mật.

Nguồn HTTPS: https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/prod/ssl/prod-ca-2021.crt

SHA256 fingerprint: 80:70:25:AD:50:D4:ED:21:9D:2C:9C:7D:29:9C:00:4F:82:4E:B0:0C:F7:F6:5A:FE:F6:07:D0:7B:72:E6:CA:FA

Lấy lại chứng chỉ từ Database Settings nếu Supabase thay CA. Không thay bằng chứng chỉ lấy từ một kết nối chưa được xác thực. Không tắt rejectUnauthorized để xử lý lỗi kết nối.
