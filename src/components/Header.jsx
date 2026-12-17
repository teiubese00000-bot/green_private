import { useEffect, useRef } from "react";
import { Link } from "react-router";

const navigation = [
  { id: "shop", label: "SHOP", items: ["전체 상품", "카테고리별 상품"] },
  { id: "brand", label: "BRAND", items: ["브랜드 소개", "소재·제작 방식"] },
  {
    id: "guide",
    label: "ORDER GUIDE",
    items: ["일반 구매", "맞춤 제작", "배송·설치 안내"],
  },
  { id: "contact", label: "CONTACT", items: ["일반 문의", "맞춤 제작 상담"] },
];

export default function Header() {
  const headerRef = useRef(null);

  // 기본 details 요소로 터치·키보드 메뉴를 열고, Escape와 바깥 클릭으로 닫습니다.
  useEffect(() => {
    const header = headerRef.current;
    const closeMenus = () =>
      header.querySelectorAll("details[open]").forEach((menu) => {
        menu.open = false;
      });
    const handlePointerDown = (event) => {
      if (!header.contains(event.target)) closeMenus();
    };
    const handleKeyDown = (event) => {
      if (event.key !== "Escape" || !header.contains(document.activeElement))
        return;
      const openMenu = header.querySelector("details[open]");
      if (openMenu) {
        event.preventDefault();
        closeMenus();
        openMenu.querySelector("summary").focus();
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // 마우스를 사용하는 PC에서만 hover를 적용합니다. 모바일은 기본 터치를 유지합니다.
  const usesDesktopMouse = (event) =>
    event.pointerType === "mouse" &&
    window.matchMedia(
      "(min-width: 651px) and (hover: hover) and (pointer: fine)",
    ).matches;

  const handlePointerEnter = (event) => {
    if (usesDesktopMouse(event)) event.currentTarget.open = true;
  };

  const handlePointerLeave = (event) => {
    if (!usesDesktopMouse(event)) return;
    // 키보드로 메뉴 안을 탐색 중일 때는 마우스 이동만으로 닫지 않습니다.
    if (event.currentTarget.querySelector(":focus-visible")) return;
    event.currentTarget.open = false;
  };

  const handleBlur = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget))
      event.currentTarget.open = false;
  };

  const handleToggle = (event) => {
    const currentMenu = event.currentTarget;
    if (!currentMenu.open) return;
    headerRef.current.querySelectorAll("details[open]").forEach((menu) => {
      if (menu !== currentMenu) menu.open = false;
    });
  };

  const closeMenus = () => {
    headerRef.current.querySelectorAll("details[open]").forEach((menu) => {
      menu.open = false;
    });
  };

  return (
    <header className="site-header" ref={headerRef}>
      <div className="header-main container">
        <nav className="header-account" aria-label="회원 및 주문 메뉴">
                   <Link to="/admin/login" title="관리자 로그인">LOGIN</Link>
          <button type="button" disabled title="회원가입 준비 중">
            JOIN
          </button>
          <button type="button" disabled title="주문 조회 준비 중">
            ORDER
          </button>
          <button type="button" disabled title="장바구니 준비 중">
            CART
          </button>
        </nav>
        <Link
          className="header-wordmark"
          to="/"
          onClick={closeMenus}
          aria-label="FORMA HOME 메인"
        >
          FORMA HOME
        </Link>
      </div>
      <nav className="header-nav container" aria-label="주 메뉴">
        {navigation.map((menu) => (
          <details
            key={menu.id}
            className={`header-disclosure header-disclosure--${menu.id}`}
            onToggle={handleToggle}
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
            onBlur={handleBlur}
          >
            <summary>
              {menu.label}
              <span className="nav-chevron" aria-hidden="true" />
            </summary>
            <div className="header-dropdown">
              {menu.items.map((item) => (
                <button key={item} type="button" disabled>
                  {item}
                </button>
              ))}
              <p className="header-dropdown-notice">페이지 준비 중</p>
            </div>
          </details>
        ))}
      </nav>
    </header>
  );
}
