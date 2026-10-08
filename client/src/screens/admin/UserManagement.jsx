import { useCallback, useEffect, useMemo, useState } from "react";
import { AddButton, PageHeader } from "./AdminComponents";
import { authApis, ROLE_ENDPOINTS, USER_ENDPOINTS } from "../../configs/Apis";
import SelectFilter from "../../components/admin/SelectFilter";
import MySpinner from "../../components/MySpinner";
import FilterBar from "../../components/admin/FilterBar";
import { useToast } from "../../contexts/ToastContext";
import DataTable from "../../components/admin/DataTable";
import DetailDrawer from "../../components/admin/DetailDrawer";
import FormField from "../../components/admin/FormField";
import { validateUserData } from "../../utils/userValidation";
import { useConfirm } from "../../contexts/ConfirmContext";
import Pagination from "../../components/Pagination";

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
  {
    key: "createdAt",
    label: "Thời gian tạo",
    render: (createdAt) => createdAt.toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }),
  }
];

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const showToast = useToast();
  const confirm = useConfirm();
  const [selectedUser, setSelectedUser] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [sortConfig] = useState({
    sortBy: "id",
    sortDir: "asc",
  });

  useEffect(() => {
    const loadRoles = async () => {
      setLoading(true);
      try {
        const response = await authApis.get(ROLE_ENDPOINTS.BASE);
        const formattedRoles = response.data.map((role) => {
          const roleLabel = ROLE_LABELS[role.roleName] || role.roleName;
          return {
            id: role.id,
            name: roleLabel,
            roleName: role.roleName,
          };
        });
        setRoles(formattedRoles);
      } catch (error) {
        if (error.response) {
          console.log(error.response.status);
        }
      } finally {
        setLoading(false);
      }
    };
    loadRoles();
  }, []);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await authApis.get(USER_ENDPOINTS.BASE, {
        params: {
          fullName: search,
          roleId: selectedRoleId,
          page: currentPage - 1,
          ...sortConfig,
          size: 10,
        },
      });
      const pageData = response.data;
      setUsers(pageData.content);
      setTotalPages(pageData.totalPages);
    } catch (error) {
      console.error("Lỗi tải danh sách người dùng:", error);
    } finally {
      setLoading(false);
    }
  }, [search, selectedRoleId, currentPage, sortConfig]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadUsers();
    }, 500);

    return () => {
      clearTimeout(timer);
    };
  }, [loadUsers]);

  const handleCreate = async (newUser) => {
    try {
      setLoading(true);

      const response = await authApis.post(USER_ENDPOINTS.CREATE, {
        fullName: newUser.fullName,
        username: newUser.username,
        password: newUser.password || "Abc123",
        email: newUser.email,
        phone: newUser.phone,
        roleIds: newUser.roleIds || [],
      });

      if (response.status === 201 || response.data.success === true) {
        showToast("Tạo người dùng thành công", "success", "Thông báo");
        loadUsers();
        setSelectedUser(null);
      }
    } catch (error) {
      showToast(error.response?.data?.error || "Tạo người dùng thất bại", "danger", "Lỗi");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (values) => {
    try {
      setLoading(true);
      const payload = {
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
      };

      const previousRoleIds = new Set(selectedUser?.roleIds || []);
      const nextRoleIds = new Set(values.roleIds || []);
      const roleIdsToAdd = [...nextRoleIds].filter(
        (roleId) => !previousRoleIds.has(roleId),
      );
      const roleIdsToRemove = [...previousRoleIds].filter(
        (roleId) => !nextRoleIds.has(roleId),
      );

      await authApis.put(
        USER_ENDPOINTS.UPDATE(values.id),
        payload,
      );

      if (roleIdsToAdd.length > 0) {
        await authApis.post(USER_ENDPOINTS.SET_ROLE(values.id), roleIdsToAdd);
      }

      if (roleIdsToRemove.length > 0) {
        await authApis.delete(USER_ENDPOINTS.REMOVE_ROLE(values.id), {
          data: roleIdsToRemove,
        });
      }

      await loadUsers();
      showToast("Cập nhật người dùng thành công", "success", "Thông báo");
      setSelectedUser(null);
    } catch (error) {
      console.error(error);
      showToast(
        error?.customMessage ||
          error.response?.data?.error ||
          "Cập nhật người dùng thất bại",
        "danger",
        "Lỗi",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (user) => {
    const isConfirmed = await confirm({
      title: "Xác nhận xóa tài khoản",
      message: `Bạn có chắc chắn muốn xóa tài khoản "${user.fullName}" không?`,
      confirmText: "Xóa",
      cancelText: "Hủy",
      variant: "danger",
    });

    if (!isConfirmed) return;

    try {
      await authApis.delete(USER_ENDPOINTS.DELETE(user.id));
      showToast(
        `Xóa tài khoản ${user.fullName} thành công`,
        "success",
        "Thông báo",
      );
      setUsers((prevUsers) => prevUsers.filter((u) => u.id !== user.id));
    } catch {
      showToast("Xóa tài khoản thất bại", "danger", "Lỗi");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setFormErrors({});
    setSelectedUser({ password: "Abc123", roleIds: [] });
  };

  const handleOpenEdit = (user) => {
    setFormErrors({});
    const userRoleIds = roles
      .filter(
        (r) =>
          user.roles?.includes(r.roleName) || user.roles?.includes(r.name),
      )
      .map((r) => r.id);
    setSelectedUser({ ...user, roleIds: userRoleIds });
  };


  const handleReset = () => {
    setSearch("");
    setSelectedRoleId("");
    setCurrentPage(1);
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleRoleFilterChange = (value) => {
    setSelectedRoleId(value);
    setCurrentPage(1);
  };

  const userInfoFields = useMemo(() => {
    const fields = [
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
    ];

    if (selectedUser && !selectedUser.id) {
      fields.push({
        name: "password",
        label: "Mật khẩu",
        type: "text",
        disabled: true,
        help: "Mật khẩu mặc định ban đầu là Abc123",
      });
    }

    fields.push(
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
        name: "roleIds",
        label: "Vai trò",
        type: "button-group",
        required: true,
        disabled: selectedUser?.roles?.includes("ADMIN"),
        options: roles
          .filter((r) => r.name !== "Quản trị viên")
          .map((r) => ({ value: r.id, label: r.name })),
      },
    );

    return fields;
  }, [selectedUser, roles]);

  return (
    <div className="admin-page user-management">
      <PageHeader
        title="Quản lý người dùng"
        actions={<AddButton onClick={handleOpenCreate}>Tạo mới</AddButton>}
      />
      <FilterBar
        search={search}
        setSearch={handleSearchChange}
        onReset={handleReset}
      >
        <SelectFilter
          value={selectedRoleId}
          onChange={handleRoleFilterChange}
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
        <Pagination
          page={currentPage}
          totalPages={totalPages}
          onPageChange={(newPage) => setCurrentPage(newPage)}
        />
      </section>

      <DetailDrawer
        show={Boolean(selectedUser)}
        onHide={() => setSelectedUser(null)}
        title={
          selectedUser?.id
            ? `Thông tin ${selectedUser?.fullName ?? ""}`
            : "Tạo mới người dùng"
        }
      >
        <FormField
          fields={userInfoFields}
          initialValues={selectedUser || {}}
          errors={formErrors}
          onSubmit={async (userInfo) => {
            const { isValid, errors } = validateUserData(userInfo, {
              isCreateMode: !userInfo.id,
            });

            if (!isValid) {
              setFormErrors(errors);
              showToast(
                "Vui lòng điền đúng thông tin theo yêu cầu",
                "warning",
                "Cảnh báo",
              );
              return;
            }

            setFormErrors({});
            if (userInfo.id) {
              const isConfirmed = await confirm({
                title: "Xác nhận cập nhật",
                message: `Bạn có chắc chắn muốn cập nhật thông tin tài khoản "${userInfo.fullName}" không?`,
                confirmText: "Lưu",
                cancelText: "Hủy",
                variant: "primary",
              });

              if (isConfirmed) {
                await handleUpdate(userInfo);
              }
            } else {
              const isConfirmed = await confirm({
                title: "Xác nhận tạo người dùng",
                message: `Bạn có chắc chắn muốn tạo mới tài khoản cho "${userInfo.fullName}" không?`,
                confirmText: "Tạo mới",
                cancelText: "Hủy",
                variant: "primary",
              });

              if (isConfirmed) {
                await handleCreate(userInfo);
              }
            }
          }}
          isCreate={Boolean(selectedUser && !selectedUser.id)}
          isView={Boolean(selectedUser?.id)}
        />
      </DetailDrawer>
    </div>
  );
}

export default UserManagement;
