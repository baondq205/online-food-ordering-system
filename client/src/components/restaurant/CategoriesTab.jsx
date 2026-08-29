import { useEffect, useRef } from "react";
import "./style/CategoriesTab.css";

function CategoriesTab({ categories, activeKey, onSelectCategory }) {
  const activeBtnRef = useRef(null);

  useEffect(() => {
    if (activeBtnRef.current) {
      activeBtnRef.current.scrollIntoView({
        behavior: "smooth",
        inline: "nearest",
        block: "nearest",
      });
    }
  }, [activeKey]);

  return (
    <div className="ct-bar">
      <div className="ct-scroll">
        {categories.map((cate) => {
          const isActive = String(activeKey) === String(cate.id);
          return (
            <button
              key={cate.id}
              ref={isActive ? activeBtnRef : null}
              className={`ct-btn ${isActive ? "ct-btn--active" : ""}`}
              onClick={() => onSelectCategory(cate.id)}
            >
              {cate.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default CategoriesTab;

