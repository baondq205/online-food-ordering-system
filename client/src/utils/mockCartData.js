export const MOCK_CARTS = [
  {
    id: 101,
    restaurantName: "Bếp Cơm Tấm Sài Gòn",
    restaurant: {
      id: 1,
      name: "Bếp Cơm Tấm Sài Gòn",
      address: "128 Nguyễn Đình Chiểu, Phường Võ Thị Sáu, Quận 3, TP.HCM",
      rating: 4.9,
    },
    deliveryDistance: 1.8,
    deliveryFee: 15000,
    deliveryAddress: "Tòa nhà Bitexco, 02 Hải Triều, Bến Nghé, Quận 1, TP.HCM",
    cartItems: [
      {
        id: 1001,
        quantity: 2,
        dish: {
          id: 11,
          name: "Cơm Tấm Sườn Bì Chả Đặc Biệt",
          description: "Sườn nướng mật ong mềm mọng, bì thính giòn, chả trứng hấp thơm béo",
          price: 55000,
          imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
        },
      },
      {
        id: 1002,
        quantity: 1,
        dish: {
          id: 12,
          name: "Canh Khổ Qua Nhồi Thịt",
          description: "Nước dùng hầm xương thanh ngọt, thịt nạc dăm băm nhuyễn đậm đà",
          price: 25000,
          imageUrl: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=600&q=80",
        },
      },
      {
        id: 1003,
        quantity: 2,
        dish: {
          id: 13,
          name: "Trà Tắc Mật Ong Khổng Lồ",
          description: "Trà lài ủ lạnh kết hợp tắc tươi ép và mật ong hoa rừng nguyên chất",
          price: 18000,
          imageUrl: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80",
        },
      },
    ],
    totalPrice: 171000,
  },
  {
    id: 102,
    restaurantName: "Phở Bò Gia Truyền Bát Đàn",
    restaurant: {
      id: 2,
      name: "Phở Bò Gia Truyền Bát Đàn",
      address: "49 Bát Đàn - Chi nhánh 18 Pasteur, Bến Nghé, Quận 1, TP.HCM",
      rating: 4.8,
    },
    deliveryDistance: 3.2,
    deliveryFee: 22000,
    deliveryAddress: "Tòa nhà Bitexco, 02 Hải Triều, Bến Nghé, Quận 1, TP.HCM",
    cartItems: [
      {
        id: 2001,
        quantity: 1,
        dish: {
          id: 21,
          name: "Phở Bò Tái Nạm Gầu Bắp",
          description: "Bò tơ tươi mềm ngọt nước, nước hầm xương 24h chuẩn vị Hà Nội phố cổ",
          price: 65000,
          imageUrl: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=600&q=80",
        },
      },
      {
        id: 2002,
        quantity: 2,
        dish: {
          id: 22,
          name: "Quẩy Giòn Hà Nội (3 chiếc/phần)",
          description: "Quẩy bột tươi rán giòn rụm, thơm ngon ăn kèm nước dùng phở nóng",
          price: 10000,
          imageUrl: "https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80",
        },
      },
      {
        id: 2003,
        quantity: 2,
        dish: {
          id: 23,
          name: "Trứng Chần Nước Dùng Phở",
          description: "Trứng gà ta lòng đào béo ngậy chần trong nước lèo sôi sùng sục",
          price: 8000,
          imageUrl: "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=600&q=80",
        },
      },
    ],
    totalPrice: 101000,
  },
  {
    id: 103,
    restaurantName: "Burger House & The Alley Sài Gòn",
    restaurant: {
      id: 3,
      name: "Burger House & The Alley Sài Gòn",
      address: "68 Lê Lợi, Phường Bến Nghé, Quận 1, TP.HCM",
      rating: 4.9,
    },
    deliveryDistance: 2.4,
    deliveryFee: 18000,
    deliveryAddress: "Tòa nhà Bitexco, 02 Hải Triều, Bến Nghé, Quận 1, TP.HCM",
    cartItems: [
      {
        id: 3001,
        quantity: 2,
        dish: {
          id: 31,
          name: "Burger Bò Phô Mai Nướng BBQ",
          description: "Thịt bò Úc xay nướng than hoa, sốt phô mai cheddar kép béo ngậy",
          price: 48000,
          imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
        },
      },
      {
        id: 3002,
        quantity: 1,
        dish: {
          id: 32,
          name: "Trà Sữa Trân Châu Đường Đen Size L",
          description: "Sữa tươi Đà Lạt thanh trùng, trân châu tươi nấu đường đen thủ công 4h",
          price: 45000,
          imageUrl: "https://images.unsplash.com/photo-1558857563-b37cfb4632c0?auto=format&fit=crop&w=600&q=80",
        },
      },
    ],
    totalPrice: 141000,
  },
];
