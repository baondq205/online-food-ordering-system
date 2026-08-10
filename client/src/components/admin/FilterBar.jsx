import { ArrowClockwiseIcon, SlidersHorizontalIcon } from "@phosphor-icons/react";
import SearchInput from "./SearchInput";
import { Button } from "react-bootstrap";

function FilterBar({ search, setSearch, children, onReset }) {
  return (
    <div className="filter-bar">
      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Tìm theo từ khóa..."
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