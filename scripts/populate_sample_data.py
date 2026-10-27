#!/usr/bin/env python3
"""
Tạo dữ liệu mẫu cho ITSharing (itsharing.io.vn):
  1. 50 tài khoản MEMBER — đăng ký qua API rồi KÍCH HOẠT bằng tài khoản admin.
  2. 12 bài diễn đàn — nội dung hướng dẫn / giải đáp thắc mắc về cách diễn đàn hoạt động.
  3. 12 giao dịch (Trade) — qua luồng: đăng bài giao dịch → moderator duyệt → thành viên ứng tuyển.

Cách chạy:
    python3 scripts/populate_sample_data.py [--base-url URL]

LƯU Ý:
  - Tài khoản admin (SYSTEM_USERNAME / SYSTEM_PASSWORD) và moderator demo được đọc từ
    mã nguồn backend (UserService.init). Cần chúng để kích hoạt tài khoản và duyệt bài.
  - Email mẫu dùng domain dành riêng @example.com nên không gửi tới ai thật.
"""

import argparse
import json
import random
import sys
import time
import unicodedata
import urllib.error
import urllib.request

DEFAULT_BASE_URL = "https://www.itsharing.io.vn"
DEFAULT_PASSWORD = "ItSharing@123"
BANK_BIN = "970436"  # Vietcombank

# ─────────────────────────── Dữ liệu tên ───────────────────────────
SURNAMES = ["Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Vũ", "Đặng", "Bùi", "Đỗ", "Ngô", "Dương", "Lý", "Đinh", "Phan"]
MIDDLES = ["Văn", "Thị", "Minh", "Quốc", "Ngọc", "Thanh", "Hữu", "Xuân", "Kim", "Gia", "Đức", "Hồng"]
GIVENS = ["An", "Bích", "Cường", "Dung", "Em", "Hà", "Huy", "Lan", "Mai", "Nam", "Oanh", "Phúc",
          "Quân", "Thảo", "Trang", "Tú", "Việt", "Yến", "Sơn", "Linh", "Khánh", "Long", "Nga", "Phương",
          "Quý", "Sang", "Tâm", "Uyên", "Vinh", "Xuân", "Bảo", "Chi", "Duy", "Giang", "Hân", "Kiên"]


def slugify(fullname):
    normalized = unicodedata.normalize("NFD", fullname)
    normalized = "".join(
        "d" if c in ("đ", "Đ") else c
        for c in normalized
        if unicodedata.category(c) != "Mn"
    )
    return "".join(c.lower() for c in normalized if c.isalpha())


def random_name(rng):
    return f"{rng.choice(SURNAMES)} {rng.choice(MIDDLES)} {rng.choice(GIVENS)}"


# ─────────────────────────── HTTP helpers ───────────────────────────
def request(base_url, method, path, body=None, token=None, timeout=30):
    url = base_url.rstrip("/") + path
    data = json.dumps(body).encode("utf-8") if body is not None else None
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = "Bearer " + token
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8")
            return resp.status, (json.loads(raw) if raw else None)
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8", errors="replace")
        try:
            return e.code, json.loads(raw)
        except json.JSONDecodeError:
            return e.code, {"error": raw}
    except urllib.error.URLError as e:
        return None, {"error": f"không kết nối được: {e.reason}"}


def jitter(rng, low=0.2, high=0.6):
    time.sleep(rng.uniform(low, high))


def error_text(body):
    if not isinstance(body, dict):
        return str(body)
    return body.get("error") or body.get("message") or json.dumps(body, ensure_ascii=False)[:200]


# ─────────────────────────── Nội dung diễn đàn ───────────────────────────
FORUM_POSTS = [
    ("Diễn đàn ITSharing hoạt động như thế nào?",
     "Diễn đàn là nơi các thành viên trao đổi kiến thức, chia sẻ kinh nghiệm và đặt câu hỏi cho cộng đồng. "
     "Mỗi bài viết được gắn vào một hoặc nhiều chuyên mục như Kĩ thuật phần mềm, Trí tuệ nhân tạo, An toàn thông tin... "
     "Sau khi đăng, bài viết sẽ được kiểm duyệt trước khi hiển thị công khai để đảm bảo chất lượng nội dung.",
     [1]),
    ("Hướng dẫn đăng bài mới trên diễn đàn",
     "Để đăng bài, bạn bấm vào nút tạo bài viết, chọn chuyên mục phù hợp, nhập tiêu đề và nội dung rồi bấm gửi. "
     "Lưu ý: gói Free cho phép đăng tối đa 10 bài mỗi tháng, các gói Bạc và Vàng có hạn mức cao hơn và được duyệt tự động.",
     [1, 5]),
    ("Vì sao bài viết của tôi ở trạng thái 'chờ duyệt'?",
     "Với tài khoản gói Free, mọi bài viết mới đều cần Moderator hoặc Admin duyệt trước khi hiển thị công khai. "
     "Thời gian duyệt thường trong ngày. Thành viên gói Bạc/Vàng và nhân viên hệ thống sẽ được duyệt tự động.",
     [3]),
    ("Cách tìm kiếm bài viết trên diễn đàn",
     "Bạn có thể dùng ô tìm kiếm ở đầu trang diễn đàn để lọc theo từ khóa trong tiêu đề hoặc nội dung bài viết. "
     "Danh sách bài viết được sắp xếp theo thời gian đăng mới nhất trước, giúp bạn dễ dàng theo dõi nội dung mới.",
     [1]),
    ("Hướng dẫn bình luận và trả lời thắc mắc",
     "Trong mỗi bài viết bạn có thể để lại bình luận để đặt câu hỏi hoặc chia sẻ quan điểm. "
     "Bình luận có thể gắn thêm tài nguyên (ảnh, tệp) nếu cần. Hãy giữ bình luận lịch sự và đúng chủ đề bài viết.",
     [4]),
    ("Quy định cộng đồng khi tham gia diễn đàn",
     "Mọi thành viên cần tôn trọng người khác, không spam, không đăng nội dung vi phạm pháp luật. "
     "Bài viết vi phạm có thể bị từ chối duyệt hoặc bị báo cáo bởi thành viên khác để đội ngũ kiểm duyệt xử lý.",
     [3]),
    ("Tài khoản mới cần làm gì để tham gia diễn đàn?",
     "Sau khi đăng ký, bạn cần xác thực email để kích hoạt tài khoản. Khi đã đăng nhập, bạn có thể đọc tất cả bài viết "
     "công khai, bình luận và tự đăng bài mới. Nếu chưa xác thực email, hãy kiểm tra hộp thư đến để tìm liên kết kích hoạt.",
     [2]),
    ("Hạn mức đăng bài diễn đàn theo từng gói",
     "Gói Free: 10 bài/tháng và bài viết cần chờ duyệt. Gói Bạc: 50 bài/tháng, gói Vàng: 200 bài/tháng, "
     "cả hai đều được duyệt tự động. Hết hạn mức trong tháng, bạn có thể nâng cấp gói hoặc chờ sang tháng tiếp theo.",
     [5]),
    ("Ai là người duyệt bài trên diễn đàn?",
     "Bài viết do Moderator hoặc Admin duyệt. Họ kiểm tra nội dung có phù hợp chuyên mục và đúng quy định hay không. "
     "Nếu bài bị từ chối, bạn sẽ nhận được thông báo để chỉnh sửa và đăng lại cho phù hợp.",
     [1]),
    ("Cách gắn hình ảnh hoặc tài liệu vào bài viết",
     "Khi soạn bài hoặc bình luận, bạn có thể đính kèm tệp (ảnh, tài liệu) để minh họa. "
     "Dung lượng tệp tối đa tùy theo gói: Free 500 MB/tệp, Bạc 4 GB, Vàng 10 GB. Tổng dung lượng lưu trữ cũng tính theo gói.",
     [4]),
    ("Làm sao để báo cáo bài viết vi phạm?",
     "Nếu thấy bài viết vi phạm quy định, bạn có thể dùng chức năng báo cáo. "
     "Đội ngũ kiểm duyệt sẽ xem xét và áp dụng biện pháp xử lý phù hợp, bảo vệ môi trường thảo luận lành mạnh.",
     [3]),
    ("Câu hỏi thường gặp về diễn đàn",
     "Hỏi: Tôi có thể sửa bài sau khi đăng không? Đáp: Bạn nên kiểm tra kỹ trước khi gửi; nếu cần hỗ trợ hãy liên hệ đội ngũ. "
     "Hỏi: Tại sao bài không hiển thị ngay? Đáp: Bài cần được duyệt trước khi công khai. "
     "Hỏi: Tôi quên mật khẩu thì sao? Đáp: Dùng chức năng 'Quên mật khẩu' để nhận liên kết đặt lại qua email.",
     [2, 5]),
]

# ─────────────────────────── Nội dung giao dịch ───────────────────────────
# (postType, tradeType, title, content, price, applicationLimit)
TRADE_POSTS = [
    ("REQUEST", "SURVEY", "Cần người điền khảo sát trải nghiệm học lập trình",
     "Mình đang làm khảo sát về thói quen học lập trình của sinh viên. Cần người điền form (khoảng 10 phút) và chia sẻ cảm nhận.",
     150000, 5),
    ("REQUEST", "SUPPORT", "Cần hỗ trợ cài đặt môi trường Java trên Ubuntu",
     "Mình đang gặp lỗi khi cài JDK 21 và cấu hình Maven trên Ubuntu. Cần bạn hỗ trợ qua màn hình chia sẻ trong khoảng 1 giờ.",
     200000, 3),
    ("REQUEST", "RESOURCE", "Tìm tài liệu học Spring Boot cho người mới",
     "Mình cần bộ tài liệu Spring Boot (PDF/video) từ cơ bản đến REST API, kèm bài tập thực hành.",
     100000, 5),
    ("REQUEST", "CONSULTATION", "Tư vấn chọn framework cho dự án web bán hàng",
     "Dự án nhỏ bán hàng online, mình phân vân giữa Spring Boot và Node.js. Cần tư vấn kiến trúc phù hợp.",
     250000, 3),
    ("REQUEST", "TESTING", "Cần người test ứng dụng di động trước khi ra mắt",
     "App quản lý chi tiêu sắp ra mắt, cần người test trên Android/iOS và báo cáo lỗi chi tiết.",
     180000, 6),
    ("REQUEST", "COLLABORATION", "Tìm cộng sự làm đồ án tốt nghiệp về AI",
     "Mình cần một bạn cùng làm đồ án nhận diện khuôn mặt bằng Python. Ưu tiên bạn có kinh nghiệm OpenCV/PyTorch.",
     300000, 3),
    ("OFFER", "SURVEY", "Nhận thiết kế và triển khai khảo sát online",
     "Mình nhận tạo form khảo sát online chuyên nghiệp và tổng hợp kết quả thống kê cho dự án của bạn.",
     350000, 8),
    ("OFFER", "SUPPORT", "Hỗ trợ sửa lỗi code Python/JavaScript từ xa",
     "Mình có 4 năm kinh nghiệm, nhận hỗ trợ debug và sửa lỗi code Python/JS theo giờ, trả lời nhanh trong ngày.",
     220000, 5),
    ("OFFER", "RESOURCE", "Chia sẻ khóa học lập trình web full-stack",
     "Mình chia sẻ bộ khóa học HTML/CSS/JS + React + Node.js có bài tập và mã nguồn kèm theo.",
     160000, 10),
    ("OFFER", "CONSULTATION", "Tư vấn bảo mật cho website cá nhân",
     "Mình nhận tư vấn bảo mật web cơ bản: HTTPS, chống SQL Injection, quản lý mật khẩu và sao lưu dữ liệu.",
     280000, 4),
    ("OFFER", "TESTING", "Nhận kiểm thử phần mềm theo yêu cầu",
     "Mình nhận viết test case và kiểm thử chức năng/API cho ứng dụng web, kèm báo cáo kết quả rõ ràng.",
     190000, 6),
    ("OFFER", "COLLABORATION", "Designer tìm team làm dự án giao diện",
     "Mình là UI/UX Designer, tìm team để tham gia dự án thiết kế giao diện app/web, có thể làm part-time.",
     250000, 5),
]


def main():
    parser = argparse.ArgumentParser(description="Tạo dữ liệu mẫu cho ITSharing")
    parser.add_argument("--base-url", default=DEFAULT_BASE_URL)
    args = parser.parse_args()
    base = args.base_url
    rng = random.Random()

    # ── 0. Lấy token admin + moderator ──
    admin = get_admin_token(base)
    mod = get_moderator_token(base)
    print(f"[AUTH] admin={admin is not None}, moderator={mod is not None}")

    # ── 1. 50 tài khoản member đã kích hoạt ──
    users = []  # list of (username, fullname, token)
    for _ in range(50):
        fullname = random_name(rng)
        username = slugify(fullname) + f"{rng.randint(1, 99):02d}"
        email = f"{username}@example.com"
        acc = f"{rng.randint(10**9, 10**10 - 1)}"

        status, body = request(base, "POST", "/api/auth/register", {
            "username": username,
            "password": DEFAULT_PASSWORD,
            "fullname": fullname,
            "email": email,
            "bankBin": BANK_BIN,
            "bankAccountNumber": acc,
        })
        if status != 200:
            print(f"[FAIL] register {username}: {status} {error_text(body)}")
            continue
        jitter(rng)

        # Kích hoạt bằng admin
        st2, _ = request(base, "PUT", f"/api/user-management/enable/{username}", token=admin)
        if st2 not in (200, 204):
            print(f"[FAIL] enable {username}: {st2}")
            continue
        jitter(rng)

        # Xác nhận đã kích hoạt bằng cách đăng nhập
        st3, b3 = request(base, "POST", "/api/auth/login", {
            "username": username, "password": DEFAULT_PASSWORD,
        })
        token = b3.get("token") if isinstance(b3, dict) else None
        if st3 != 200 or not token:
            print(f"[FAIL] login {username}: {st3} {error_text(b3)}")
            continue
        users.append((username, fullname, token))
        print(f"[OK] member {username:22s} {fullname}")
        jitter(rng)

    print(f"\n=== Đã kích hoạt {len(users)}/50 tài khoản member ===")

    # ── 2. Bài diễn đàn ──
    forum_ok = 0
    for i, (title, content, cats) in enumerate(FORUM_POSTS):
        if i >= len(users):
            break
        username, _fullname, token = users[i]
        st, body = request(base, "POST", "/api/forum", {
            "title": title, "content": content, "categoryIds": cats,
        }, token=token)
        if st != 200 or not isinstance(body, dict) or not body.get("id"):
            print(f"[FAIL] forum post '{title[:30]}' ({username}): {st} {error_text(body)}")
            continue
        post_id = body["id"]
        # Duyệt bài bằng admin
        st2, _ = request(base, "POST", f"/api/forum/{post_id}/approve", token=admin)
        if st2 != 200:
            print(f"[FAIL] approve forum #{post_id}: {st2}")
            continue
        forum_ok += 1
        print(f"[OK] forum #{post_id} '{title[:40]}' ({username})")
        jitter(rng)
    print(f"\n=== Đã tạo + duyệt {forum_ok}/{len(FORUM_POSTS)} bài diễn đàn ===")

    # ── 3. Giao dịch ──
    offset = len(FORUM_POSTS)
    trade_ok = 0
    for i, (post_type, trade_type, title, content, price, limit) in enumerate(TRADE_POSTS):
        owner_idx = offset + i * 2
        applicant_idx = offset + i * 2 + 1
        if applicant_idx >= len(users):
            print(f"[SKIP] không đủ user cho giao dịch #{i + 1}")
            break
        owner_name, _o_full, owner_token = users[owner_idx]
        applicant_name, _a_full, applicant_token = users[applicant_idx]

        # Chủ bài đăng tạo bài giao dịch (API trả về DTO đầu vào, KHÔNG kèm id)
        st, body = request(base, "POST", "/api/trade-post", {
            "postType": post_type,
            "tradeType": trade_type,
            "title": title,
            "content": content,
            "price": price,
            "applicationLimit": limit,
        }, token=owner_token)
        if st != 200:
            print(f"[FAIL] trade post '{title[:30]}' ({owner_name}): {st} {error_text(body)}")
            continue
        jitter(rng)

        # Lấy id bài vừa tạo (mới nhất của chủ bài đăng theo loại giao dịch)
        st_my, my_posts = request(base, "GET", f"/api/trade-post/my/{trade_type}", token=owner_token)
        post_id = None
        if st_my == 200 and isinstance(my_posts, list) and my_posts:
            post_id = my_posts[0].get("id")
        if not post_id:
            print(f"[FAIL] không lấy được id bài giao dịch '{title[:30]}' ({owner_name})")
            continue

        # Moderator duyệt bài giao dịch
        st2, _ = request(base, "POST", f"/api/trade-post/approve/{post_id}", token=mod)
        if st2 != 200:
            print(f"[FAIL] approve trade post #{post_id}: {st2}")
            continue
        jitter(rng)

        # Người khác ứng tuyển → hệ thống tạo giao dịch (Trade)
        st3, b3 = request(base, "POST", f"/api/application/{post_id}/0", {
            "price": price,
        }, token=applicant_token)
        if st3 not in (200, 204):
            print(f"[FAIL] application on #{post_id} ({applicant_name}): {st3} {error_text(b3)}")
            continue
        trade_ok += 1
        print(f"[OK] trade trên bài #{post_id} '{title[:30]}' — {owner_name} ↔ {applicant_name}")
        jitter(rng)

    print(f"\n=== Đã tạo {trade_ok}/{len(TRADE_POSTS)} giao dịch ===")

    print("\n=== TỔNG KẾT ===")
    print(f"Tài khoản member kích hoạt: {len(users)}/50")
    print(f"Bài diễn đàn: {forum_ok}/{len(FORUM_POSTS)}")
    print(f"Giao dịch: {trade_ok}/{len(TRADE_POSTS)}")
    if len(users) < 50 or forum_ok < len(FORUM_POSTS) or trade_ok < len(TRADE_POSTS):
        sys.exit(1)


def get_admin_token(base):
    # Đọc thông tin admin từ tệp .env ở thư mục gốc repo (do người dùng sở hữu)
    import os
    env_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env")
    sys_user, sys_pass = None, None
    if os.path.exists(env_path):
        with open(env_path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line.startswith("SYSTEM_USERNAME="):
                    sys_user = line.split("=", 1)[1].strip()
                elif line.startswith("SYSTEM_PASSWORD="):
                    sys_pass = line.split("=", 1)[1].strip()
    if not sys_user or not sys_pass:
        print("Không tìm thấy SYSTEM_USERNAME/SYSTEM_PASSWORD trong .env")
        return None
    st, body = request(base, "POST", "/api/auth/login", {
        "username": sys_user, "password": sys_pass,
    })
    return body.get("token") if st == 200 and isinstance(body, dict) else None


def get_moderator_token(base):
    # Tài khoản moderator demo được seed trong UserService.init()
    st, body = request(base, "POST", "/api/auth/login", {
        "username": "moderator", "password": "moderator@2048",
    })
    return body.get("token") if st == 200 and isinstance(body, dict) else None


if __name__ == "__main__":
    main()
