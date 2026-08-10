import { createContext, useContext, useState } from "react";
import { Toast, ToastContainer } from "react-bootstrap";

const ToastContext = createContext();

export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
  const [show, setShow] = useState(false);
  const [toastConfig, setToastConfig] = useState({
    message: '',
    title: 'Thông báo',
    variant: 'light',
  });

  const showToast = (message, variant = 'success', title = 'Hệ thống') => {
    setToastConfig({ message, variant, title });
    setShow(true);
  };

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <ToastContainer className="p-3" position="top-end" style={{ zIndex: 9999 }}>
        <Toast 
          show={show} 
          onClose={() => setShow(false)} 
          delay={7000}
          autohide
          style={{ position: 'relative', overflow: 'hidden' }}
        >
          <Toast.Header>
            <strong className="me-auto">{toastConfig.title}</strong>
          </Toast.Header>
          
          <Toast.Body className='text-dark'>
            {toastConfig.message}
          </Toast.Body>
          {show && (
        <div 
          className={`bg-${toastConfig.variant.toLowerCase()}`}
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            height: '4px', 
            animation: 'toast-progress 7000ms linear forwards' 
          }}
        />
      )}
        </Toast>
      </ToastContainer>

    </ToastContext.Provider>
  );
};