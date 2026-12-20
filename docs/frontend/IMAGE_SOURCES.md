# Nguồn ảnh PawNest

## Danh mục sản phẩm

Ảnh trong bảng dùng để minh họa khi MySQL chưa có ảnh sản phẩm. Các ảnh Pexels dùng theo [giấy phép Pexels](https://www.pexels.com/license/).

| File trong `products/` | Tác giả, ảnh gốc | Dùng cho |
|---|---|---|
| `hat-cho-minh-hoa-12928244.jpg` | [Barking Royalty](https://www.pexels.com/photo/a-bowl-of-dog-food-12928244/) | Royal Canin Mini Adult |
| `hat-cho-6568950.jpg` | [cottonbro studio](https://www.pexels.com/photo/close-up-shot-of-a-dog-eating-6568950/) | Hạt chó SmartHeart |
| `hat-meo-27130348.jpg` | [Ömer Taha Çetin](https://www.pexels.com/photo/close-up-of-a-cat-eating-cat-food-27130348/) | Hạt mèo Me-O |
| `snack-8434633.jpg` | [MART PRODUCTION](https://www.pexels.com/photo/bowl-of-dog-food-8434633/) | Snack gà |
| `snack-meo-16258935.jpg` | [Lucas Pezeta](https://www.pexels.com/photo/hand-of-a-woman-feeding-her-cat-16258935/) | Snack cá hồi |
| `banh-thuong-13382042.jpg` | [Lana Kravchenko](https://www.pexels.com/photo/dog-treat-in-the-shape-of-bones-13382042/) | Bánh thưởng chó |
| `tam-cho-4432261.jpg` | [Mathew Coulton](https://www.pexels.com/photo/white-short-coated-dog-on-a-wooden-floor-with-towel-and-bath-essentials-4432261/) | Sữa tắm dịu nhẹ |
| `gau-bong-1373908.jpg` | [Viktor Smith](https://www.pexels.com/photo/brown-dog-plush-toy-1373908/) | Gấu bông |
| `cat-ve-sinh-commons.jpg` | [CambridgeBayWeather, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Fresh_cat_litter_close_up.JPG), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), bản thu nhỏ 960 px | Cát bentonite |

Khăn lau, bóng và đồ chơi dây thừng dùng lại ảnh GA1, GA5 và GA3 bên dưới.

### Đợt khôi phục UI VT01

- `products/cat-kibble-31024553.jpg` minh họa thức ăn hạt mèo. Bản thu nhỏ 960 px. [Ömer Taha Çetin, Pexels](https://www.pexels.com/photo/adorable-tabby-cat-eating-kibble-outdoors-31024553/) · [Giấy phép](https://www.pexels.com/license/).
- `products/cat-wet-commons.jpg` minh họa pa-tê/thức ăn ướt, thu nhỏ từ ảnh gốc. [Elleff Groom, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Cat_food2.jpg) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- `products/khay-cat-minh-hoa.jpg` minh họa bối cảnh dùng khay cát, chất liệu cát không được xác nhận trong ảnh. [ModProducts LLC, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Modkat_Cat_Litter_Box_White_by_Modko.jpg) · [CC BY-SA 1.0](https://creativecommons.org/licenses/by-sa/1.0/).
- Các ảnh phụ kiện cũ `leash.jpg`, `collar.jpg`, `bowl.jpg`, `bed.jpg`, `cat-toy.jpg` được giữ từ snapshot 493898e cho bản duyệt local. Cần Định/Mỹ xác nhận quyền hoặc thay ảnh trước khi xuất bản. Các ảnh cũ `food-cat.jpg`, `pate.jpg`, `litter.jpg` vẫn lưu tại repo, phần storefront lấy ảnh minh họa theo mapping mới. [Manifest tham chiếu 30 sản phẩm](VT01_PRODUCT_ASSET_REFERENCES.csv).

## Homepage

Các đường dẫn ảnh hiển thị tính từ `public/tainguyen/images/`. Năm ảnh DV/GA được lưu dưới dạng WebP đã cắt khung. JPEG tải từ Pexels nằm trong `docs/frontend/anh-goc/`, tên theo mã ảnh trên trang nguồn. Đợt này ghi nhận ngày 13/12/2026 theo giờ Việt Nam. H1 dùng lại file đã duyệt từ đợt trước.

| Mã | File | Nền tảng | Tác giả | Ảnh gốc | Giấy phép | Ghi công | Vị trí |
|---|---|---|---|---|---|---|---|
| H1 | `banners/cho-nam-tren-sofa.jpg` | Pexels | Domingos Moreira | [Trang ảnh](https://www.pexels.com/photo/a-close-up-shot-of-a-dog-resting-on-a-couch-10331253/) | [Pexels License](https://www.pexels.com/license/) | Không bắt buộc | Hero, ảnh đã duyệt |
| DV1 | `trang-chu/pawnest-dv1.webp` | Pexels | Tima Miroshnichenko | [Trang ảnh](https://www.pexels.com/photo/person-grooming-hair-of-yorkshire-terrier-6131569/) | [Pexels License](https://www.pexels.com/license/) | Không bắt buộc | Grooming, cắt tỉa lông |
| DV2 | `trang-chu/meo-con-tren-tru-leo-7330190.webp` | Pexels | mraqieb | [Trang ảnh](https://www.pexels.com/photo/kittens-on-a-cat-tree-7330190/) | [Pexels License](https://www.pexels.com/license/) | Không bắt buộc | Lưu trú, hai chú mèo con trên trụ leo |
| GA1 | `trang-chu/pawnest-ga1.webp` | Pexels | Tima Miroshnichenko | [Trang ảnh](https://www.pexels.com/photo/drying-of-dog-with-a-towel-6131162/) | [Pexels License](https://www.pexels.com/license/) | Không bắt buộc | Gallery, lau khô sau tắm |
| GA2 | `trang-chu/pawnest-ga2.webp` | Pexels | Nadin Sh | [Trang ảnh](https://www.pexels.com/photo/a-person-brushing-a-cat-20329051/) | [Pexels License](https://www.pexels.com/license/) | Không bắt buộc | Gallery, chải lông mèo |
| GA3 | `trang-chu/pawnest-ga3.webp` | Pexels | Giovanna Kamimura | [Trang ảnh](https://www.pexels.com/photo/playful-dachshund-tugging-a-rope-toy-indoors-31318382/) | [Pexels License](https://www.pexels.com/license/) | Không bắt buộc | Gallery, chó chơi dây thừng |
| GA4 | `trang-chu/meo-ngu-tren-sofa-7179533.jpg` | Pexels | Francesco Ungaro | [Trang ảnh](https://www.pexels.com/photo/cute-cat-sleeping-on-couch-7179533/) | [Pexels License](https://www.pexels.com/license/) | Không bắt buộc | Bản thử đã gỡ khỏi gallery, lưu để đối chiếu |
| GA5 | `trang-chu/cho-choi-bong-ngoai-troi-22806007.jpg` | Pexels | Elina Volkova | [Trang ảnh](https://www.pexels.com/photo/dog-playing-with-ball-in-grass-22806007/) | [Pexels License](https://www.pexels.com/license/) | Không bắt buộc | Bản thử đã gỡ khỏi gallery, lưu để đối chiếu |
| ĐG1 | `trang-chu/danh-gia-mit.jpg` | Pexels | Sara Nichole Photography | [Trang ảnh](https://www.pexels.com/photo/close-up-portrait-of-a-brown-and-white-dog-37521356/) | [Pexels License](https://www.pexels.com/license/) | Không bắt buộc | Ảnh minh họa của thẻ Mít |
| ĐG2 | `trang-chu/danh-gia-lu.jpg` | Pexels | Anupa Uthsara | [Trang ảnh](https://www.pexels.com/photo/close-up-of-a-dog-15242919/) | [Pexels License](https://www.pexels.com/license/) | Không bắt buộc | Ảnh minh họa của thẻ Lu |
| ĐG3 | `trang-chu/danh-gia-tit.jpg` | Pexels | Matheus Bertelli | [Trang ảnh](https://www.pexels.com/photo/close-up-of-dog-13870982/) | [Pexels License](https://www.pexels.com/license/) | Không bắt buộc | Ảnh minh họa của thẻ Tít |
| ĐG4 | `trang-chu/danh-gia-mi.jpg` | Pexels | Air Cooled | [Trang ảnh](https://www.pexels.com/photo/portrait-of-a-gray-tabby-cat-20225106/) | [Pexels License](https://www.pexels.com/license/) | Không bắt buộc | Ảnh minh họa của thẻ Mi |
| ĐG5 | `trang-chu/danh-gia-bo.jpg` | Pexels | Vera Emilie | [Trang ảnh](https://www.pexels.com/photo/portrait-of-ginger-cat-19594972/) | [Pexels License](https://www.pexels.com/license/) | Không bắt buộc | Ảnh minh họa của thẻ Bơ |
| ĐG6 | `trang-chu/danh-gia-mun.jpg` | Pexels | Helena Lopes | [Trang ảnh](https://www.pexels.com/photo/close-up-photography-of-black-cat-1931371/) | [Pexels License](https://www.pexels.com/license/) | Không bắt buộc | Ảnh minh họa của thẻ Mun |

Ảnh trong các thẻ đánh giá được cắt vuông và thu nhỏ thành JPEG 160 × 160 px để dùng làm ảnh đại diện. Tên và nhận xét đi kèm là nội dung demo.

Pexels cho phép dùng ảnh trên website thương mại và cắt ảnh, theo điều kiện cấp phép. Ghi tên tác giả ở bảng trên để truy xuất nguồn. Khi dùng ảnh có người hoặc tài sản nhận diện được, không mô tả chủ thể là nhân viên, khách hàng, đơn vị đối tác hoặc người chứng thực PawNest. Nếu đổi ngữ cảnh sử dụng hoặc nhận ra logo, nhãn hiệu hay người có thể nhận diện, kiểm tra quyền bổ sung theo hướng dẫn của Pexels. [Điều khoản sử dụng thương mại](https://help.pexels.com/hc/en-us/articles/360042295214-Can-I-use-the-photos-and-videos-for-a-commercial-project)

DV2 được cắt từ ảnh 4:3 thành WebP 1200 × 800 px. Ảnh chụp mèo sinh hoạt trong nhà và chưa xác định địa điểm chụp. Các ảnh Pexels từng dùng trước đó được lưu để đối chiếu. [Ảnh trước của mraqieb](https://www.pexels.com/photo/white-and-black-cats-on-cat-tree-7330191/) · [Ảnh của Arina Krasnikova](https://www.pexels.com/photo/assorted-pet-cats-in-a-room-with-gray-carpet-7725995/) · [Ảnh của Rob Bach](https://www.pexels.com/photo/dog-sleeping-in-a-kennel-16267964/)

Bản DV2 cũ `trang-chu/phong-luu-tru-meo-stock.webp` được lưu để đối chiếu. Bản này là ảnh của Kjellnz, đã cắt sang 600 × 400 px và chuyển sang WebP theo CC BY-SA 4.0. [Ảnh gốc](https://commons.wikimedia.org/wiki/File:Inside_semi-communal_boarding_cattery.png) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

### QR quyên góp minh họa

- `images/logo/quyen-gop-demo-qr.png` được tạo một lần bằng [goQR API](https://goqr.me/api/doc/create-qr-code/) từ chuỗi công khai `PawNest Demo - Khong chuyen tien`. QR chỉ chứa văn bản, không có tài khoản nhận, liên kết hoặc dữ liệu giao dịch. Trang phục vụ ảnh local.
