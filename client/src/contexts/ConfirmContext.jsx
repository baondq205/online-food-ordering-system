import { createContext, useContext, useState } from "react";
import ConfirmModal from "../components/ConfirmModal";

const ConfirmContext = createContext();

export const useConfirm = () => useContext(ConfirmContext);

export const ConfirmProvider = ({ children }) => {
  const [modalConfig, setModalConfig] = useState(null);
  const [resolver, setResolver] = useState(null);

  const confirm = (options = {}) => {
    return new Promise((resolve) => {
      setModalConfig({
        title: options.title || "Xác nhận hành động",
        message: options.message || "Bạn có chắc chắn muốn thực hiện thao tác này?",
        confirmText: options.confirmText || "Xác nhận",
        cancelText: options.cancelText || "Hủy",
        variant: options.variant || "danger",
        icon: options.icon,
      });
      setResolver(() => resolve);
    });
  };

  const handleConfirm = () => {
    if (resolver) resolver(true);
    setModalConfig(null);
  };

  const handleCancel = () => {
    if (resolver) resolver(false);
    setModalConfig(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {modalConfig && (
        <ConfirmModal
          show={Boolean(modalConfig)}
          onHide={handleCancel}
          onConfirm={handleConfirm}
          title={modalConfig.title}
          message={modalConfig.message}
          confirmText={modalConfig.confirmText}
          cancelText={modalConfig.cancelText}
          variant={modalConfig.variant}
          icon={modalConfig.icon}
        />
      )}
    </ConfirmContext.Provider>
  );
};
