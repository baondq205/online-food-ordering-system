import { AddButton, PageHeader } from "./AdminComponents";

function PermissionManagement() {
  const handleOpenCreate = () => {
    
  };
  return (
    <div className="admin-page user-management">
      <div className="admin-container container-fluid">
        <PageHeader
          title="Quản lý quyền và vai trò"
          actions={<AddButton onClick={handleOpenCreate}>Tạo mới</AddButton>}
        />
      </div>
    </div>
    
  );
}

export default PermissionManagement;
