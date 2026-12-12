# Triển khai Chợ Sinh Viên

## Staging
Tạo tài nguyên riêng. Dùng node scripts/deploy-check.cjs staging với cấu hình server trong môi trường bảo mật. Không đưa giá trị thật vào commit. APP_ORIGIN phải trùng chính xác origin web HTTPS, không kèm dấu gạch chéo cuối. JWT_SECRET ngẫu nhiên tối thiểu 32 ký tự. SEED_DEMO=false.
