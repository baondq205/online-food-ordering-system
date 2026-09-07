import { ArrowClockwiseIcon, SlidersHorizontalIcon } from "@phosphor-icons/react";
import SearchInput from "./SearchInput";
import { Button } from "react-bootstrap";

function FilterBar({
  search,
  setSearch,
  children,
  onReset,
  placeholder = "Tìm theo từ khóa...",
  searchWidth,
  className = "",
}) {
  return (
    <div className={`filter-bar ${className}`.trim()}>
      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder={placeholder}
        style={searchWidth ? { width: searchWidth, maxWidth: searchWidth, flex: `0 1 ${searchWidth}` } : undefined}
      />
      <div className="filter-controls">
        <SlidersHorizontalIcon size={18} aria-hidden="true" />
        {children}
        <Button variant="link" onClick={onReset}>
          <ArrowClockwiseIcon size={16} /> Đặt lại
        </Button>
      </div>
    </div>
  );
}

export default FilterBar;