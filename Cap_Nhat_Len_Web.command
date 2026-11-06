#!/bin/bash
cd "/Users/thuyhikorean/Documents/ANTIGRAVITY/bsc-okr-dashboard" || exit 1
echo "🚀 Đang đẩy bản cập nhật Dashboard Tháng 11/2026 (Mục tiêu 400 triệu) lên dashboard.hikorean.vn..."
git push origin main
echo ""
echo "✅ Đã cập nhật thành công! Đang mở lại dashboard.hikorean.vn..."
sleep 2
open "https://dashboard.hikorean.vn/?v=$(date +%s)"
