#!/usr/bin/env python3
"""
Tạo thêm dữ liệu mẫu cho ITSharing (itsharing.io.vn):
  1. Tài khoản người dùng (đăng ký + kích hoạt) — số lượng qua --accounts.
  2. Phản hồi (bình luận) cho các bài diễn đàn ngẫu nhiên — số lượng qua --comments.
  3. Giao dịch cho các bài đăng giao dịch ngẫu nhiên — số lượng qua --trades.

Cách chạy:
    python3 scripts/add_interactions.py [--base-url URL] [--accounts N] [--comments N] [--trades N]
"""

import argparse
import importlib.util
import os
import random
import sys
import time

# Nạp lại các hàm trợ giúp từ populate_sample_data.py (cùng thư mục)
_HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location("populate_sample_data", os.path.join(_HERE, "populate_sample_data.py"))
_pop = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_pop)

DEFAULT_BASE_URL = "https://www.itsharing.io.vn"
PASSWORD = "ItSharing@123"
BANK_BIN = "970436"

# Loại giao dịch có luồng nghiệp vụ (bỏ TESTING — chưa có cấu hình luồng)
TRADE_TYPES = ["SURVEY", "RESOURCE", "SUPPORT", "CONSULTATION", "COLLABORATION"]
POST_TYPES = ["REQUEST", "OFFER"]

COMMENTS = [
    "Cảm ơn bạn đã chia sẻ, bài viết rất hữu ích cho người mới tham gia!",
    "Mình cũng từng thắc mắc y hệt, giờ đã hiểu rõ hơn rồi. Chúc diễn đàn ngày càng phát triển.",
    "Nội dung dễ hiểu, mình sẽ áp dụng thử ngay. Cảm ơn tác giả nhiều!",
    "Bài viết rất chi tiết và đúng trọng tâm, mong bạn ra thêm nhiều bài như này.",
]


def request(base, method, path, body=None, token=None):
    return _pop.request(base, method, path, body=body, token=token)


def error_text(body):
    return _pop.error_text(body)


def get_admin_token(base):
    return _pop.get_admin_token(base)


def create_member(base, admin, rng):
    """Đăng ký + kích hoạt + đăng nhập, trả về (username, token) hoặc None."""
    fullname = _pop.random_name(rng)
    username = _pop.slugify(fullname) + f"{rng.randint(1, 99):02d}"
    email = f"{username}@example.com"
    acc = f"{rng.randint(10**9, 10**10 - 1)}"

    st, body = request(base, "POST", "/api/auth/register", {
        "username": username,
        "password": PASSWORD,
        "fullname": fullname,
        "email": email,
        "bankBin": BANK_BIN,
        "bankAccountNumber": acc,
    })
    if st != 200:
        print(f"[FAIL] register {username}: {st} {error_text(body)}")
        return None
    time.sleep(rng.uniform(0.2, 0.5))

    st2, _ = request(base, "PUT", f"/api/user-management/enable/{username}", token=admin)
    if st2 not in (200, 204):
        print(f"[FAIL] enable {username}: {st2}")
        return None
    time.sleep(rng.uniform(0.2, 0.5))

    st3, b3 = request(base, "POST", "/api/auth/login", {"username": username, "password": PASSWORD})
    token = b3.get("token") if isinstance(b3, dict) else None
    if st3 != 200 or not token:
        print(f"[FAIL] login {username}: {st3} {error_text(b3)}")
        return None
    print(f"[OK] member {username:24s} {fullname}")
    return username, token


def collect_trade_posts(base, token):
    """Gom các bài giao dịch đã duyệt, chưa đóng, còn lượt tương tác."""
    posts = {}
    for pt in POST_TYPES:
        for tt in TRADE_TYPES:
            st, body = request(base, "GET", f"/api/trade-post/{pt}/{tt}?size=50&page=0", token=token)
            if st != 200 or not isinstance(body, dict):
                continue
            for p in body.get("content", []) or []:
                pid = p.get("id")
                if pid is None:
                    continue
                if p.get("closed") is True:
                    continue
                posts[pid] = p
    return list(posts.values())


def main():
    parser = argparse.ArgumentParser(description="Tạo thêm dữ liệu mẫu cho ITSharing")
    parser.add_argument("--base-url", default=DEFAULT_BASE_URL)
    parser.add_argument("--accounts", type=int, default=10)
    parser.add_argument("--comments", type=int, default=2)
    parser.add_argument("--trades", type=int, default=2)
    args = parser.parse_args()
    base = args.base_url
    rng = random.Random()

    admin = get_admin_token(base)
    if not admin:
        print("Không có token admin — dừng.")
        sys.exit(1)
    print(f"[AUTH] admin={admin is not None}")

    # ── 1. Tạo tài khoản ──
    members = []
    for _ in range(args.accounts):
        m = create_member(base, admin, rng)
        if m:
            members.append(m)
        time.sleep(rng.uniform(0.3, 0.7))
    print(f"\n=== Tài khoản mới: {len(members)}/{args.accounts} ===")

    if not members:
        print("Không tạo được tài khoản nào — dừng.")
        sys.exit(1)

    # ── 2. Phản hồi cho bài diễn đàn ngẫu nhiên ──
    st, forum = request(base, "GET", "/api/forum")
    forum_ids = [p.get("id") for p in (forum if isinstance(forum, list) else []) if p.get("id")]
    comment_ok = 0
    if forum_ids:
        chosen = rng.sample(forum_ids, min(args.comments, len(forum_ids)))
        for i, pid in enumerate(chosen):
            username, token = members[i % len(members)]
            content = rng.choice(COMMENTS)
            st2, b2 = request(base, "POST", f"/api/forum/{pid}/comment", {"content": content}, token=token)
            if st2 != 200 or not isinstance(b2, dict) or not b2.get("id"):
                print(f"[FAIL] comment trên forum #{pid} ({username}): {st2} {error_text(b2)}")
            else:
                comment_ok += 1
                print(f"[OK] comment #{b2['id']} trên forum #{pid} — {username}")
            time.sleep(rng.uniform(0.3, 0.6))
    else:
        print("[SKIP] không có bài diễn đàn nào để bình luận")
    print(f"\n=== Phản hồi: {comment_ok}/{args.comments} ===")

    # ── 3. Giao dịch cho bài đăng giao dịch ngẫu nhiên ──
    posts = collect_trade_posts(base, members[0][1])
    trade_ok = 0
    if posts:
        rng.shuffle(posts)
        used_post_ids = set()
        member_idx = 0
        attempts = 0
        max_attempts = max(len(posts) * 2, 8)
        while trade_ok < args.trades and member_idx < len(members) and attempts <= max_attempts:
            username, token = members[member_idx % len(members)]
            member_idx += 1
            # Chỉ chọn bài KHÔNG phải của chính user này và user này CÒN ĐƯỢC tương tác
            candidates = []
            for p in posts:
                pid = p.get("id")
                if pid in used_post_ids or p.get("username") == username:
                    continue
                pt = p.get("postType")
                tt = p.get("tradeType")
                need = "SEND_EVIDENCE" if (pt == "REQUEST" and tt == "SURVEY") else "SEND_APPLICATION"
                s_act, acts = request(base, "GET", f"/api/trade-post/{pid}/available-actions", token=token)
                if s_act == 200 and isinstance(acts, list) and need in acts:
                    candidates.append(p)
            if not candidates:
                attempts += 1
                continue
            post = rng.choice(candidates)
            pid = post.get("id")
            pt = post.get("postType")
            tt = post.get("tradeType")
            price = post.get("price") or 100000

            if pt == "REQUEST" and tt == "SURVEY":
                st3, b3 = request(base, "POST", f"/api/evidence/{pid}/0",
                                  {"description": "Mình đã hoàn thành khảo sát và gửi kết quả chi tiết."},
                                  token=token)
            else:
                st3, b3 = request(base, "POST", f"/api/application/{pid}/0", {"price": price}, token=token)

            if st3 not in (200, 204):
                print(f"[FAIL] tương tác trên bài #{pid} ({username}): {st3} {error_text(b3)}")
                attempts += 1
                continue
            used_post_ids.add(pid)
            trade_ok += 1
            action = "evidence" if (pt == "REQUEST" and tt == "SURVEY") else "application"
            print(f"[OK] trade trên bài #{pid} '{post.get('title','')[:40]}' ({pt}/{tt}) — {username} [{action}]")
            time.sleep(rng.uniform(0.3, 0.6))
    else:
        print("[SKIP] không có bài giao dịch nào để tương tác")
    print(f"\n=== Giao dịch: {trade_ok}/{args.trades} ===")

    print("\n=== TỔNG KẾT ===")
    print(f"Tài khoản mới: {len(members)}/{args.accounts}")
    print(f"Phản hồi diễn đàn: {comment_ok}/{args.comments}")
    print(f"Giao dịch: {trade_ok}/{args.trades}")
    if len(members) < args.accounts or comment_ok < args.comments or trade_ok < args.trades:
        sys.exit(1)


if __name__ == "__main__":
    main()
