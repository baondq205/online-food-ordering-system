
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^(0[3|5|7|8|9])+([0-9]{8})$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_.-]{3,30}$/;

export const validateFullName = (fullName) => {
  if (!fullName || !fullName.trim()) {
    return "Họ và tên không được để trống";
  }
  if (fullName.trim().length < 2) {
    return "Họ và tên phải có ít nhất 2 ký tự";
  }
  if (fullName.trim().length > 100) {
    return "Họ và tên không được vượt quá 100 ký tự";
  }
  return "";
};

export const validateUsername = (username) => {
  if (!username || !username.trim()) {
    return "Tên đăng nhập không được để trống";
  }
  if (!USERNAME_REGEX.test(username.trim())) {
    return "Tên đăng nhập từ 3-30 ký tự, chỉ gồm chữ cái, số, dấu '_', '-', '.'";
  }
  return "";
};


export const validateEmail = (email) => {
  if (!email || !email.trim()) {
    return "Email không được để trống";
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return "Email không đúng định dạng (VD: example@mail.com)";
  }
  return "";
};


export const validatePhone = (phone) => {
  if (!phone || !phone.trim()) {
    return "Số điện thoại không được để trống";
  }
  if (!PHONE_REGEX.test(phone.trim())) {
    return "Số điện thoại không hợp lệ (gồm 10 chữ số bắt đầu bằng 03, 05, 07, 08, 09)";
  }
  return "";
};


export const validatePassword = (password, isRequired = true) => {
  if (isRequired && (!password || !password.trim())) {
    return "Mật khẩu không được để trống";
  }
  if (password && password.length < 6) {
    return "Mật khẩu phải có ít nhất 6 ký tự";
  }
  return "";
};


export const validateRole = (role) => {
  if (!role || (Array.isArray(role) && role.length === 0)) {
    return "Vui lòng chọn vai trò";
  }
  return "";
};

/**
 * Validate complete User Data object
 * @param {Object} userData - User inputs object
 * @param {Object} options - Validation options { isCreateMode, checkPassword, checkRole }
 * @returns {Object} { isValid: boolean, errors: Object }
 */
export const validateUserData = (userData = {}, options = {}) => {
  const errors = {};

  const fullNameError = validateFullName(userData.fullName);
  if (fullNameError) errors.fullName = fullNameError;

  const usernameError = validateUsername(userData.username);
  if (usernameError) errors.username = usernameError;

  const emailError = validateEmail(userData.email);
  if (emailError) errors.email = emailError;

  const phoneError = validatePhone(userData.phone);
  if (phoneError) errors.phone = phoneError;

  if (options.checkPassword || userData.password !== undefined) {
    const passwordError = validatePassword(
      userData.password,
      Boolean(options.checkPassword)
    );
    if (passwordError) errors.password = passwordError;
  }

  const roleValue =
    userData.roleIds !== undefined ? userData.roleIds : userData.role;
  if (roleValue !== undefined || options.checkRole) {
    const roleError = validateRole(roleValue);
    if (roleError) {
      if (userData.roleIds !== undefined) {
        errors.roleIds = roleError;
      } else {
        errors.role = roleError;
      }
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export default validateUserData;
