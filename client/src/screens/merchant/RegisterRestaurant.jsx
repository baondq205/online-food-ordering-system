import FormField from "../../components/admin/FormField";
import { authApis, RESTAURANT_ENDPOINTS } from "../../configs/Apis";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { useMyUser } from "../../contexts/MyUserContext";

const REGISTER_FORM = [
  {
    name: "cccd",
    label: "Căn cước công dân",
    placeholder: "Nhập số CCCD của bạn",
    required: true,
  },
  {
    name: "name",
    label: "Tên quán ăn",
    placeholder: "Nhập tên quán của bạn",
    required: true,
  },
  {
    name: "address",
    label: "Địa chỉ",
    type: "address-suggest",
    placeholder: "Nhập địa chỉ quán để tìm kiếm gợi ý...",
    required: true,
  },
];

function RegisterRestaurant() {
  const { user } = useMyUser();

  const handleRegister = async (formValues) => {
    if (!user || !user.id) {
      alert("Vui lòng đăng nhập trước khi đăng ký thông tin kinh doanh!");
      return;
    }

    if (!formValues.latitude || !formValues.longitude) {
      alert(
        "Vui lòng chọn một địa chỉ cụ thể từ danh sách gợi ý để có tọa độ quán!",
      );
      return;
    }
    try {
      const payload = {
        owner: {
          id: user.id,
          cccd: formValues.cccd?.trim(),
        },
        name: formValues.name?.trim(),
        address: formValues.address?.trim(),
        latitude: formValues.latitude,
        longitude: formValues.longitude,
      };
      await authApis.post(RESTAURANT_ENDPOINTS.CREATE, payload);
      alert("Đăng ký quán thành công! Vui lòng chờ phê duyệt.");
    } catch (error) {
      console.error("Lỗi khi đăng ký:", error);
      alert(error.customMessage || "Đã xảy ra lỗi khi đăng ký!");
    }
  };

  return (
    <>
      <Header />
      <div className="container py-4" style={{ maxWidth: "650px" }}>
        <div className="card shadow-sm border-0 p-4">
          <h2 className="mb-4 text-center fw-bold text-primary">
            ĐĂNG KÝ THÔNG TIN KINH DOANH
          </h2>
          <FormField
            fields={REGISTER_FORM}
            isCreate={true}
            onSubmit={handleRegister}
          />
        </div>
      </div>
      <Footer />
    </>
  );
};

export default RegisterRestaurant;
