const benefits = [
  { title: 'Tìm đúng điều đang cần', description: 'Khám phá theo chủ đề hoặc tìm kiếm bằng từ khóa để thu hẹp lựa chọn.', icon: 'M12 3 3 7.5l9 4.5 9-4.5L12 3ZM6 10v6c3 3 9 3 12 0v-6M21 8v7' },
  { title: 'Hiểu trước khi mở', description: 'Đọc mô tả và thông tin tài liệu để biết nội dung có phù hợp với mục tiêu của bạn không.', icon: 'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z' },
  { title: 'Chia sẻ để cùng tiến bộ', description: 'Gửi tài liệu bạn có quyền chia sẻ, ghi rõ tác giả và nguồn để cùng xây dựng thư viện.', icon: 'M5 3h10l4 4v14H5V3ZM14 3v5h5M8 12h8M8 16h6' },
  { title: 'Giữ lại điều hữu ích', description: 'Lưu những tài liệu bạn muốn đọc tiếp và quay lại khi cần ôn tập.', icon: 'M6 3h12v18l-6-4-6 4V3Z' },
];

export default function Introduction() {
  return (
    <section className="introduction" id="gioi-thieu" aria-labelledby="introduction-title">
      <div className="introduction-inner">
        <p className="eyebrow">VỀ LEARNSPACE</p>
        <div className="introduction-heading">
          <div>
            <h2 id="introduction-title">Học theo cách<br /><span>dễ bắt đầu hơn.</span></h2>
          </div>
          <div className="introduction-summary">
            <p>Bạn không cần biết hết mọi thứ ngay từ đầu. Chỉ cần tìm đúng nội dung và dành thời gian cho từng bước nhỏ.</p>
          </div>
        </div>

        <div className="introduction-benefits">
          {benefits.map((benefit) => (
            <article className="introduction-benefit" key={benefit.title}>
              <span className="introduction-icon" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d={benefit.icon} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
              <h3>{benefit.title}</h3>
              <p>{benefit.description}</p>
            </article>
          ))}
        </div>

      </div>
    </section>
  );
}
