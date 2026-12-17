# Việt hóa Path of Exile 2

**[Tải PoE2-VietHoa.exe cho Windows x64](https://github.com/TimTini/path-of-exile-2-vietnamese/releases/latest/download/PoE2-VietHoa.exe)** · [Thông tin phát hành và SHA-256](https://github.com/TimTini/path-of-exile-2-vietnamese/releases/latest)

Bản Việt hóa không chính thức cho Path of Exile 2 trên Windows, dành cho bản **1.0.0c.302** từ Epic Games Store. Sau khi cài, chọn **English** trong game để hiển thị tiếng Việt.

Bản dịch bao gồm giao diện, cài đặt, trang bị, chỉ số, mô tả kỹ năng, chế tác, nhiệm vụ và hội thoại. Tên kỹ năng chủ động, nhiều tên riêng và thuật ngữ giao dịch được giữ bằng tiếng Anh để bạn dễ tra cứu và trao đổi với người chơi khác.

Bản dịch có sử dụng AI để dịch và rà soát. Một số câu có thể chưa sát ngữ cảnh và chưa phải mọi màn hình đều đã được kiểm tra trong game.

## Cài bằng PoE2-VietHoa.exe

Bạn cần có game trên máy. Trình cài tự dựng bản Việt hóa từ tệp của bạn, chạy ngoại tuyến và không cần cài Node.js hay npm. Tệp EXE chưa được ký số. Hãy đối chiếu SHA-256 với tệp .sha256 trên trang phát hành.

> Việc sửa tài nguyên game có thể vi phạm [điều khoản của Grinding Gear Games](https://www.pathofexile.com/legal/terms-of-use-and-privacy-policy). Hãy đọc mục 7 trước khi sử dụng. Launcher có thể ghi đè bản dịch khi cập nhật.

Nếu đã cài bản trước, dùng EXE cũ để **Khôi phục bản gốc** trước khi chạy bản mới. Nếu thiếu EXE cũ, hãy xác minh tệp game bằng Epic Games Launcher.

1. Đóng game và chờ Epic Games Launcher cập nhật xong. Đảm bảo bạn có quyền ghi vào thư mục game và thư mục cha.
2. Mở **PoE2-VietHoa.exe**. Bấm **Chọn thư mục…** hoặc dán đường dẫn đến thư mục chứa cả `Bundles2` và `Art`, chẳng hạn `D:\Trò chơi\Path of Exile 2`. Bạn có thể chọn ổ đĩa khác.
3. Bấm **Kiểm tra**. Chỉ tiếp tục khi thấy **Bản gốc tương thích**. Trình cài đối chiếu SHA-256 của 209 tệp. Nếu game đã cập nhật và không còn khớp, hãy chờ bản dịch tương thích.
4. Bấm **Cài Việt hóa** và xác nhận đường dẫn. Trình cài tự sao lưu, kiểm tra bản sao, dựng gói và xác minh lại sau khi cài. Không mở game hay chạy cập nhật trong lúc này.
5. Khi thấy **Đã cài và xác minh 209 tệp**, mở game và chọn **English**.

Dùng Windows x64 với .NET Framework 4.8 và ổ NTFS. Dành ít nhất 11 GiB trống nếu game và thư mục tạm cùng ổ. Nếu khác ổ, cần 6 GiB trên ổ game và 5 GiB trên ổ chứa `%TEMP%`.

### Khôi phục bản gốc

Giữ thư mục sao lưu nằm cạnh game. Ví dụ, nếu game nằm trong `D:\Games\PoE2`, bản sao nằm trong `D:\Games\PoE2.PoE2-VietHoa\original-9602bed98e917931-209`.

Đóng game, mở lại cùng bản EXE, chọn đúng thư mục game và bấm **Khôi phục bản gốc**. Nếu cài dở, hãy khôi phục trước khi cài lại. Nếu mất bản sao, tệp không khớp hoặc game đã cập nhật, dùng chức năng xác minh tệp của Epic Games Launcher. Không chép bản sao cũ lên phiên bản mới.

## Cài bằng trợ lý AI

Gửi yêu cầu sau cho trợ lý có quyền chạy lệnh trên máy Windows của bạn.

```text
Hãy cài Việt hóa Path of Exile 2 bản Epic trên máy tôi.
Tìm thư mục có Bundles2 và Art. Nếu chưa rõ thư mục, hãy hỏi tôi.
Dừng nếu game đang chạy hoặc launcher đang cập nhật.
Tải PoE2-VietHoa.exe và PoE2-VietHoa.exe.sha256 từ cùng bản phát hành tại
https://github.com/TimTini/path-of-exile-2-vietnamese/releases/latest
Đối chiếu SHA-256 trước khi chạy. Nếu sai hoặc thiếu, dừng.
Chạy PoE2-VietHoa.exe check "<thư mục game>" và đợi tiến trình kết thúc.
Chỉ khi mã thoát là 0 và kết quả là “Bản gốc tương thích.” mới chạy
PoE2-VietHoa.exe install "<thư mục game>" và đợi hoàn tất.
Thu stdout, kiểm tra mã thoát và chạy check lại để xác nhận đã cài.
Báo kết quả, vị trí sao lưu và cách khôi phục. Không tự mở game.
```

## Cài thủ công trên Windows

Cần Node.js 22 trở lên, npm và khoảng 6 GB trống để dựng gói, cộng thêm dung lượng sao lưu.

Tải [mã nguồn](https://github.com/TimTini/path-of-exile-2-vietnamese/archive/refs/heads/main.zip), giải nén rồi mở PowerShell trong thư mục chứa `build.mjs`. Thay đường dẫn ví dụ bằng thư mục game chứa `Bundles2` và `Art`.

```powershell
npm.cmd ci --ignore-scripts --no-audit --no-fund
node .\build.mjs "D:\Games\PathOfExile2"
```

Công cụ chỉ đọc thư mục game và tạo `package` cạnh `build.mjs`. Nếu thư mục này đã tồn tại, hãy di chuyển nó trước khi dựng lại. Chỉ dùng kết quả sau khi thấy `Verified all files in package.`

Công cụ kiểm tra SHA-256 của chỉ mục game, 1.242 tài nguyên trong gói và 209 file đầu ra. Nếu game đã cập nhật hoặc đã cài bản dịch khác, chỉ mục có thể không khớp. Hãy dừng khi có lỗi và không dùng gói tạo dở.

### Chép gói vào game

1. Tắt game và đảm bảo launcher không cập nhật. Sao lưu các file gốc có cùng đường dẫn với các file trong `package` sang thư mục riêng, giữ nguyên cấu trúc.
2. Chép nội dung `package` vào thư mục game, giữ cấu trúc `Art/Videos` và `Bundles2`. Chép `Bundles2/_.index.bin` cuối cùng.
3. Đối chiếu SHA-256 của các tệp vừa chép với mục `files` trong `checksums.json`. Khi tất cả đều khớp, mở game và chọn **English**.

### Gỡ bản cài thủ công

Nếu game vẫn ở cùng phiên bản, đóng game và chép trả bản sao lưu theo đúng cấu trúc thư mục, chép `Bundles2/_.index.bin` cuối cùng. Nếu game đã cập nhật, dùng chức năng xác minh file của launcher thay vì khôi phục chỉ mục cũ.

## Dữ liệu

- `vi.json` chứa 118.699 chuỗi thay thế duy nhất, gồm cả biến thể định dạng.
- `patch.json` ánh xạ vị trí trong bản game tương thích tới mã chuỗi. `checksums.json` ghi mã kiểm tra của bản dựng này. Chỉnh bản dịch hoặc đổi phiên bản game cần tạo lại dữ liệu tương ứng.
- `font-delta.json` bổ sung ký tự tiếng Việt cho 18 font từ bản game trên máy. Phần bổ sung cho Noto Sans CJK JP sử dụng [Noto CJK](https://github.com/notofonts/noto-cjk) theo giấy phép trong `fonts/Noto-OFL.txt`.
- Công cụ sử dụng [pathofexile-dat](https://www.npmjs.com/package/pathofexile-dat). Trình cài kèm Node.js, giấy phép và mã nguồn ooz-wasm. Không đóng gói bundle game gốc hay bundle đã sửa.

## Tự dựng trình cài

Trong PowerShell 7 trên Windows x64, dùng Node.js x64 có chữ ký hợp lệ. Chạy từ thư mục gốc của dự án, có kết nối mạng để tải phụ thuộc và giấy phép.

```powershell
npm.cmd ci --ignore-scripts --no-audit --no-fund
.\installer\build.ps1
```

Kết quả nằm ở `installer/dist/final/PoE2-VietHoa.exe`. Để kiểm thử, chạy `python installer/test.py "D:\Games\PoE2"` với Python 3.11 trở lên và nguồn game gốc tương thích. Bài kiểm thử chỉ cài và khôi phục trên bản sao tạm.
