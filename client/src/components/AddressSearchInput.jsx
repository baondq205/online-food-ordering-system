import { useEffect, useRef, useState } from "react";
import { api, authApis, MAPBOX_ENDPOINTS } from "../configs/Apis";
import { Form, Spinner } from "react-bootstrap";

function AddressSearchInput({
  value,
  disabled,
  isInvalid,
  placeholder,
  onSelectAddress,
  onChangeText,
}) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionToken, setSessionToken] = useState(() => crypto.randomUUID());
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    setQuery(value || "");
  }, [value]);

  useEffect(() => {
    if (!query || query.trim().length < 3) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const response = await api.get(MAPBOX_ENDPOINTS.SUGGEST, {
          params: {
            query: query.trim(),
            sessionToken: sessionToken,
          },
        });
        setSuggestions(response.data || []);
        setShowDropdown(true);
      } catch (error) {
        console.error("Lỗi gợi ý địa chỉ", error);
      } finally {
        setIsLoading(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query, sessionToken]);

  useEffect(() => {
    const handleClickOutSide = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutSide);
    return () => document.removeEventListener("mousedown", handleClickOutSide);
  }, []);

  const handleSelect = async (item) => {
    try {
      const response = await api.get(
        MAPBOX_ENDPOINTS.RETRIEVE(item.mapboxId),
        {
          params: { sessionToken },
        },
      );
      const detail = response.data;

      setQuery(detail.fullAddress || detail.name);
      setShowDropdown(false);

      if (onSelectAddress) {
        onSelectAddress(detail);
      }

      setSessionToken(crypto.randomUUID());
    } catch (error) {
      console.error("Lỗi lấy chi tiết địa chỉ: ", error);
    }
  };

  return (
    <div className="position-relative" ref={dropdownRef}>
      <Form.Control
        type="text"
        placeholder={placeholder || "Nhập địa chỉ quán ăn"}
        value={query}
        disabled={disabled}
        isInvalid={isInvalid}
        autoComplete="off"
        onChange={(e) => {
          setQuery(e.target.value);
          setShowDropdown(true);
          if (onChangeText) onChangeText(e.target.value);
        }}
        onFocus={() => {
          if (query.trim().length >= 3) {
            setShowDropdown(true);
          }
        }}
      />

      {isLoading && (
        <div className="position-absolute top-50 end-0 translate-middle-y me-2">
          <Spinner animation="border" size="sm" variant="secondary" />
        </div>
      )}

      {showDropdown && suggestions.length > 0 && (
        <ul
          className="list-group position-absolute w-100 mt-1 shadow-lg bg-white rounded"
          style={{ zIndex: 1050, maxHeight: "250px", overflowY: "auto" }}
        >
          {suggestions.map((item) => (
            <li
              key={item.mapboxId}
              className="list-group-item list-group-item-action text-start py-2"
              style={{ cursor: "pointer" }}
              onClick={() => handleSelect(item)}
            >
              <div className="fw-semibold text-dark">{item.name}</div>
              <small className="text-muted">{item.fullAddress}</small>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default AddressSearchInput;
