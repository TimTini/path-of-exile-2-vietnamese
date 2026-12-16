# Việt hóa Path of Exile 2

Bản Việt hóa không chính thức cho Path of Exile 2 trên Windows, dành cho bản game tương thích từ Epic Games Store. Sau khi cài, chọn **English** trong game để hiển thị tiếng Việt.

Bản dịch bao gồm giao diện, cài đặt, trang bị, chỉ số, mô tả kỹ năng, chế tác, nhiệm vụ và hội thoại. Tên kỹ năng chủ động, nhiều tên riêng và thuật ngữ giao dịch được giữ bằng tiếng Anh để bạn dễ tra cứu và trao đổi với người chơi khác.

Bản dịch có sử dụng AI để dịch và rà soát. Một số câu có thể chưa sát ngữ cảnh và chưa phải mọi màn hình đều đã được kiểm tra trong game.

## Trước khi cài

- Đóng game và đợi Epic Games Launcher cập nhật xong. Nếu đã cài bản dịch khác, hãy khôi phục game gốc trước khi dựng gói.
- Cần Node.js 22 trở lên, npm và khoảng 6 GB trống để dựng gói. Dành thêm dung lượng cho bản sao lưu.
- Repo chỉ chứa dữ liệu Việt hóa và công cụ dựng gói. Bạn cần có game trên máy.

## Cài bằng trợ lý AI

Sao chép yêu cầu dưới đây vào một agent có quyền chạy lệnh và thao tác với tệp trên máy bạn. Nếu biết đường dẫn thư mục game, bạn có thể ghi thêm ở cuối yêu cầu.

```text
Hãy cài bản Việt hóa Path of Exile 2 trên máy Windows của tôi từ
https://github.com/TimTini/path-of-exile-2-vietnamese

1. Tìm thư mục game do Epic Games Launcher quản lý, có Bundles2 và Art.
   Nếu không tìm được hoặc có nhiều bản, hỏi tôi đường dẫn.
   Nếu game đang chạy hoặc launcher đang cập nhật, dừng và báo tôi.
2. Tải mã nguồn vào thư mục mới bên ngoài game. Đọc README.md và kiểm tra
   công cụ dựng gói, Node.js, npm và dung lượng trống.
3. So sánh SHA-256 của Bundles2/_.index.bin với trường index trong checksums.json.
   Nếu không khớp, dừng và báo tôi. Không bỏ qua kiểm tra hay ghi đè game.
4. Dựng gói theo README.md. Chỉ tiếp tục khi lệnh thành công và in ra
   “Verified all files in package.” Kiểm tra danh sách tệp và SHA-256
   trong package với trường files của checksums.json.
5. Sao lưu tất cả tệp sắp thay vào thư mục mới có ngày giờ bên ngoài game.
   Giữ cấu trúc thư mục và đối chiếu SHA-256 từng bản sao với tệp gốc.
   Nếu thiếu tệp hoặc sao lưu không khớp, dừng trước khi cài.
6. Kiểm tra lại game vẫn đóng, không cập nhật và các tệp gốc chưa thay đổi.
   Chép nội dung package vào thư mục game, giữ nguyên đường dẫn tương đối.
   Chép Bundles2/_.index.bin cuối cùng. Kiểm tra SHA-256 sau cài với files.
7. Nếu cài lỗi, khôi phục các tệp vừa thay từ bản sao lưu và kiểm tra lại.
   Báo kết quả, đường dẫn sao lưu, cách bật tiếng Việt và cách gỡ.
   Không tự mở game hay đăng nhập tài khoản.
```

## Cài thủ công trên Windows

Tải [mã nguồn](https://github.com/TimTini/path-of-exile-2-vietnamese/archive/refs/heads/main.zip), giải nén rồi mở PowerShell trong thư mục chứa `build.mjs`. Thay đường dẫn ví dụ bằng thư mục game chứa `Bundles2` và `Art`.

```powershell
npm.cmd ci --ignore-scripts --no-audit --no-fund
node .\build.mjs "D:\Games\PathOfExile2"
```

Công cụ chỉ đọc thư mục game và tạo `package` cạnh `build.mjs`. Nếu thư mục này đã tồn tại, hãy di chuyển nó trước khi dựng lại. Chỉ dùng kết quả sau khi thấy `Verified all files in package.`

Công cụ kiểm tra SHA-256 của chỉ mục game, 1.225 tài nguyên trong gói và 221 file đầu ra. Nếu game đã cập nhật hoặc đã cài bản dịch khác, chỉ mục có thể không khớp. Hãy dừng khi có lỗi và không dùng gói tạo dở.

### Chép gói vào game

1. Tắt game và đảm bảo launcher không cập nhật. Sao lưu các file gốc có cùng đường dẫn với các file trong `package` sang thư mục riêng, giữ nguyên cấu trúc.
2. Chép nội dung `package` vào thư mục game, giữ cấu trúc `Art/Videos` và `Bundles2`. Chép `Bundles2/_.index.bin` cuối cùng.
3. Đối chiếu SHA-256 của các tệp vừa chép với mục `files` trong `checksums.json`. Khi tất cả đều khớp, mở game và chọn **English**.

## Gỡ bản Việt hóa

Nếu game vẫn ở cùng phiên bản, đóng game và chép trả bản sao lưu theo đúng cấu trúc thư mục, chép `Bundles2/_.index.bin` cuối cùng. Nếu game đã cập nhật, dùng chức năng xác minh file của launcher thay vì khôi phục chỉ mục cũ.

Việc thay tài nguyên có thể gây lỗi hoặc bị launcher ghi đè. Hãy kiểm tra điều khoản của nhà phát hành trước khi sử dụng.

## Dữ liệu

- `vi.json` chứa 118.669 chuỗi thay thế duy nhất, gồm cả biến thể định dạng.
- `patch.json` ánh xạ vị trí trong bản game tương thích tới mã chuỗi. `checksums.json` ghi mã kiểm tra của bản dựng này. Chỉnh bản dịch hoặc đổi phiên bản game cần tạo lại dữ liệu tương ứng.
- `fonts/` gồm Kanit và Cormorant SC cùng giấy phép SIL Open Font License 1.1.
- Công cụ sử dụng [pathofexile-dat](https://www.npmjs.com/package/pathofexile-dat). Repo không chứa bộ cài, bundle gốc hoặc gói game đã chỉnh sửa.
