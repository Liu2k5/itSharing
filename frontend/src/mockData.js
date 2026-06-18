// Mock Database and LocalStorage synchronization for ITSharing frontend

const INITIAL_DATA = {
  currentUser: {
    username: "minh_quan",
    fullName: "Nguyễn Minh Quân",
    avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
    bucket: 1200 // Points balance
  },
  
  // SURVEY
  surveys: [
    {
      id: 1,
      title: "Khảo sát ý kiến người dùng về ứng dụng AI học Tiếng Anh",
      target: "Học sinh, sinh viên đang tự học ngoại ngữ",
      time: 5,
      reward: 50,
      link: "https://docs.google.com/forms/d/e/1FAIpQLSfD-example1/viewform",
      author: "an_nguyen",
      responsesNeeded: 100,
      responsesCount: 64,
      createdAt: "2026-06-17T10:00:00Z",
      filledBy: ["user_test_1"]
    },
    {
      id: 2,
      title: "Nghiên cứu trải nghiệm công cụ Frontend UI Builder mới",
      target: "Frontend Developer có từ 1 năm kinh nghiệm trở lên",
      time: 8,
      reward: 120,
      link: "https://docs.google.com/forms/d/e/1FAIpQLSfD-example2/viewform",
      author: "hoang_lam",
      responsesNeeded: 50,
      responsesCount: 12,
      createdAt: "2026-06-18T08:30:00Z",
      filledBy: []
    }
  ],
  surveyProvisions: [
    {
      id: 1,
      title: "Cung cấp panel 500+ sinh viên CNTT làm khảo sát học thuật",
      description: "Nhóm chúng mình có network 500+ sinh viên ngành công nghệ, sẵn sàng tham gia làm khảo sát chất lượng, cam kết phản hồi có tâm, không spam.",
      pointsCost: 300,
      author: "clb_tin_hoc",
      rating: 4.9,
      responsesLimit: 500,
      applicantsCount: 4
    },
    {
      id: 2,
      title: "Nhận thiết kế & phân tích biểu đồ kết quả khảo sát chuyên nghiệp",
      description: "Cung cấp dịch vụ lên bộ câu hỏi khảo sát chuẩn khoa học hành vi và xuất báo cáo phân tích trực quan từ dữ liệu thu thập được.",
      pointsCost: 150,
      author: "thao_vy",
      rating: 4.7,
      responsesLimit: 50,
      applicantsCount: 2
    }
  ],

  // RESOURCE
  resourceProvisions: [
    {
      id: 1,
      title: "500+ Dữ liệu hành vi click chuột trên Landing Page e-commerce",
      size: "1.2 MB",
      format: "JSON",
      author: "thao_vy",
      downloads: 42,
      pointsCost: 100,
      description: "Tập dữ liệu ghi lại tọa độ click chuột, thời gian cuộn trang và tỷ lệ chuyển đổi nút mua hàng của 500 session người dùng thực tế.",
      categories: ["UX/UI", "E-commerce", "Analytics"]
    },
    {
      id: 2,
      title: "Khảo sát lương & Tech Stack của 2000+ Lập trình viên Việt Nam (2025)",
      size: "4.5 MB",
      format: "CSV",
      author: "it_insights",
      downloads: 156,
      pointsCost: 200,
      description: "Dữ liệu khảo sát chi tiết về thu nhập, ngôn ngữ lập trình chính, framework sử dụng và các chế độ phúc lợi được mong đợi tại thị trường VN.",
      categories: ["Career", "Survey Data", "Tech Stack"]
    }
  ],
  resourceRequests: [
    {
      id: 1,
      title: "Cần file JSON thông tin giả lập 10,000 người dùng Việt Nam",
      target: "Họ tên tiếng Việt tự nhiên, số điện thoại VN (+84), email và địa chỉ ngẫu nhiên.",
      pointsReward: 150,
      applicants: 5,
      status: "Open",
      author: "duy_khanh",
      description: "Phục vụ cho việc test tải database và tối ưu hóa câu lệnh query. Dữ liệu cần phân bố địa lý hợp lý và có cấu trúc sạch sẽ."
    },
    {
      id: 2,
      title: "Xin log lỗi HTTP 5xx của ứng dụng Spring Boot chạy môi trường production",
      target: "File log thô đã được xóa thông tin bảo mật (PII/IP/Password)",
      pointsReward: 300,
      applicants: 2,
      status: "Open",
      author: "tuan_nguyen",
      description: "Mình đang làm đồ án về nhận diện bất thường trong log hệ thống bằng học máy, cần các mẫu log HTTP 5xx thực tế của dự án Spring Boot."
    }
  ],

  // SUPPORT
  supportRequests: [
    {
      id: 1,
      title: "Sửa lỗi lặp vô hạn (Infinite Render) khi sử dụng useEffect trong React",
      description: "Mình đang làm chức năng fetch dữ liệu phân trang, nhưng khi chuyển page thì bị gọi API liên tục không dừng. Cần tìm dev hỗ trợ debug qua TeamViewer gấp.",
      budget: 300,
      duration: "1 ngày",
      techStack: ["React", "useEffect", "API integration"],
      author: "minh_tri",
      status: "Open",
      applicants: 2,
      appliedUsers: []
    },
    {
      id: 2,
      title: "Cấu hình Docker Compose cho ứng dụng Node.js & Postgres",
      description: "Cần viết file Dockerfile cho Node.js app và file docker-compose.yml kết nối database Postgres, cấu hình volume lưu trữ dữ liệu. Yêu cầu chạy được dưới local.",
      budget: 500,
      duration: "2 ngày",
      techStack: ["Docker", "Docker Compose", "PostgreSQL", "Node.js"],
      author: "ngoc_anh",
      status: "Open",
      applicants: 4,
      appliedUsers: []
    }
  ],
  supportProvisions: [
    {
      id: 1,
      name: "Trần Anh Tuấn",
      role: "Senior Frontend Engineer",
      skills: ["React", "TypeScript", "Performance Tuning"],
      bio: "Hỗ trợ debug, tối ưu hiệu năng render React và fix các bug CSS/Layout khó nhằn. Phục vụ nhiệt tình, giải quyết triệt để vấn đề.",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
      rating: 4.9,
      pointsCost: 400, // Cost per support task
      gigsCompleted: 24
    },
    {
      id: 2,
      name: "Lê Thị Mỹ Linh",
      role: "UI/UX Developer & CSS Specialist",
      skills: ["HTML/CSS", "Tailwind CSS", "Web Animation"],
      bio: "Nhận sửa lỗi responsive giao diện trên mọi thiết bị di động, tối ưu hóa các hiệu ứng CSS Animation/Sass.",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
      rating: 4.8,
      pointsCost: 300,
      gigsCompleted: 15
    }
  ],

  // CONSULTING
  consultingRequests: [
    {
      id: 1,
      title: "Cần tư vấn kiến trúc Database cho hệ thống E-commerce 1 triệu sản phẩm",
      description: "Chúng tôi đang xây dựng hệ thống thương mại điện tử lớn và phân vân giữa việc sử dụng PostgreSQL thuần hay kết hợp Elasticsearch để tối ưu hóa tìm kiếm sản phẩm. Cần tư vấn từ chuyên gia.",
      pointsReward: 500,
      author: "tuan_nguyen",
      status: "Open",
      applicants: 3
    },
    {
      id: 2,
      title: "Tư vấn lộ trình (Roadmap) từ Frontend Developer lên Solution Architect",
      description: "Mình có 4 năm kinh nghiệm làm React. Muốn định hướng tương lai lên làm thiết kế kiến trúc hệ thống lớn nhưng chưa biết cần học thêm những mảng backend/cloud nào.",
      pointsReward: 250,
      author: "hoang_lam",
      status: "Open",
      applicants: 1
    }
  ],
  consultingProvisions: [
    {
      id: 1,
      name: "Nguyễn Lâm Sơn",
      role: "System Architect & Cloud Specialist",
      skills: ["AWS", "Microservices", "System Design", "PostgreSQL"],
      bio: "Cung cấp các buổi tư vấn 1-1 về thiết kế hệ thống chịu tải cao, di chuyển dữ liệu lên Cloud và tối ưu hóa chi phí vận hành.",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
      rating: 4.9,
      pointsCost: 600, // points per consulting session
      gigsCompleted: 19
    },
    {
      id: 2,
      name: "Trần Anh Tuấn",
      role: "Senior Frontend Lead",
      skills: ["Next.js App Router", "Design Pattern", "Monorepo"],
      bio: "Tư vấn kiến trúc dự án frontend lớn, cấu trúc Monorepo, tối ưu hóa quy trình CI/CD và thiết lập tiêu chuẩn code trong team.",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
      rating: 4.8,
      pointsCost: 500,
      gigsCompleted: 31
    }
  ],

  // COLLABORATION
  collaborationRequests: [
    {
      id: 1,
      title: "Tìm đồng đội cùng phát triển dự án Startup AI Smart Home",
      description: "Dự án đã có bản Prototype phần cứng và app di động cơ bản. Cần tìm thêm 1 bạn Backend dev cứng cáp (Node.js/Python) tham gia cùng xây dựng API và tích hợp mô hình AI học máy.",
      pointsReward: 800, // points to commit / reward for milestones
      author: "quoc_bao",
      status: "Open",
      applicants: 3,
      appliedUsers: []
    },
    {
      id: 2,
      title: "Tìm UI/UX Designer cộng tác làm side-project website tin tức ITSharing",
      description: "Mình đang code dở trang web ITSharing mới và rất cần 1 designer thiết kế lại giao diện cho thân thiện hơn. Collab cùng chia điểm thưởng hoặc hỗ trợ lẫn nhau.",
      pointsReward: 400,
      author: "minh_quan",
      status: "Open",
      applicants: 1,
      appliedUsers: []
    }
  ],
  collaborationProvisions: [
    {
      id: 1,
      name: "Phạm Minh Thảo",
      role: "Product UI/UX Designer",
      skills: ["Figma", "Design System", "Prototyping"],
      bio: "Sẵn sàng collab làm các dự án phi lợi nhuận hoặc side-project thú vị. Đam mê thiết kế các giao diện tối giản, hiện đại và thân thiện với lập trình viên.",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
      rating: 4.7,
      pointsCost: 200, // Points minimum commitment
      gigsCompleted: 8
    },
    {
      id: 2,
      name: "Nguyễn Văn Nam",
      role: "Fullstack Developer (React & NestJS)",
      skills: ["React", "NestJS", "TypeScript", "Tailwind CSS"],
      bio: "Tìm kiếm các dự án mã nguồn mở hoặc startup tiềm năng để cùng collab phát triển sản phẩm. Cam kết cống hiến 10-15h mỗi tuần.",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
      rating: 4.9,
      pointsCost: 300,
      gigsCompleted: 12
    }
  ],

  notifications: [
    {
      id: 1,
      title: "Đăng ký khảo sát thành công",
      text: "Khảo sát 'Đánh giá mức độ hài lòng về dịch vụ Cloud Hosting' đã được duyệt. Bạn nhận được +80 điểm thưởng.",
      time: "1 giờ trước",
      read: false
    },
    {
      id: 2,
      title: "Bài đăng được upvote",
      text: "Bài chia sẻ 'Bộ UI Kit cực xịn' của bạn đã đạt 45 lượt thích.",
      time: "2 giờ trước",
      read: true
    }
  ]
};

// Retrieve store from localStorage or write initial if empty
export const loadDatabase = () => {
  const data = localStorage.getItem("it_sharing_db");
  if (!data) {
    saveDatabase(INITIAL_DATA);
    return INITIAL_DATA;
  }
  try {
    const parsed = JSON.parse(data);
    // Ensure new tables exist
    let updated = false;
    for (const key of Object.keys(INITIAL_DATA)) {
      if (parsed[key] === undefined) {
        parsed[key] = INITIAL_DATA[key];
        updated = true;
      }
    }
    if (updated) {
      saveDatabase(parsed);
    }
    return parsed;
  } catch (e) {
    console.error("Error parsing local database, resetting...", e);
    saveDatabase(INITIAL_DATA);
    return INITIAL_DATA;
  }
};

export const saveDatabase = (data) => {
  localStorage.setItem("it_sharing_db", JSON.stringify(data));
};
