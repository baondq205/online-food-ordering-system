import { useEffect, useMemo, useState } from "react";
import { Plus } from "@phosphor-icons/react";
import { Form } from "react-bootstrap";
import { AddButton, PageHeader, StatusBadge } from "./AdminComponents";
import AdminFormModal from "../../components/admin/AdminFormModal";
import { authApis, ROLE_ENDPOINTS, USER_ENDPOINTS } from "../../configs/Apis";
import { users as initialUsers } from "./mockData";
import SelectFilter from "../../components/admin/SelectFilter";
import MySpinner from "../../components/MySpinner";
import SearchInput from "../../components/admin/SearchInput";
import FilterBar from "../../components/admin/FilterBar";
import { useToast } from "../../contexts/ToastContext";
import DataTable from "../../components/admin/DataTable";
import AdminPagination from "./AdminPagination";
import DetailDrawer from "../../components/admin/DetailDrawer";
import FormField from "../../components/admin/FormField";

const ROLE_LABELS = {
  ADMIN: "Quản trị viên",
  CUSTOMER: "Khách hàng",
  MERCHANT: "Chủ nhà hàng",
  SHIPPER: "Giao hàng",
};

const USER_COLUMNS = [
  { key: "id", label: "ID" },
  { key: "fullName", label: "Họ và tên" },
  { key: "username", label: "Tên đăng nhập" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Số điện thoại" },
  {
    key: "roles",
    label: "Vai trò",
    render: (roles) =>
      roles.length > 0
        ? roles.map((role) => ROLE_LABELS[role] || role).join(", ")
        : "Chưa có quyền",
  },
];

function UserManagement() {
  const [role, setRole] = useState("");

  const [showModal, setShowModal] = useState(false);

  //======================================================
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const showToast = useToast();
  const [selectedUser, setSelectedUser] = useState(null);
  //=======================================================

  useEffect(() => {
    const loadRoles = async () => {
      try {
        const response = await authApis.get(ROLE_ENDPOINTS.BASE);
        const formattedRoles = response.data.data.map((role) => {
          const roleLabel = ROLE_LABELS[role.roleName] || role.roleName;
          return {
            id: role.id,
            name: roleLabel,
          };
        });
        setRoles(formattedRoles);
      } catch (error) {
        if (error.response) {
          console.log(error.response.status);
        }
      } finally {
      }
    };
    loadRoles();
  }, []);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        setLoading(true);
        setCurrentPage(0);
        const response = await authApis.get(USER_ENDPOINTS.BASE, {
          params: {
            fullName: search,
            roleId: selectedRoleId,
            page: currentPage,
          },
        });
        console.log(response);
        console.log(response.data);
        console.log("response.data.data",response.data.data);
        const pageData = response.data;
        
        setUsers(pageData.content);

        setTotalPages(pageData.totalPages);
      } catch (error) {
        setLoading(false);
      } finally {
        console.log(users);
        setLoading(false);
      }
    };
    const timer = setTimeout(() => {
      loadUsers();
    }, 500);

    return () => {
      clearTimeout(timer);
    };
  }, [search, selectedRoleId, currentPage]);

  const handleCreate = async (newUser) => {
    try {
      setLoading(true);

      const response = await authApis.post(USER_ENDPOINTS.CREATE, {
        fullName: newUser.fullName,
        username: newUser.username,
        password: "Abc123",
        email: newUser.email,
        phone: newUser.phone,
      });

      if (response.status === 201 || response.data.success === true) {
        showToast("Tạo người dùng thành công", "success", "Thông báo");
      }
    } catch {
    } finally {
      setLoading(false);
      setShowModal(false);
    }
  };

  const handleDelete = async (user) => {
    try {
      const response = await authApis.delete(USER_ENDPOINTS.DELETE(user.id));
      showToast(
        `Xóa tài khoản ${user.fullName} thành công`,
        "success",
        "Thông báo",
      );
      setUsers((prevUsers) => prevUsers.filter((u) => u.id !== user.id));
    } catch {
      showToast("Xóa tài khoản thất bại", "danger", "Lỗi");
    } finally {
    }
  };

  //==========================================================

  const handleReset = () => {
    setSearch("");
    setRole("");
  };

  const handleOpenCreate = () => {
    setSelectedUser({});
    setShowModal(true);
  };

  const handleOpenEdit = (user) => {
    console.log(user);
    setSelectedUser(user);
  };

  const handleSubmit = (values) => {
    if (values.id) {
      setUsers((current) =>
        current.map((user) =>
          user.id === values.id ? { ...user, ...values } : user,
        ),
      );
    } else {
      const nextId = Date.now();
      setUsers((current) => [
        {
          id: nextId,
          joined: new Date().toLocaleDateString("vi-VN"),
          status: "Hoạt động",
          ...values,
        },
        ...current,
      ]);
    }
    setShowModal(false);
  };

  const formFields = [
    { name: "id", type: "hidden" },
    {
      name: "fullName",
      label: "Họ tên",
      placeholder: "Nhập họ tên",
      required: true,
    },
    {
      name: "username",
      label: "Tên đăng nhập",
      placeholder: "Nhập tên đăng nhập",
      required: true,
    },
    {
      name: "email",
      label: "Email",
      type: "email",
      placeholder: "example@mail.com",
      required: true,
    },
    {
      name: "phone",
      label: "Số điện thoại",
      placeholder: "Nhập số điện thoại",
      required: true,
    },
    {
      name: "role",
      label: "Vai trò",
      type: "select",
      required: true,
      options: ["Khách hàng", "Chủ nhà hàng", "Giao hàng"],
      placeholder: "Chọn vai trò",
    },
    {
      name: "status",
      label: "Trạng thái",
      type: "select",
      required: true,
      options: ["Hoạt động", "Tạm khóa", "Chờ xác nhận"],
      placeholder: "Chọn trạng thái",
    },
  ];

  return (
    <div className="admin-page user-management">
      <PageHeader
        title="Quản lý người dùng"
        actions={<AddButton onClick={handleOpenCreate}>Tạo mới</AddButton>}
      />

      <FilterBar search={search} setSearch={setSearch} onReset={handleReset}>
        <SelectFilter
          value={selectedRoleId}
          onChange={setSelectedRoleId}
          placeholder={"Mọi vai trò"}
          options={roles}
        />
      </FilterBar>

      <section className="table-panel" aria-label="Danh sách người dùng">
        {loading && <MySpinner />}
        <DataTable
          columns={USER_COLUMNS}
          rows={users}
          onView={handleOpenEdit}
          onDelete={handleDelete}
        />
        <AdminPagination
          numbers={users.length}
          text={"người dùng"}
          limit={10}
          onPageChange={(newPage) => setCurrentPage(newPage)}
        />
      </section>

      <DetailDrawer
        show={Boolean(selectedUser)}
        onHide={() => setSelectedUser(null)}
        title={`Thông tin ${selectedUser?.fullName ?? ""}`}
      >
        <FormField
          fields={formFields}
          initialValues={selectedUser || {}}
        ></FormField>
      </DetailDrawer>

      <AdminFormModal
        show={showModal}
        onHide={() => setShowModal(false)}
        title={selectedUser?.id ? "Chỉnh sửa người dùng" : "Tạo mới người dùng"}
        fields={formFields}
        initialValues={selectedUser || {}}
        onSubmit={(values) => {
          if (values.id) {
            handleSubmit(values);
          } else {
            handleCreate(values);
          }
        }}
        submitLabel={selectedUser?.id ? "Lưu thay đổi" : "Tạo"}
      />
    </div>
  );
}

export default UserManagement;
