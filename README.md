# Path of Exile 2 Việt hóa

Bản dịch tiếng Việt không chính thức cho một bản game trên Epic Games Store. Bản dịch sử dụng vị trí ngôn ngữ tiếng Anh và giữ lại một số tên riêng, thuật ngữ. Có sử dụng AI để dịch và rà soát. Chưa kiểm tra toàn bộ giao diện khi chơi.

## V2

V2 ưu tiên tên trang bị, cài đặt, kỹ năng, nhiệm vụ và chế tác. Tên kỹ năng chủ động, nhiều tên riêng và thuật ngữ giao dịch được giữ bằng tiếng Anh để tiện tra cứu.

Đợt rà soát mới nhất chỉnh 657 cặp Anh – Việt tại 785 vị trí so với bản V2 trước. Bản này phân biệt rõ hơn điều kiện đánh trúng và bị đánh trúng, các loại điểm tích trữ và hiệu ứng kỹ năng. Tổng cộng 12.208 vị trí đã thay đổi so với bản V2 đầu tiên. Checkpoint được dịch là “Điểm hồi sinh”.

Nếu đang dùng V1 hoặc bản V2 cũ, hãy khôi phục bản gốc cùng phiên bản trước khi dựng V2. Giữ riêng bản sao lưu gốc để có thể gỡ bản dịch.

## Dựng gói trên Windows

Cần Node.js 22 trở lên, npm, khoảng 6 GB trống và bản game gốc tương thích. Tải mã nguồn rồi chạy PowerShell trong thư mục đã giải nén. Thay đường dẫn ví dụ bằng thư mục chứa `Bundles2` và `Art` của bạn.

```powershell
npm.cmd ci --ignore-scripts --no-audit --no-fund
node .\build.mjs "D:\Games\PathOfExile2"
```

Công cụ chỉ đọc thư mục game và tạo `package` cạnh `build.mjs`. Nếu thư mục này đã tồn tại, hãy di chuyển nó trước khi dựng lại. Chỉ dùng kết quả sau khi thấy `Verified all files in package.`

Công cụ kiểm tra SHA-256 của chỉ mục game, 1.225 tài nguyên trong gói và 221 file đầu ra. Nếu game đã cập nhật hoặc đã cài bản dịch khác, chỉ mục có thể không khớp. Hãy dừng khi có lỗi và không dùng gói tạo dở.

## Cài và khôi phục

1. Tắt game và đảm bảo launcher không cập nhật. Sao lưu các file gốc có cùng đường dẫn với các file trong `package` sang thư mục riêng, giữ nguyên cấu trúc.
2. Chép nội dung `package` vào thư mục game, giữ cấu trúc `Art/Videos` và `Bundles2`. Chép `Bundles2/_.index.bin` cuối cùng.
3. Chọn tiếng Anh trong game. Để gỡ khi vẫn ở cùng phiên bản, đóng game và chép trả bản sao lưu. Nếu game đã cập nhật, dùng chức năng xác minh file của launcher thay vì khôi phục chỉ mục cũ.

Việc thay tài nguyên có thể gây lỗi hoặc bị launcher ghi đè. Hãy kiểm tra điều khoản của nhà phát hành trước khi sử dụng.

## Dữ liệu

- `vi.json` chứa 118.669 chuỗi thay thế duy nhất, gồm cả biến thể định dạng.
- `patch.json` ánh xạ vị trí trong bản game tương thích tới mã chuỗi. `checksums.json` ghi mã kiểm tra của bản dựng này. Chỉnh bản dịch hoặc đổi phiên bản game cần tạo lại dữ liệu tương ứng.
- `fonts/` gồm Kanit và Cormorant SC cùng giấy phép SIL Open Font License 1.1.
- Công cụ sử dụng [pathofexile-dat](https://www.npmjs.com/package/pathofexile-dat). Repo không chứa bộ cài, bundle gốc hoặc gói game đã chỉnh sửa.
