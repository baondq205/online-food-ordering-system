import { useEffect, useState } from "react";
import { Container, Image } from "react-bootstrap";
import { useParams } from "react-router-dom";
import { authApis, DISH_ENDPOINTS } from "../../configs/Apis";
import "./DishDetail.css";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

function DishDetail() {
  const { id } = useParams();
  const [dish, setDish] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const loadDish = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const response = await authApis.get(DISH_ENDPOINTS.DISH(id));
        setDish(response?.data);
      } catch (err) {
        console.error(err?.response?.data?.error);
      } finally {
        setIsLoading(false);
      }
    };

    loadDish();
  }, [id]);

  return (
    <>
      <Header />
      <Container>
        <div className="d-flex py-5">
          <div className="img">
            <Image
              src={dish.imageUrl}
              alt={dish.name}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
          <div className="mx-4">
            <h5>{dish.name}</h5>
            <p>{dish?.description || "mô tả món ăn" }</p>
            <p>{dish.price}</p>
          </div>
        </div>
      </Container>
      <Footer />
    </>
  );
}
export default DishDetail;
