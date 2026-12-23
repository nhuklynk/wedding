/**
 * ============================================================
 *  FILE CẤU HÌNH THIỆP CƯỚI — chỉ cần sửa file này
 * ============================================================
 *  Tất cả nội dung trên thiệp (tên, ngày, địa điểm, ảnh, tài khoản
 *  mừng cưới...) đều lấy từ đây. Dữ liệu bên dưới là DỮ LIỆU MẪU.
 *
 *  Ảnh: bỏ vào thư mục /public/gallery rồi sửa đường dẫn trong `gallery`.
 *  Nhạc: bỏ file nhạc (mp3/wav) vào /public (hoặc sửa `music.src`).
 *  Link riêng cho khách: https://ten-mien-cua-ban/?to=Anh+Minh
 */

export type Person = {
  /** Tên hiển thị lớn trên thiệp */
  name: string;
  /** Chữ cái in trên con dấu sáp */
  initial: string;
  fullName: string;
  /** Thứ bậc trong gia đình: "Trưởng nam", "Thứ nữ", "Út nam"... */
  role: string;
  father: string;
  mother: string;
  /** Để trống "" thì không hiển thị */
  address: string;
};

export type WeddingEvent = {
  title: string;
  /** "Nhà trai" | "Nhà gái" | tuỳ ý */
  host: string;
  /** Giờ địa phương, định dạng ISO: YYYY-MM-DDTHH:mm */
  start: string;
  /** Thời lượng (phút) — dùng cho nút "Thêm vào lịch" */
  durationMinutes: number;
  /** Ngày âm lịch (tuỳ chọn) */
  lunar?: string;
  venue: string;
  address: string;
  /** Link Google Maps — mở trên điện thoại */
  mapUrl: string;
  /** Từ khoá hiển thị trên bản đồ nhúng (tuỳ chọn). Để trống thì dùng `address`.
   *  Mẹo: dùng tên địa điểm hoặc toạ độ "21.0285,105.8542" để ghim chính xác. */
  mapQuery?: string;
};

export type GiftAccount = {
  label: string;
  /** Mã ngân hàng VietQR: VCB, TCB, MB, ACB, BIDV, ICB (VietinBank), VPB, TPB... */
  bankId: string;
  bankName: string;
  accountNo: string;
  accountName: string;
};

export const wedding = {
  /**
   * Địa chỉ web chính thức (vd "https://bang-vi.vercel.app" hoặc tên miền riêng).
   * Dùng cho ảnh xem trước khi chia sẻ link. Để trống: trên Vercel tự lấy tên miền production.
   */
  siteUrl: "",

  groom: {
    name: "Quang Bằng",
    initial: "B",
    fullName: "Nguyễn Quang Bằng",
    role: "Trưởng nam",
    father: "Ông Nguyễn Quang Chưởng",
    mother: "Bà Nguyễn Thị Bảy",
    address: "Thôn Ngô Xá - Thanh Lê, Triệu Cơ, Quảng Trị",
  } satisfies Person,

  bride: {
    name: "Tường Vi",
    initial: "V",
    fullName: "Nguyễn Thị Tường Vi",
    role: "Thứ nữ",
    father: "Ông Nguyễn Văn Tiển",
    mother: "Bà Nguyễn Thị Thu",
    address: "Xã Điện Bàn Tây, Đà Nẵng",
  } satisfies Person,

  /** Ngày giờ chính (dùng cho đồng hồ đếm ngược & lịch) */
  date: "2027-01-09T11:30",
  /** Ngày âm lịch — nhớ tra lại cho đúng */
  lunarDate: "Tức ngày 02 tháng 12 năm Bính Ngọ",

  /** Câu mở đầu thiệp */
  invitationText:
    "Trân trọng kính mời bạn đến chung vui cùng gia đình chúng tôi trong ngày trọng đại",
  quote:
    "Hôn nhân không phải là tìm thấy người hoàn hảo, mà là học cách yêu một người không hoàn hảo một cách hoàn hảo.",

  events: [
    {
      title: "Tiệc Cưới",
      host: "Hai họ",
      start: "2027-01-09T10:30",
      durationMinutes: 150,
      lunar: "02/12 Bính Ngọ",
      venue: "Nhà Hàng Tiệc Cưới Điện Phước", // tên nhà hàng / tư gia (để trống thì ẩn)
      address: "Hợp tác xã Điện Phước, Điện Bàn Tây, Đà Nẵng",
      mapUrl:
        "https://www.google.com/maps/search/?api=1&query=15.8785394,108.2057807",
      mapQuery: "15.8785394,108.2057807",
    },
  ] as WeddingEvent[],

  story: [
    {
      date: "09.2020",
      title: "Lần đầu gặp gỡ",
      text: "Một buổi chiều mưa ở thư viện, hai người cùng với tay lấy một cuốn sách.",
    },
    {
      date: "02.2021",
      title: "Hẹn hò",
      text: "Ly cà phê đầu tiên kéo dài đến tận lúc quán đóng cửa.",
    },
    {
      date: "12.2025",
      title: "Lời cầu hôn",
      text: "Bên bờ biển Đà Nẵng, anh hỏi — và em nói “Có”.",
    },
    {
      date: "01.2027",
      title: "Về chung một nhà",
      text: "Và câu chuyện của chúng mình chính thức bắt đầu chương mới.",
    },
  ],

  /**
   * Ảnh cô dâu chú rể ở màn hình phong bì (nền phía sau).
   * Chép ảnh vào /public (vd /public/cover.jpg) rồi sửa `src`. Để "" thì không dùng ảnh.
   * `focus`: phần ảnh được giữ khi cắt cho vừa màn hình ("center", "top", "50% 30%"...)
   */
  cover: {
    src: "/cover.jpg",
    focus: "center 30%",
  },

  /**
   * Ảnh nền trang đầu (Save the Date). Nên dùng ảnh ngang cho máy tính.
   * `fade`: độ phủ lớp màu giấy lên ảnh để chữ dễ đọc (0 = ảnh rõ nét, 1 = che hết ảnh). Để src "" thì không dùng ảnh.
   */
  heroBackground: {
    src: "/hero.jpg",
    /** Ảnh dọc cho điện thoại */
    srcMobile: "/hero-mobile.jpg",
    focus: "center 30%",
    fade: 0.55,
  },

  /** Ảnh cưới — thay bằng ảnh thật trong /public/gallery */
  gallery: [
    "/gallery/1.jpg",
    "/gallery/2.jpg",
    "/gallery/3.jpg",
    "/gallery/4.jpg",
    "/gallery/5.jpg",
    "/gallery/6.jpg",
    "/gallery/7.jpg",
    "/gallery/8.jpg",
    "/gallery/9.jpg",
    "/gallery/10.jpg",
  ],

  gifts: [
    {
      label: "Mừng cưới chú rể",
      bankId: "VCB",
      bankName: "Vietcombank",
      accountNo: "0123456789",
      accountName: "QUANG BANG",
    },
    {
      label: "Mừng cưới cô dâu",
      bankId: "TCB",
      bankName: "Techcombank",
      accountNo: "9876543210",
      accountName: "TUONG VI",
    },
  ] satisfies GiftAccount[],

  rsvp: {
    /**
     * URL Google Apps Script (Web App) để lưu xác nhận vào Google Sheets.
     * Để trống "" thì form vẫn chạy nhưng chỉ lưu trên máy khách.
     * Hướng dẫn tạo: xem README.md
     */
    endpoint: "",
    deadline: "2026-12-31",
  },

  music: {
    /**
     * Nhạc từ YouTube: dán mã video (phần sau "youtu.be/" hoặc "v=").
     * Nhạc được phát qua trình phát YouTube ẩn. Để "" thì dùng file `src` bên dưới.
     */
    youtube: "XqgyD0yadH0",
    /** Giây bắt đầu phát trong video (bỏ qua đoạn dạo đầu nếu muốn) */
    youtubeStart: 0,
    /** File nhạc trong /public — dùng khi không có youtube hoặc video không phát được. */
    src: "/music.wav",
  },

  /** Màu chủ đạo */
  theme: {
    paper: "#fbf7f1",
    ink: "#3b2f2a",
    accent: "#8c2f39",
    gold: "#b8945a",
  },
};

export type Wedding = typeof wedding;
