import { useCallback, useEffect, useMemo, useState } from "react";
import { Badge, Button, Form, Modal } from "react-bootstrap";
import {
  ShieldCheckIcon,
  ShieldPlusIcon,
  PlusCircleIcon,
  PencilSimpleIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  KeyIcon,
  UsersFourIcon,
  BowlFoodIcon,
  StorefrontIcon,
  ReceiptIcon,
  MotorcycleIcon,
  CheckIcon,
  ArrowClockwiseIcon,
  LockKeyIcon,
} from "@phosphor-icons/react";
import { authApis, PERMISSION_ENDPOINTS, ROLE_ENDPOINTS } from "../../configs/Apis";
import { useToast } from "../../contexts/ToastContext";
import { useConfirm } from "../../contexts/ConfirmContext";
import { PageHeader } from "./AdminComponents";
import CustomButton from "../../components/CustomButton";
import "./style/PermissionManagement.css";


const SYSTEM_ROLES = ["ADMIN", "CUSTOMER", "MERCHANT", "SHIPPER"];


const MODULE_CONFIG = {
  SYSTEM: { label: "Hệ thống & Vai trò", icon: ShieldCheckIcon, color: "#16a34a" },
  USER: { label: "Người dùng & Tài khoản", icon: UsersFourIcon, color: "#2563eb" },
  DISH: { label: "Món ăn & Thực đơn", icon: BowlFoodIcon, color: "#d97706" },
  RESTAURANT: { label: "Nhà hàng & Đối tác", icon: StorefrontIcon, color: "#059669" },
  ORDER: { label: "Đơn hàng & Giao dịch", icon: ReceiptIcon, color: "#dc2626" },
  SHIPPER: { label: "Vận chuyển & Tài xế", icon: MotorcycleIcon, color: "#7c3aed" },
  OTHER: { label: "Chức năng khác", icon: KeyIcon, color: "#4b5563" },
};

const PERMISSION_META = {
  CREATE_ROLE: {
    name: "Tạo vai trò",
    module: "SYSTEM",
    description: "Khởi tạo và thiết lập các vai trò người dùng mới",
  },
  UPDATE_ROLE: {
    name: "Cập nhật vai trò",
    module: "SYSTEM",
    description: "Chỉnh sửa tên vai trò và phân bổ quyền hạn",
  },
  DELETE_ROLE: {
    name: "Xóa vai trò",
    module: "SYSTEM",
    description: "Xóa các vai trò tùy chỉnh không còn sử dụng",
  },
  APPROVE_RESTAURANT: {
    name: "Duyệt hồ sơ nhà hàng",
    module: "RESTAURANT",
    description: "Phê duyệt hoặc từ chối đăng ký mở quán của đối tác",
  },
  MANAGE_RESTAURANT: {
    name: "Quản lý nhà hàng",
    module: "RESTAURANT",
    description: "Cập nhật thông tin và trạng thái vận hành của quán",
  },
  APPROVE_SHIPPER: {
    name: "Duyệt hồ sơ tài xế",
    module: "SHIPPER",
    description: "Phê duyệt thông tin và cấp quyền giao hàng cho tài xế",
  },
  UPDATE_LOCATION: {
    name: "Cập nhật vị trí tài xế",
    module: "SHIPPER",
    description: "Ghi nhận tọa độ GPS thời gian thực của tài xế",
  },
  VIEW_DISH_DETAIL: {
    name: "Xem chi tiết món ăn",
    module: "DISH",
    description: "Tra cứu thông tin chi tiết, định lượng của món ăn",
  },
  CREATE_DISH: {
    name: "Thêm món ăn",
    module: "DISH",
    description: "Tạo món ăn mới và đưa vào thực đơn nhà hàng",
  },
  EDIT_DISH: {
    name: "Chỉnh sửa món ăn",
    module: "DISH",
    description: "Sửa giá bán, mô tả, hình ảnh và trạng thái món",
  },
  DELETE_DISH: {
    name: "Xóa món ăn",
    module: "DISH",
    description: "Gỡ bỏ món ăn khỏi thực đơn nhà hàng",
  },
  MANAGE_CATEGORY: {
    name: "Quản lý danh mục",
    module: "DISH",
    description: "Thêm, sửa, xóa các nhóm danh mục món ăn",
  },
  CREATE_ORDER: {
    name: "Tạo đơn hàng",
    module: "ORDER",
    description: "Khởi tạo giỏ hàng và đặt đơn mua món",
  },
  CANCEL_ORDER: {
    name: "Hủy đơn hàng",
    module: "ORDER",
    description: "Hủy đơn hàng khi khách yêu cầu hoặc có sự cố",
  },
  ACCEPT_ORDER: {
    name: "Tiếp nhận đơn hàng",
    module: "ORDER",
    description: "Xác nhận đơn và bắt đầu chế biến món",
  },
  DECLINE_ORDER: {
    name: "Từ chối đơn hàng",
    module: "ORDER",
    description: "Từ chối nhận đơn khi quán quá tải hoặc hết món",
  },
  GET_USER: {
    name: "Xem thông tin người dùng",
    module: "USER",
    description: "Tra cứu danh sách và xem thông tin tài khoản người dùng",
  },
  VIEW_USER: {
    name: "Xem chi tiết người dùng",
    module: "USER",
    description: "Xem hồ sơ chi tiết người dùng trong hệ thống",
  },
  CREATE_USER: {
    name: "Tạo tài khoản người dùng",
    module: "USER",
    description: "Khởi tạo tài khoản người dùng mới trên hệ thống",
  },
  UPDATE_USER: {
    name: "Cập nhật người dùng",
    module: "USER",
    description: "Chỉnh sửa thông tin cá nhân và tài khoản người dùng",
  },
  DELETE_USER: {
    name: "Xóa tài khoản người dùng",
    module: "USER",
    description: "Xóa hoặc khóa tài khoản người dùng khỏi hệ thống",
  },
  ASSIGN_ROLE: {
    name: "Gán vai trò",
    module: "USER",
    description: "Phân bổ vai trò người dùng vào tài khoản",
  },
  REMOVE_ROLE: {
    name: "Thu hồi vai trò",
    module: "USER",
    description: "Gỡ bỏ vai trò khỏi tài khoản người dùng",
  },
  ASSIGN_PERMISSION: {
    name: "Gán quyền hạn",
    module: "SYSTEM",
    description: "Phân bổ thêm quyền hạn mới vào vai trò",
  },
  REMOVE_PERMISSION: {
    name: "Thu hồi quyền hạn",
    module: "SYSTEM",
    description: "Gỡ bỏ quyền hạn khỏi vai trò",
  },
};

const resolvePermissionInfo = (code) => {
  if (PERMISSION_META[code]) {
    return PERMISSION_META[code];
  }
  const cleanCode = (code || "").toUpperCase().trim();
  let module = "OTHER";
  let friendlyName = cleanCode;

  if (cleanCode.includes("ROLE")) module = "SYSTEM";
  else if (cleanCode.includes("USER")) module = "USER";
  else if (cleanCode.includes("DISH") || cleanCode.includes("CATEGORY")) module = "DISH";
  else if (cleanCode.includes("RESTAURANT")) module = "RESTAURANT";
  else if (cleanCode.includes("ORDER")) module = "ORDER";
  else if (cleanCode.includes("SHIPPER")) module = "SHIPPER";

  if (cleanCode.startsWith("GET_") || cleanCode.startsWith("VIEW_")) {
    friendlyName = `Xem ${cleanCode.replace(/^(GET_|VIEW_)/, "").toLowerCase()}`;
  } else if (cleanCode.startsWith("CREATE_") || cleanCode.startsWith("ADD_")) {
    friendlyName = `Tạo ${cleanCode.replace(/^(CREATE_|ADD_)/, "").toLowerCase()}`;
  } else if (cleanCode.startsWith("UPDATE_") || cleanCode.startsWith("EDIT_")) {
    friendlyName = `Sửa ${cleanCode.replace(/^(UPDATE_|EDIT_)/, "").toLowerCase()}`;
  } else if (cleanCode.startsWith("DELETE_") || cleanCode.startsWith("REMOVE_")) {
    friendlyName = `Xóa ${cleanCode.replace(/^(DELETE_|REMOVE_)/, "").toLowerCase()}`;
  }

  return {
    name: friendlyName,
    module,
    description: `Quyền thực thi tác vụ ${code}`,
  };
};

function PermissionManagement() {
  const [roles, setRoles] = useState([]);
  const [allPermissions, setAllPermissions] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [roleSearch, setRoleSearch] = useState("");
  const [permSearch, setPermSearch] = useState("");
  const [selectedModuleFilter, setSelectedModuleFilter] = useState("ALL");
  const [selectedPermIdsToRemove, setSelectedPermIdsToRemove] = useState([]);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createRoleName, setCreateRoleName] = useState("");
  const [createSelectedPermIds, setCreateSelectedPermIds] = useState([]);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editRoleName, setEditRoleName] = useState("");

  const [showAddPermModal, setShowAddPermModal] = useState(false);
  const [addPermSelectedIds, setAddPermSelectedIds] = useState([]);
  const [addPermSearch, setAddPermSearch] = useState("");
  const [addPermModuleFilter, setAddPermModuleFilter] = useState("ALL");

  const showToast = useToast();
  const confirm = useConfirm();

  const loadData = useCallback(async (keepSelectedRoleId = null) => {
    setLoading(true);
    try {
      const [rolesRes, permsRes] = await Promise.all([
        authApis.get(ROLE_ENDPOINTS.BASE),
        authApis.get(PERMISSION_ENDPOINTS.BASE).catch(() => ({ data: [] })),
      ]);

      const fetchedRoles = rolesRes.data || [];
      const fetchedPerms = permsRes.data || [];

      setRoles(fetchedRoles);

      let combinedPermsMap = new Map();
      fetchedPerms.forEach((p) => {
        combinedPermsMap.set(p.id, p);
      });

      fetchedRoles.forEach((role) => {
        (role.permissions || []).forEach((p) => {
          if (!combinedPermsMap.has(p.id)) {
            combinedPermsMap.set(p.id, p);
          }
        });
      });

      const uniquePerms = Array.from(combinedPermsMap.values());
      setAllPermissions(uniquePerms);

      if (fetchedRoles.length > 0) {
        if (keepSelectedRoleId && fetchedRoles.some((r) => r.id === keepSelectedRoleId)) {
          setSelectedRoleId(keepSelectedRoleId);
        } else {
          setSelectedRoleId(fetchedRoles[0].id);
        }
      } else {
        setSelectedRoleId(null);
      }
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu quyền và vai trò:", error);
      showToast("Không thể tải danh sách vai trò và quyền", "danger", "Lỗi");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const [rolesRes, permsRes] = await Promise.all([
          authApis.get(ROLE_ENDPOINTS.BASE),
          authApis.get(PERMISSION_ENDPOINTS.BASE).catch(() => ({ data: [] })),
        ]);
        if (!isMounted) return;
        const fetchedRoles = rolesRes.data || [];
        const fetchedPerms = permsRes.data || [];
        setRoles(fetchedRoles);

        const combinedPermsMap = new Map();
        fetchedPerms.forEach((p) => combinedPermsMap.set(p.id, p));
        fetchedRoles.forEach((role) => {
          (role.permissions || []).forEach((p) => {
            if (!combinedPermsMap.has(p.id)) combinedPermsMap.set(p.id, p);
          });
        });
        setAllPermissions(Array.from(combinedPermsMap.values()));

        if (fetchedRoles.length > 0) {
          setSelectedRoleId(fetchedRoles[0].id);
        }
      } catch (err) {
        console.error("Lỗi khởi tạo vai trò và quyền:", err);
        if (isMounted) {
          showToast("Không thể tải danh sách vai trò và quyền", "danger", "Lỗi");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [showToast]);

  const handleSelectRole = (roleId) => {
    setSelectedRoleId(roleId);
    setSelectedPermIdsToRemove([]);
    setPermSearch("");
    setSelectedModuleFilter("ALL");
  };

  const activeRole = useMemo(() => {
    return roles.find((r) => r.id === selectedRoleId) || null;
  }, [roles, selectedRoleId]);

  const filteredRoles = useMemo(() => {
    if (!roleSearch.trim()) return roles;
    const term = roleSearch.trim().toLowerCase();
    return roles.filter((r) => r.roleName?.toLowerCase().includes(term));
  }, [roles, roleSearch]);

  const activeRolePermissions = useMemo(() => {
    if (!activeRole) return [];
    return Array.from(activeRole.permissions || []);
  }, [activeRole]);

  const filteredActiveRolePermissions = useMemo(() => {
    let list = activeRolePermissions;
    if (permSearch.trim()) {
      const term = permSearch.trim().toLowerCase();
      list = list.filter((p) => {
        const info = resolvePermissionInfo(p.permissionName);
        return (
          p.permissionName.toLowerCase().includes(term) ||
          info.name.toLowerCase().includes(term) ||
          info.description.toLowerCase().includes(term)
        );
      });
    }

    if (selectedModuleFilter !== "ALL") {
      list = list.filter((p) => {
        const info = resolvePermissionInfo(p.permissionName);
        return info.module === selectedModuleFilter;
      });
    }

    return list;
  }, [activeRolePermissions, permSearch, selectedModuleFilter]);

  const groupedActivePermissions = useMemo(() => {
    const groups = {};
    filteredActiveRolePermissions.forEach((p) => {
      const info = resolvePermissionInfo(p.permissionName);
      const mod = info.module || "OTHER";
      if (!groups[mod]) groups[mod] = [];
      groups[mod].push({ ...p, info });
    });
    return groups;
  }, [filteredActiveRolePermissions]);

  const availablePermissionsToAdd = useMemo(() => {
    if (!activeRole) return [];
    const ownedIds = new Set((activeRole.permissions || []).map((p) => p.id));
    return allPermissions.filter((p) => !ownedIds.has(p.id));
  }, [activeRole, allPermissions]);

  const filteredAvailablePermissions = useMemo(() => {
    let list = availablePermissionsToAdd;
    if (addPermSearch.trim()) {
      const term = addPermSearch.trim().toLowerCase();
      list = list.filter((p) => {
        const info = resolvePermissionInfo(p.permissionName);
        return (
          p.permissionName.toLowerCase().includes(term) ||
          info.name.toLowerCase().includes(term) ||
          info.description.toLowerCase().includes(term)
        );
      });
    }

    if (addPermModuleFilter !== "ALL") {
      list = list.filter((p) => {
        const info = resolvePermissionInfo(p.permissionName);
        return info.module === addPermModuleFilter;
      });
    }

    return list;
  }, [availablePermissionsToAdd, addPermSearch, addPermModuleFilter]);

  const groupedAvailablePermissions = useMemo(() => {
    const groups = {};
    filteredAvailablePermissions.forEach((p) => {
      const info = resolvePermissionInfo(p.permissionName);
      const mod = info.module || "OTHER";
      if (!groups[mod]) groups[mod] = [];
      groups[mod].push({ ...p, info });
    });
    return groups;
  }, [filteredAvailablePermissions]);

  const isSystemRole = activeRole ? SYSTEM_ROLES.includes(activeRole.roleName) : false;

  const handleOpenCreateRole = () => {
    setCreateRoleName("");
    setCreateSelectedPermIds([]);
    setShowCreateModal(true);
  };

  const handleCreateRoleSubmit = async (e) => {
    e.preventDefault();
    const formattedName = createRoleName.trim().toUpperCase().replace(/\s+/g, "_");
    if (!formattedName) {
      showToast("Vui lòng nhập tên vai trò", "warning", "Cảnh báo");
      return;
    }

    setActionLoading(true);
    try {
      const payload = {
        roleName: formattedName,
        permissionIds: createSelectedPermIds,
      };

      const res = await authApis.post(ROLE_ENDPOINTS.BASE, payload);
      const newRole = res.data;
      showToast(`Tạo vai trò ${formattedName} thành công`, "success", "Thông báo");
      setShowCreateModal(false);
      await loadData(newRole?.id);
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.error || "Không thể tạo vai trò";
      showToast(msg, "danger", "Lỗi");
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenEditRole = () => {
    if (!activeRole) return;
    setEditRoleName(activeRole.roleName);
    setShowEditModal(true);
  };

  const handleEditRoleSubmit = async (e) => {
    e.preventDefault();
    const formattedName = editRoleName.trim().toUpperCase().replace(/\s+/g, "_");
    if (!formattedName) {
      showToast("Vui lòng nhập tên vai trò", "warning", "Cảnh báo");
      return;
    }

    setActionLoading(true);
    try {
      const payload = {
        roleName: formattedName,
      };

      await authApis.patch(ROLE_ENDPOINTS.UPDATE(activeRole.id), payload);
      showToast(`Cập nhật vai trò ${formattedName} thành công`, "success", "Thông báo");
      setShowEditModal(false);
      await loadData(activeRole.id);
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.error || "Không thể cập nhật vai trò";
      showToast(msg, "danger", "Lỗi");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteRole = async (roleToDelete) => {
    if (SYSTEM_ROLES.includes(roleToDelete.roleName)) {
      showToast("Không thể xóa vai trò mặc định của hệ thống", "warning", "Cảnh báo");
      return;
    }

    const isConfirmed = await confirm({
      title: "Xác nhận xóa vai trò",
      message: `Bạn có chắc chắn muốn xóa vai trò "${roleToDelete.roleName}"? Thao tác này sẽ gỡ bỏ vai trò khỏi tất cả người dùng liên quan.`,
      confirmText: "Xóa vai trò",
      cancelText: "Hủy",
      variant: "danger",
    });

    if (!isConfirmed) return;

    setActionLoading(true);
    try {
      await authApis.delete(ROLE_ENDPOINTS.DELETE(roleToDelete.id));
      showToast(`Đã xóa vai trò ${roleToDelete.roleName}`, "success", "Thông báo");
      await loadData();
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.error || "Không thể xóa vai trò";
      showToast(msg, "danger", "Lỗi");
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenAddPermModal = () => {
    setAddPermSelectedIds([]);
    setAddPermSearch("");
    setAddPermModuleFilter("ALL");
    setShowAddPermModal(true);
  };

  const handleAddPermissionsSubmit = async () => {
    if (addPermSelectedIds.length === 0) {
      showToast("Vui lòng chọn ít nhất một quyền để thêm", "warning", "Cảnh báo");
      return;
    }

    setActionLoading(true);
    try {
      try {
        await authApis.put(ROLE_ENDPOINTS.ASSIGN_PERMISSION(activeRole.id), addPermSelectedIds);
      } catch (putErr) {
        if (putErr.response?.status === 404) {
          await authApis.patch(ROLE_ENDPOINTS.UPDATE(activeRole.id), {
            permissionIds: addPermSelectedIds,
          });
        } else {
          throw putErr;
        }
      }

      showToast(`Đã thêm ${addPermSelectedIds.length} quyền vào vai trò ${activeRole.roleName}`, "success", "Thông báo");
      setShowAddPermModal(false);
      await loadData(activeRole.id);
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.error || "Không thể thêm quyền vào vai trò";
      showToast(msg, "danger", "Lỗi");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveSinglePermission = async (permission) => {
    const info = resolvePermissionInfo(permission.permissionName);
    const isConfirmed = await confirm({
      title: "Xác nhận xóa quyền",
      message: `Bạn có chắc chắn muốn gỡ quyền "${info.name}" (${permission.permissionName}) khỏi vai trò ${activeRole.roleName}?`,
      confirmText: "Gỡ quyền",
      cancelText: "Hủy",
      variant: "danger",
    });

    if (!isConfirmed) return;

    setActionLoading(true);
    try {
      await authApis.put(ROLE_ENDPOINTS.REMOVE_PERMISSION(activeRole.id), [permission.id]);
      showToast(`Đã gỡ quyền ${info.name} khỏi vai trò`, "success", "Thông báo");
      await loadData(activeRole.id);
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.error || "Không thể gỡ quyền";
      showToast(msg, "danger", "Lỗi");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveBatchPermissions = async () => {
    if (selectedPermIdsToRemove.length === 0) return;

    const isConfirmed = await confirm({
      title: "Xác nhận gỡ nhiều quyền",
      message: `Bạn có chắc chắn muốn gỡ ${selectedPermIdsToRemove.length} quyền đã chọn khỏi vai trò ${activeRole.roleName}?`,
      confirmText: `Gỡ ${selectedPermIdsToRemove.length} quyền`,
      cancelText: "Hủy",
      variant: "danger",
    });

    if (!isConfirmed) return;

    setActionLoading(true);
    try {
      await authApis.put(ROLE_ENDPOINTS.REMOVE_PERMISSION(activeRole.id), selectedPermIdsToRemove);
      showToast(`Đã gỡ ${selectedPermIdsToRemove.length} quyền khỏi vai trò`, "success", "Thông báo");
      setSelectedPermIdsToRemove([]);
      await loadData(activeRole.id);
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.error || "Không thể gỡ quyền";
      showToast(msg, "danger", "Lỗi");
    } finally {
      setActionLoading(false);
    }
  };

  const toggleSelectPermToRemove = (id) => {
    setSelectedPermIdsToRemove((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectPermToAdd = (id) => {
    setAddPermSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAllInModuleToAdd = (items) => {
    const itemIds = items.map((i) => i.id);
    const allSelected = itemIds.every((id) => addPermSelectedIds.includes(id));
    if (allSelected) {
      setAddPermSelectedIds((prev) => prev.filter((id) => !itemIds.includes(id)));
    } else {
      setAddPermSelectedIds((prev) => Array.from(new Set([...prev, ...itemIds])));
    }
  };

  return (
    <div className="admin-page permission-management">
      <div className="admin-container container-fluid">
        <PageHeader
          title="Quản lý vai trò và quyền hạn"
          description="Thiết lập các vai trò người dùng trong hệ thống và phân bổ quyền hạn tương ứng."
          actions={
            <div className="d-flex gap-2">
              <CustomButton onClick={handleOpenCreateRole}>
                <PlusCircleIcon size={18} weight="bold" />
                Tạo vai trò mới
              </CustomButton>
            </div>
          }
        />

        <div className="pm-metrics-row">
          <div className="pm-metric-card">
            <div className="pm-metric-icon is-primary">
              <ShieldCheckIcon size={24} weight="bold" />
            </div>
            <div className="pm-metric-info">
              <span>Tổng số vai trò</span>
              <strong>{roles.length}</strong>
              <small>Hệ thống và tùy chỉnh</small>
            </div>
          </div>

          <div className="pm-metric-card">
            <div className="pm-metric-icon is-info">
              <KeyIcon size={24} weight="bold" />
            </div>
            <div className="pm-metric-info">
              <span>Tổng quyền hệ thống</span>
              <strong>{allPermissions.length}</strong>
              <small>Được hỗ trợ trong kiến trúc</small>
            </div>
          </div>

          <div className="pm-metric-card">
            <div className="pm-metric-icon is-warning">
              <LockKeyIcon size={24} weight="bold" />
            </div>
            <div className="pm-metric-info">
              <span>Vai trò đang chọn</span>
              <strong>{activeRole ? activeRole.roleName : "Chưa chọn"}</strong>
              <small>
                {activeRole ? `${activeRole.permissions?.length || 0} quyền được gán` : "Vui lòng chọn vai trò"}
              </small>
            </div>
          </div>
        </div>

        <div className="pm-layout">
          <aside className="pm-roles-panel">
            <div className="pm-roles-header">
              <h2>Danh sách vai trò</h2>
              <Badge bg="light" text="dark" className="border">
                {filteredRoles.length} vai trò
              </Badge>
            </div>

            <div className="pm-role-search">
              <MagnifyingGlassIcon size={16} />
              <input
                type="text"
                placeholder="Tìm kiếm vai trò..."
                value={roleSearch}
                onChange={(e) => setRoleSearch(e.target.value)}
              />
            </div>

            <div className="pm-roles-list">
              {loading ? (
                <>
                  <div className="pm-skeleton-role" />
                  <div className="pm-skeleton-role" />
                  <div className="pm-skeleton-role" />
                </>
              ) : filteredRoles.length === 0 ? (
                <div className="text-center py-4 text-muted small">
                  Không tìm thấy vai trò phù hợp
                </div>
              ) : (
                filteredRoles.map((role) => {
                  const isActive = role.id === selectedRoleId;
                  const isSys = SYSTEM_ROLES.includes(role.roleName);
                  const permCount = role.permissions?.length || 0;

                  return (
                    <div
                      key={role.id}
                      className={`pm-role-item ${isActive ? "is-active" : ""}`}
                      onClick={() => handleSelectRole(role.id)}
                    >
                      <div className="pm-role-item-main">
                        <div className="pm-role-item-icon">
                          <ShieldCheckIcon size={18} weight={isActive ? "bold" : "regular"} />
                        </div>
                        <div className="pm-role-item-meta">
                          <span className="pm-role-item-name">{role.roleName}</span>
                          <span className="pm-role-item-sub">
                            {isSys ? "Mặc định hệ thống" : "Tùy chỉnh"}
                          </span>
                        </div>
                      </div>
                      <span className="pm-role-badge">{permCount} quyền</span>
                    </div>
                  );
                })
              )}
            </div>
          </aside>

          <main className="pm-detail-panel">
            {loading ? (
              <div className="d-flex flex-column gap-3">
                <div className="pm-skeleton-perm" />
                <div className="pm-skeleton-perm" />
                <div className="pm-skeleton-perm" />
              </div>
            ) : !activeRole ? (
              <div className="pm-empty-state">
                <div className="pm-empty-icon">
                  <ShieldCheckIcon size={28} />
                </div>
                <h3>Chưa chọn vai trò</h3>
                <p>Vui lòng chọn một vai trò từ danh sách bên trái để xem và phân bổ quyền hạn.</p>
              </div>
            ) : (
              <>
                <div className="pm-detail-banner">
                  <div className="pm-detail-title-wrap">
                    <h2 className="pm-detail-title">
                      <ShieldCheckIcon size={24} className="text-success" />
                      {activeRole.roleName}
                    </h2>
                    {isSystemRole ? (
                      <span className="pm-tag-system">Vai trò hệ thống</span>
                    ) : (
                      <span className="pm-tag-custom">Vai trò tùy chỉnh</span>
                    )}
                    <span className="text-muted small">
                      Đã gán: {activeRole.permissions?.length || 0} / {allPermissions.length} quyền
                    </span>
                  </div>

                  <div className="pm-detail-actions">
                    {!isSystemRole && (
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        onClick={handleOpenEditRole}
                        className="d-flex align-items-center gap-1.5"
                      >
                        <PencilSimpleIcon size={16} />
                        Đổi tên
                      </Button>
                    )}

                    {!isSystemRole && (
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => handleDeleteRole(activeRole)}
                        className="d-flex align-items-center gap-1.5"
                      >
                        <TrashIcon size={16} />
                        Xóa vai trò
                      </Button>
                    )}

                    <CustomButton onClick={handleOpenAddPermModal}>
                      <ShieldPlusIcon size={18} weight="bold" />
                      Thêm quyền
                    </CustomButton>
                  </div>
                </div>

                <div className="pm-filter-toolbar">
                  <div className="pm-search-input">
                    <MagnifyingGlassIcon size={16} />
                    <input
                      type="text"
                      placeholder="Tìm kiếm quyền trong vai trò..."
                      value={permSearch}
                      onChange={(e) => setPermSearch(e.target.value)}
                    />
                  </div>

                  <div className="pm-category-pills">
                    <button
                      type="button"
                      className={`pm-pill-btn ${selectedModuleFilter === "ALL" ? "is-active" : ""}`}
                      onClick={() => setSelectedModuleFilter("ALL")}
                    >
                      Tất cả
                      <span className="pm-pill-count">{activeRolePermissions.length}</span>
                    </button>
                    {Object.entries(MODULE_CONFIG).map(([key, conf]) => {
                      const count = activeRolePermissions.filter(
                        (p) => resolvePermissionInfo(p.permissionName).module === key
                      ).length;
                      if (count === 0) return null;
                      return (
                        <button
                          key={key}
                          type="button"
                          className={`pm-pill-btn ${selectedModuleFilter === key ? "is-active" : ""}`}
                          onClick={() => setSelectedModuleFilter(key)}
                        >
                          {conf.label}
                          <span className="pm-pill-count">{count}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {selectedPermIdsToRemove.length > 0 && (
                  <div className="pm-selection-banner">
                    <span>
                      Đã chọn <strong>{selectedPermIdsToRemove.length}</strong> quyền cần gỡ bỏ khỏi vai trò
                    </span>
                    <div className="d-flex gap-2">
                      <Button
                        variant="light"
                        size="sm"
                        onClick={() => setSelectedPermIdsToRemove([])}
                      >
                        Bỏ chọn
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={handleRemoveBatchPermissions}
                        disabled={actionLoading}
                        className="d-flex align-items-center gap-1"
                      >
                        <TrashIcon size={15} />
                        Xóa quyền đã chọn
                      </Button>
                    </div>
                  </div>
                )}

                {activeRolePermissions.length === 0 ? (
                  <div className="pm-empty-state">
                    <div className="pm-empty-icon">
                      <KeyIcon size={26} />
                    </div>
                    <h3>Chưa có quyền hạn</h3>
                    <p>Vai trò này hiện chưa được phân bổ bất kỳ quyền nào trong hệ thống.</p>
                    <CustomButton onClick={handleOpenAddPermModal}>
                      <ShieldPlusIcon size={18} weight="bold" />
                      Phân quyền ngay
                    </CustomButton>
                  </div>
                ) : filteredActiveRolePermissions.length === 0 ? (
                  <div className="pm-empty-state">
                    <div className="pm-empty-icon">
                      <MagnifyingGlassIcon size={26} />
                    </div>
                    <h3>Không tìm thấy quyền</h3>
                    <p>Không có quyền nào phù hợp với bộ lọc hoặc từ khóa tìm kiếm.</p>
                  </div>
                ) : (
                  <div className="pm-modules-wrapper">
                    {Object.entries(groupedActivePermissions).map(([moduleKey, perms]) => {
                      const modConf = MODULE_CONFIG[moduleKey] || MODULE_CONFIG.OTHER;
                      const IconComponent = modConf.icon;

                      return (
                        <div key={moduleKey} className="pm-module-block">
                          <div className="pm-module-header">
                            <span className="pm-module-title">
                              <IconComponent size={18} />
                              {modConf.label}
                            </span>
                            <span className="pm-module-badge">{perms.length} quyền</span>
                          </div>

                          <div className="pm-perm-grid">
                            {perms.map((p) => {
                              const isChecked = selectedPermIdsToRemove.includes(p.id);

                              return (
                                <div
                                  key={p.id}
                                  className={`pm-perm-card ${isChecked ? "is-selected" : ""}`}
                                >
                                  <div className="pm-perm-card-content">
                                    <input
                                      type="checkbox"
                                      className="pm-perm-card-check"
                                      checked={isChecked}
                                      onChange={() => toggleSelectPermToRemove(p.id)}
                                      title="Chọn để xóa nhiều quyền"
                                    />
                                    <div className="pm-perm-card-info">
                                      <span className="pm-perm-name">{p.info.name}</span>
                                      <code className="pm-perm-code">{p.permissionName}</code>
                                      <span className="pm-perm-desc">{p.info.description}</span>
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    className="pm-perm-remove-btn"
                                    onClick={() => handleRemoveSinglePermission(p)}
                                    title="Xóa quyền này khỏi vai trò"
                                  >
                                    <TrashIcon size={16} />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </main>
        </div>

        <Modal
          show={showAddPermModal}
          onHide={() => setShowAddPermModal(false)}
          size="lg"
          centered
          className="pm-modal"
        >
          <Modal.Header closeButton>
            <Modal.Title>
              Thêm quyền vào vai trò: <strong>{activeRole?.roleName}</strong>
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="mb-3 d-flex gap-2">
              <div className="pm-search-input flex-grow-1">
                <MagnifyingGlassIcon size={16} />
                <input
                  type="text"
                  placeholder="Tìm kiếm quyền cần thêm..."
                  value={addPermSearch}
                  onChange={(e) => setAddPermSearch(e.target.value)}
                />
              </div>

              <Form.Select
                style={{ width: "220px", fontSize: "13.5px" }}
                value={addPermModuleFilter}
                onChange={(e) => setAddPermModuleFilter(e.target.value)}
              >
                <option value="ALL">Mọi nhóm quyền</option>
                {Object.entries(MODULE_CONFIG).map(([key, conf]) => (
                  <option key={key} value={key}>
                    {conf.label}
                  </option>
                ))}
              </Form.Select>
            </div>

            {availablePermissionsToAdd.length === 0 ? (
              <div className="text-center py-4 text-muted">
                Vai trò này đã sở hữu tất cả các quyền hạn hiện có trong hệ thống.
              </div>
            ) : filteredAvailablePermissions.length === 0 ? (
              <div className="text-center py-4 text-muted">
                Không tìm thấy quyền phù hợp với tìm kiếm.
              </div>
            ) : (
              <div className="pm-add-checklist">
                {Object.entries(groupedAvailablePermissions).map(([moduleKey, items]) => {
                  const modConf = MODULE_CONFIG[moduleKey] || MODULE_CONFIG.OTHER;
                  const IconComp = modConf.icon;
                  const allSelectedInMod = items.every((i) => addPermSelectedIds.includes(i.id));

                  return (
                    <div key={moduleKey} className="pm-add-module-box">
                      <div className="pm-add-module-head">
                        <span className="pm-add-module-title">
                          <IconComp size={16} />
                          {modConf.label} ({items.length})
                        </span>
                        <button
                          type="button"
                          className="pm-add-module-select-all"
                          onClick={() => toggleSelectAllInModuleToAdd(items)}
                        >
                          {allSelectedInMod ? "Bỏ chọn nhóm" : "Chọn cả nhóm"}
                        </button>
                      </div>

                      <div className="pm-add-items-grid">
                        {items.map((item) => {
                          const isChecked = addPermSelectedIds.includes(item.id);
                          return (
                            <div
                              key={item.id}
                              className={`pm-add-item-row ${isChecked ? "is-checked" : ""}`}
                              onClick={() => toggleSelectPermToAdd(item.id)}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  toggleSelectPermToAdd(item.id);
                                }}
                              />
                              <div className="pm-add-item-text">
                                <strong>{item.info.name}</strong>
                                <code>{item.permissionName}</code>
                                <p>{item.info.description}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Modal.Body>
          <Modal.Footer className="d-flex justify-content-between align-items-center">
            <span className="text-muted small">
              Đã chọn: <strong>{addPermSelectedIds.length}</strong> quyền
            </span>
            <div className="d-flex gap-2">
              <Button variant="light" onClick={() => setShowAddPermModal(false)}>
                Hủy
              </Button>
              <CustomButton
                onClick={handleAddPermissionsSubmit}
                disabled={addPermSelectedIds.length === 0 || actionLoading}
              >
                <CheckIcon size={18} weight="bold" />
                Lưu vào vai trò
              </CustomButton>
            </div>
          </Modal.Footer>
        </Modal>

        <Modal
          show={showCreateModal}
          onHide={() => setShowCreateModal(false)}
          size="lg"
          centered
          className="pm-modal"
        >
          <Form onSubmit={handleCreateRoleSubmit}>
            <Modal.Header closeButton>
              <Modal.Title>Tạo vai trò mới</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Form.Group className="mb-3">
                <Form.Label className="fw-semibold">
                  Tên vai trò <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Ví dụ: SUPPORT_STAFF, CONTENT_MODERATOR"
                  value={createRoleName}
                  onChange={(e) => setCreateRoleName(e.target.value.toUpperCase())}
                  required
                />
                <Form.Text className="text-muted">
                  Quy ước viết hoa không dấu, nối bằng dấu gạch dưới (VD: MODERATOR_STAFF).
                </Form.Text>
              </Form.Group>

              <Form.Group className="mb-2">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <Form.Label className="fw-semibold mb-0">
                    Phân bổ quyền ban đầu ({createSelectedPermIds.length} đã chọn)
                  </Form.Label>
                  <Button
                    variant="link"
                    size="sm"
                    className="p-0 text-success text-decoration-none"
                    onClick={() => {
                      if (createSelectedPermIds.length === allPermissions.length) {
                        setCreateSelectedPermIds([]);
                      } else {
                        setCreateSelectedPermIds(allPermissions.map((p) => p.id));
                      }
                    }}
                  >
                    {createSelectedPermIds.length === allPermissions.length
                      ? "Bỏ chọn tất cả"
                      : "Chọn tất cả"}
                  </Button>
                </div>

                <div className="pm-add-checklist" style={{ maxHeight: "320px" }}>
                  {allPermissions.map((perm) => {
                    const info = resolvePermissionInfo(perm.permissionName);
                    const isChecked = createSelectedPermIds.includes(perm.id);

                    return (
                      <div
                        key={perm.id}
                        className={`pm-add-item-row border rounded ${isChecked ? "is-checked" : ""}`}
                        onClick={() => {
                          setCreateSelectedPermIds((prev) =>
                            prev.includes(perm.id)
                              ? prev.filter((id) => id !== perm.id)
                              : [...prev, perm.id]
                          );
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            e.stopPropagation();
                            setCreateSelectedPermIds((prev) =>
                              prev.includes(perm.id)
                                ? prev.filter((id) => id !== perm.id)
                                : [...prev, perm.id]
                            );
                          }}
                        />
                        <div className="pm-add-item-text">
                          <strong>{info.name}</strong>
                          <code>{perm.permissionName}</code>
                          <p>{info.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="light" onClick={() => setShowCreateModal(false)}>
                Hủy
              </Button>
              <CustomButton type="submit" disabled={!createRoleName.trim() || actionLoading}>
                <PlusCircleIcon size={18} weight="bold" />
                Tạo vai trò
              </CustomButton>
            </Modal.Footer>
          </Form>
        </Modal>

        <Modal
          show={showEditModal}
          onHide={() => setShowEditModal(false)}
          centered
          className="pm-modal"
        >
          <Form onSubmit={handleEditRoleSubmit}>
            <Modal.Header closeButton>
              <Modal.Title>Đổi tên vai trò</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Form.Group>
                <Form.Label className="fw-semibold">
                  Tên vai trò mới <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="text"
                  value={editRoleName}
                  onChange={(e) => setEditRoleName(e.target.value.toUpperCase())}
                  required
                />
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="light" onClick={() => setShowEditModal(false)}>
                Hủy
              </Button>
              <CustomButton type="submit" disabled={!editRoleName.trim() || actionLoading}>
                <CheckIcon size={18} weight="bold" />
                Lưu thay đổi
              </CustomButton>
            </Modal.Footer>
          </Form>
        </Modal>
      </div>
    </div>
  );
}

export default PermissionManagement;
