const ROLE_PRIORITY_MAP = [
    { role: "ADMIN", path: "/admin" },
    { role: "MERCHANT", path: "/merchant" },
    { role: "SHIPPER", path: "/shipper" },
    { role: "CUSTOMER", path: "/" },
];

export const getRedirectPathByRole = (roles = []) => {
    const matched = ROLE_PRIORITY_MAP.find((item) => roles.includes(item.role));
    return matched ? matched.path : "/";
}