import { useState, useMemo, useEffect } from "react";
import {
  FireIcon,
  StarIcon,
  ForkKnifeIcon,
} from "@phosphor-icons/react";
import {
  Button,
  Col,
  Container,
  Form,
  Image,
  Row,
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import Footer from "../../components/Footer";
import Header from "../../components/Header";
import heroImage from "../../assets/home-food-hero.jpg";
import "./Home.css";
import DishSection from "../../components/dish/DishSection";
import { authApis, DISH_ENDPOINTS } from "../../configs/Apis";






const ALL_MENU_DISHES = [
  {
    id: 301,
    name: "Cơm Sườn Nướng Mật Ong",
    category: "com",
    categoryLabel: "Cơm & Món Việt",
    restaurant: "Cơm Tấm Sài Gòn",
    price: 52000,
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 302,
    name: "Cơm Bò Xào Lúc Lắc",
    category: "com",
    categoryLabel: "Cơm & Món Việt",
    restaurant: "Bếp Nhà Mộc",
    price: 65000,
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 303,
    name: "Phở Bò Tái Nạm Đặc Biệt",
    category: "bun-pho",
    categoryLabel: "Bún & Phở",
    restaurant: "Phở Bốn Mùa",
    price: 58000,
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 304,
    name: "Bún Bò Huế Chả Cua",
    category: "bun-pho",
    categoryLabel: "Bún & Phở",
    restaurant: "Bún Bò O Cúc",
    price: 55000,
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 305,
    name: "Gà Giòn Sốt Phô Mai Tuyết",
    category: "fastfood",
    categoryLabel: "Gà Rán & Burger",
    restaurant: "Seoul Fried Chicken",
    price: 59000,
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 306,
    name: "Pizza Hải Sản Sốt Pesto",
    category: "pizza",
    categoryLabel: "Pizza & Ý",
    restaurant: "Pizza Napoli",
    price: 119000,
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 307,
    name: "Trà Xoài Macchiato Kem Cheese",
    category: "drinks",
    categoryLabel: "Trà Sữa & Cà Phê",
    restaurant: "KOI Thé",
    price: 45000,
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1558857563-b37cfb4421b9?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 308,
    name: "Cà Phê Muối Kem Béo Huế",
    category: "drinks",
    categoryLabel: "Trà Sữa & Cà Phê",
    restaurant: "Góc Cafe Phố",
    price: 29000,
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80",
  },
];


function Home() {
  const navigate = useNavigate();
  const [selectedTab, setSelectedTab] = useState("all");
  const [searchKeyword, setSearchKeyword] = useState("");

  const filteredMenuDishes = useMemo(() => {
    return ALL_MENU_DISHES.filter((dish) => {
      const matchCategory =
        selectedTab === "all" || dish.category === selectedTab;
      const matchSearch =
        !searchKeyword.trim() ||
        dish.name.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        dish.restaurant.toLowerCase().includes(searchKeyword.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [selectedTab, searchKeyword]);

  const [dealDishes, setDealDishes] = useState([]);
  const [bestSellerDishes, setBestSellerDishes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const DISHES_SECTIONS = [
    {
      title: "Đang giảm giá",
      subTitle: "hhhhh",
      id: "deals",
      icon: FireIcon,
      dishes: dealDishes,
    },
    {
      title: "Bán chạy nhất",
      subTitle: "hhhhh",
      id: "best-seller",
      icon: StarIcon,
      dishes: bestSellerDishes,
    },
  ];

  const loadDealDish = async () => {
    try {
      const response = await authApis.get(DISH_ENDPOINTS.GET_DISHES, {
        params: {
          isOpen: true,
          isDiscount: true,
          isAvailable: true,
          sortBy: "discountAmount",
          sortDir: "desc",
          page: 0,
          size: 4,
        },
      });

      setDealDishes(response?.data?.content);
    } catch (error) {
      console.error(error?.response?.data?.error);
    }
  };

  const loadBestSellerDishes = async () => {
    try {
      const response = await authApis.get(DISH_ENDPOINTS.GET_DISHES, {
        params: {
          isOpen: true,
          isAvailable: true,
          sortBy: "quantitySold",
          sortDir: "desc",
          page: 0,
          size: 4,
        },
      });
      setBestSellerDishes(response?.data?.content);
    } catch (error) {
      console.error(error?.response?.data?.error);
    }
  };

  useEffect(() => {
    loadDealDish();
    loadBestSellerDishes();
  }, []);

  return (
    <div className="home-page">
      <Header />

      <main>
        
        {DISHES_SECTIONS.map((dishSection) => (
          <DishSection
            title={dishSection.title}
            subTitle={dishSection.subTitle}
            sectionId={dishSection.id}
            icon={dishSection.icon}
            dishes={dishSection.dishes}
          />
        ))}
        
      </main>

      <Footer />
    </div>
  );
}

export default Home;
