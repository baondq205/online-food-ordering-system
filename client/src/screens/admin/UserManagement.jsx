import { useEffect, useMemo, useState } from "react";
import { Plus } from "@phosphor-icons/react";
import { Form } from "react-bootstrap";
import {
  AddButton,
  DataTable,
  PageHeader,
  StatusBadge,
  TablePagination,
} from "./AdminComponents";
import AdminFormModal from "../../components/admin/AdminFormModal";
import { authApis, ROLE_ENDPOINTS, USER_ENDPOINTS } from "../../configs/Apis";
import { users as initialUsers } from "./mockData";
import SelectFilter from "../../components/admin/SelectFilter";
import MySpinner from "../../components/MySpinner";
import SearchInput from "../../components/admin/SearchInput";
import FilterBar from "../../components/admin/FilterBar";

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
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);

  //======================================================
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState("null");
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  //=======================================================

  useEffect(() => {
    const loadRoles = async () => {
      try {
        const response = await authApis().get(ROLE_ENDPOINTS.BASE);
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
        const response = await authApis().get(USER_ENDPOINTS.BASE);
        const userDatas = response.data;
        setUsers(userDatas.data);
      } catch (error) {
        setLoading(false);
        if (error.response.data) {
          console.log(error.response.data.message);
        }
        console.log(error.response.status);
      } finally {
        setLoading(false);
      }
    };
    loadUsers();
  }, [search, selectedRole]);

  //==========================================================

  const rows = useMemo(() => {
    const normalizedSearch = search.toLowerCase();

    return users.filter((user) => {
      const matchesRole = !role || user.role === role;
      const searchableText =
        `${user.name} ${user.username} ${user.email} ${user.phone}`.toLowerCase();

      return matchesRole && searchableText.includes(normalizedSearch);
    });
  }, [role, search, users]);

  const handleReset = () => {
    setSearch("");
    setRole("");
  };

  const handleOpenCreate = () => {
    setSelectedUser({});
    setShowModal(true);
  };

  const handleOpenEdit = (user) => {
    setSelectedUser(user);
    setShowModal(true);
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
      name: "name",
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

  const handleCreate = async (values) => {
    try {
      const api = authApis();
      const response = await api.post(USER_ENDPOINTS.CREATE, {
        fullName: values.name,
        username: values.username,
        email: values.email,
        phone: values.phone,
        role: values.role,
        status: values.status,
      });

      const createdUser = response.data;
      setUsers((current) => [
        {
          id: createdUser.id ?? Date.now(),
          name: createdUser.fullName || values.name,
          username: createdUser.username,
          email: createdUser.email,
          phone: createdUser.phone,
          role: createdUser.role,
          joined: createdUser.createdAt
            ? new Date(createdUser.createdAt).toLocaleDateString("vi-VN")
            : new Date().toLocaleDateString("vi-VN"),
          status: createdUser.status || values.status,
        },
        ...current,
      ]);
      setShowModal(false);
    } catch (error) {
      console.error("Tạo user thất bại", error);
      alert("Không thể tạo người dùng mới. Vui lòng thử lại.");
    }
  };

  return (
    <div className="admin-page user-management">
      <PageHeader
        title="Quản lý người dùng"
        actions={<AddButton onClick={handleOpenCreate}>Tạo mới</AddButton>}
      />

      <FilterBar search={search} setSearch={setSearch} onReset={handleReset}>
        <SelectFilter
          value={selectedRole}
          onChange={setSelectedRole}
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
        />
        <TablePagination numbers={users.length} text={"người dùng"} />
      </section>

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
