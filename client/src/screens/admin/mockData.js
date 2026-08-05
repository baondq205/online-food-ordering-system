export const orders = [
  { id: 'BF240805-1842', customer: 'Nguyễn Minh Anh', phone: '0986 241 875', restaurant: 'Bếp Nhà Mộc', total: 286000, payment: 'Ví BUFU', status: 'Đang giao', created: '14:32, 05/08/2026' },
  { id: 'BF240805-1839', customer: 'Trần Thu Hà', phone: '0912 883 406', restaurant: 'Cơm Tấm Sài Gòn 68', total: 147000, payment: 'Tiền mặt', status: 'Đang chuẩn bị', created: '14:25, 05/08/2026' },
  { id: 'BF240805-1836', customer: 'Phạm Quốc Huy', phone: '0377 529 118', restaurant: 'Phở Bốn Mùa', total: 218000, payment: 'VNPay', status: 'Chờ xác nhận', created: '14:18, 05/08/2026' },
  { id: 'BF240805-1827', customer: 'Lê Ngọc Mai', phone: '0904 716 225', restaurant: 'Gà Rán Seoul', total: 359000, payment: 'Thẻ quốc tế', status: 'Hoàn thành', created: '13:56, 05/08/2026' },
  { id: 'BF240805-1814', customer: 'Đỗ Hoàng Nam', phone: '0868 305 927', restaurant: 'Bún Chả Hàng Mành', total: 172000, payment: 'Ví BUFU', status: 'Đã hủy', created: '13:41, 05/08/2026' },
  { id: 'BF240805-1809', customer: 'Vũ Khánh Linh', phone: '0936 419 502', restaurant: 'Bếp Nhà Mộc', total: 421000, payment: 'VNPay', status: 'Chờ giao hàng', created: '13:34, 05/08/2026' },
]

export const restaurants = [
  { id: 1, name: 'Bếp Nhà Mộc', owner: 'Nguyễn Quang Minh', address: 'Cầu Giấy, Hà Nội', dishes: 42, orders: 1284, revenue: 186420000, status: 'Đang hoạt động' },
  { id: 2, name: 'Cơm Tấm Sài Gòn 68', owner: 'Lâm Mỹ Duyên', address: 'Đống Đa, Hà Nội', dishes: 28, orders: 947, revenue: 127860000, status: 'Đang hoạt động' },
  { id: 3, name: 'Tiệm Bánh An Nhiên', owner: 'Hoàng Thùy Trang', address: 'Hai Bà Trưng, Hà Nội', dishes: 19, orders: 0, revenue: 0, status: 'Chờ duyệt' },
  { id: 4, name: 'Gà Rán Seoul', owner: 'Trịnh Văn Đức', address: 'Nam Từ Liêm, Hà Nội', dishes: 35, orders: 612, revenue: 98470000, status: 'Tạm khóa' },
]

export const users = [
  { id: 1, name: 'Nguyễn Minh Anh', username: 'minhanh.ng', email: 'minhanh@gmail.com', phone: '0986 241 875', role: 'Khách hàng', joined: '18/07/2026', status: 'Hoạt động' },
  { id: 2, name: 'Trần Hải Long', username: 'hailong92', email: 'long.tran@gmail.com', phone: '0918 327 441', role: 'Chủ nhà hàng', joined: '12/06/2026', status: 'Hoạt động' },
  { id: 3, name: 'Lê Ngọc Mai', username: 'ngocmai.le', email: 'mai.le@outlook.com', phone: '0904 716 225', role: 'Khách hàng', joined: '02/05/2026', status: 'Tạm khóa' },
]

export const shippers = [
  { id: 1, name: 'Trần Đức Mạnh', phone: '0977 218 406', area: 'Cầu Giấy', verified: 'Đã xác minh', work: 'Đang giao', delivered: 846, income: 18450000, rating: '4,9' },
  { id: 2, name: 'Nguyễn Văn Tài', phone: '0388 562 114', area: 'Đống Đa', verified: 'Đã xác minh', work: 'Sẵn sàng', delivered: 621, income: 13960000, rating: '4,8' },
  { id: 3, name: 'Phạm Anh Khoa', phone: '0866 190 338', area: 'Hai Bà Trưng', verified: 'Chờ duyệt', work: 'Chưa hoạt động', delivered: 0, income: 0, rating: 'Chưa có' },
]

export const formatVND = value => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)
