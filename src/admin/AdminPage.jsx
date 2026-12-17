import { useEffect, useMemo, useRef, useState } from "react";
import { getCsrfToken } from "../api/csrf";
import { uploadImage } from "../api/upload";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
  useParams,
} from "react-router";
import { sampleProducts } from "../data/sampleProducts";
import "./AdminPage.css";

const inventorySamples = [12, 0, 5, 3];
const sampleRows = sampleProducts.map((product, index) => ({
  ...product,
  stockQuantity: inventorySamples[index] ?? 0,
  isVisible: index !== 3,
  isSalePaused: false,
}));
const categories = [
  ...new Set(sampleProducts.map((product) => product.category)),
];
const newVariant = () => ({
  color: "",
  size: "",
  additionalPrice: "0",
  stockQuantity: "0",
});
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 서버와 같은 5MB
// 2차 기능 UI는 코드를 보존하고 현재 등록 화면에서만 숨깁니다.
const SHOW_PHASE_TWO_UI = false;
const SHOW_IMAGE_UPLOAD = true; // 이미지 업로드는 보이기

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="admin-page-heading">
      <div>
        <p className="admin-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {description && <p className="admin-page-description">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function AdminLayout() {
  const navigate = useNavigate();
  const [checked, setChecked] = useState(false); //검사 끝났나

  useEffect(() => {
    async function checkLogin() {
      const res = await fetch("/api/admin/me");
      if (!res.ok) {
        navigate("/admin/login", { replace: true }); // 손목밴드 없음->로그인으로
        return;
      }
      setChecked(true); // 손목밴드있음-> 통과
    }
    checkLogin();
  }, [navigate]);

  async function handleLogout() {
    const csrfToken = await getCsrfToken(); // 암구호 받아오기
    await fetch("/api/admin/logout", {
      method: "POST",
      headers: { "X-CSRF-TOKEN": csrfToken }, // 암구호 내기
    }); // 서버: 수첩버려줘
    navigate("/admin/login", { replace: true }); // 로그인 화면으로
  }
  if (!checked) return null; // 검사중에는 안보여줌

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link
          className="admin-brand"
          to="/admin/products"
          aria-label="FORMA HOME 관리자 상품 목록"
        >
          <span>FORMA HOME</span>
          <small>ADMIN</small>
        </Link>
        <div className="admin-sidebar-caption">MANAGEMENT</div>
        <nav className="admin-side-nav" aria-label="관리자 메뉴">
          <NavLink
            to="/admin/products"
            end
            className={({ isActive }) =>
              `admin-nav-link${isActive ? " is-active" : ""}`
            }
          >
            <span className="admin-nav-mark" aria-hidden="true">
              01
            </span>
            상품 목록
          </NavLink>
          <NavLink
            to="/admin/products/new"
            className={({ isActive }) =>
              `admin-nav-link${isActive ? " is-active" : ""}`
            }
          >
            <span className="admin-nav-mark" aria-hidden="true">
              02
            </span>
            상품 등록
          </NavLink>
          <span className="admin-nav-link is-disabled" aria-disabled="true">
            <span className="admin-nav-mark" aria-hidden="true">
              03
            </span>
            주문 관리 <small>준비 중</small>
          </span>
          <span className="admin-nav-link is-disabled" aria-disabled="true">
            <span className="admin-nav-mark" aria-hidden="true">
              04
            </span>
            견적 관리 <small>준비 중</small>
          </span>
        </nav>
        <Link className="admin-store-link" to="/">
          쇼핑몰 보기 <span aria-hidden="true">↗</span>
        </Link>
      </aside>

      <div className="admin-workspace">
        <header className="admin-topbar">
          <div>
            <span className="admin-topbar-dot" aria-hidden="true" />
            <span>FORMA HOME</span>
            <span className="admin-topbar-divider">/</span>
            <span>관리자</span>
          </div>
          <button
            type="button"
            className="admin-topbar-status"
            onClick={handleLogout}
          >
            로그아웃
          </button>
        </header>
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export function AdminProductList() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [products, setProducts] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();

  // 상품가져오기
  useEffect(() => {
    async function loadProducts() {
      const response = await fetch("/api/admin/products");
      const data = await response.json();
      setProducts(data);
    }
    loadProducts();
  }, []);

  useEffect(() => {
    async function loadCategories() {
      const response = await fetch("/api/categories");
      const data = await response.json();
      setCategoryOptions(data);
    }
    loadCategories();
  }, []);

  // 베스트 선택
  async function handleToggleBest(product) {
    const csrfToken = await getCsrfToken(); // 암구호
    const res = await fetch(`/api/admin/products/${product.id}/best`, {
      method: "PATCH",
      headers: { "X-CSRF-TOKEN": csrfToken },
    });
    const data = await res.json();

    if (!res.ok) {
      // 400
      alert(data.message ?? "4개를 초과했어요");
      return;
    }
    setProducts(
      (
        current, // 바뀐 상품만 갈아끼우기
      ) =>
        current.map((item) =>
          item.id === data.id
            ? { ...data, stockQuantity: item.stockQuantity }
            : item,
        ),
    );
  }

  // 상품 삭제
  async function handleDelete(product) {
    if (!window.confirm(`'${product.name}' 상품을 삭제할까요?`)) return;

    const csrfToken = await getCsrfToken(); // 암구호
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "DELETE",
      headers: { "X-CSRF-TOKEN": csrfToken },
    });

    if (res.status !== 204) {
      const data = await res.json().catch(() => ({}));
      alert(data.message ?? "삭제하지 못했어요");
      return;
    }

    // 화면에서 지운 상품만 빼기
    setProducts((current) => current.filter((item) => item.id !== product.id));
  }

  // 카테고리별 검색 useMemo: 상태가 바뀔때마다 새로 필터링
  const filteredProducts = useMemo(
    () =>
      products.filter((product) => {
        const query = search.trim().toLocaleLowerCase();

        const productCategoryName =
          categoryOptions.find((item) => item.id === product.categoryId)
            ?.name ?? "";

        const matchesSearch =
          !query ||
          `${product.id} ${product.name} ${productCategoryName}`
            .toLocaleLowerCase()
            .includes(query);

        const matchesCategory =
          category === "all" || String(product.categoryId) === category;

        const matchesStatus =
          status === "all" ||
          (status === "visible" && product.isVisible) ||
          (status === "hidden" && !product.isVisible) ||
          (status === "paused" && product.isSalePaused) ||
          (status === "soldout" && product.stockQuantity === 0);
        return matchesSearch && matchesCategory && matchesStatus;
      }),
    [products, categoryOptions, search, category, status],
  );

  return (
    <>
      <PageHeading
        eyebrow="PRODUCT MANAGEMENT"
        title="상품 목록"
        description="상품 정보를 확인하고 등록 화면으로 이동합니다."
        action={
          <Link
            className="admin-button admin-button--primary"
            to="/admin/products/new"
          >
            상품 등록 <span aria-hidden="true">＋</span>
          </Link>
        }
      />
      {location.state?.successMessage && (
        <p className="admin-form-message" role="status">
          {location.state.successMessage}
        </p>
      )}
      <div className="admin-preview-note" role="note">
        <span className="admin-note-label">DB</span>
        <p>
          상품 목록은 API에서 불러옵니다. 기본 옵션 재고는 상품과 함께
          저장됩니다.
        </p>
      </div>

      <section className="admin-list-section" aria-label="상품 검색 및 목록">
        <div className="admin-list-toolbar">
          <label className="admin-search-field">
            <span className="admin-visually-hidden">상품 검색</span>
            <span aria-hidden="true">⌕</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="상품명, 상품번호 검색"
            />
          </label>
          <label className="admin-select-field">
            <span className="admin-visually-hidden">카테고리 필터</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="all">전체 카테고리</option>
              {categoryOptions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label className="admin-select-field">
            <span className="admin-visually-hidden">판매 상태 필터</span>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="all">전체 상태</option>
              <option value="visible">공개</option>
              <option value="hidden">비공개</option>
              <option value="paused">판매중지</option>
              <option value="soldout">품절</option>
            </select>
          </label>
          <span className="admin-result-count">
            총 <strong>{filteredProducts.length}</strong>개
          </span>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-product-table">
            <thead>
              <tr>
                <th scope="col">상품</th>
                <th scope="col">상품번호</th>
                <th scope="col">카테고리</th>
                <th scope="col">가격</th>
                <th scope="col">재고 상태</th>
                <th scope="col">공개</th>
                <th scope="col">판매</th>
                <th scope="col">
                  <span className="admin-visually-hidden">관리</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {/* map: 상품 배열을 하나씩 꺼내 화면요소로 바꾸는 기능... 필터를 통과한 filteredProducts 안의 상품들을
              하나씩 꺼내 tr로 만듬 = 카테고리 상품 다 꺼내  */}
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td>
                    <Link
                      className="admin-product-cell"
                      to={`/products/${product.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img src={product.thumbnailUrl} alt="" />
                      <span>{product.name}</span>
                    </Link>
                  </td>
                  <td className="admin-number">
                    {/* id가 5자리고 앞을 0으로 채운다 */}
                    {String(product.id).padStart(5, "0")}
                  </td>
                  <td>
                    {/* 카테고리 목록에서 상품의 categoryId와 같은 ID를 찾아 이름을 보여줘.
                    못 찾았으면 ?? 뒤의 “카테고리 ID”를 보여줘.*/}
                    {categoryOptions.find(
                      (item) => item.id === product.categoryId,
                    )?.name ?? `카테고리 ${product.categoryId}`}
                  </td>
                  <td className="admin-number">
                    {product.basePrice.toLocaleString("ko-KR")}원
                  </td>
                  <td>
                    <span
                      className={`admin-status${product.stockQuantity === 0 ? " is-muted" : ""}`}
                    >
                      {product.stockQuantity === 0
                        ? "품절"
                        : `${product.stockQuantity}개`}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`admin-status${product.isVisible ? "" : " is-muted"}`}
                    >
                      {product.isVisible ? "공개" : "비공개"}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`admin-status${product.isSalePaused ? " is-muted" : ""}`}
                    >
                      {product.isSalePaused ? "중지" : "판매중"}
                    </span>
                  </td>
                  <td>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        onClick={() => handleToggleBest(product)}
                      >
                        {/* 켜져 있으면 ★, 꺼져 있으면 ☆ */}
                        {product.isBest ? "★ 베스트 " : "☆ 베스트"}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/admin/products/${product.id}/edit`)
                        }
                      >
                        수정
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
                      >
                        삭제
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td className="admin-empty-state" colSpan="8">
                    검색 조건에 맞는 상품이 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="admin-table-footnote">
          수정 화면은 샘플 데이터로 미리 볼 수 있으며, 저장·삭제는 백엔드 연결
          후 사용할 수 있습니다.
        </p>
      </section>
    </>
  );
}

export function AdminProductForm() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(productId);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [basePrice, setBasePrice] = useState("");
  const [loadError, setLoadError] = useState(""); // 수정할 상품을 못 불러왔을 때

  const [discountPrice, setDiscountPrice] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [description, setDescription] = useState("");
  const [detailFiles, setDetailFiles] = useState([]);
  const [hasOptions, setHasOptions] = useState(false);
  const [variants, setVariants] = useState([newVariant()]);
  const [metroFee, setMetroFee] = useState("0");
  const [otherFee, setOtherFee] = useState("0");
  const [isVisible, setIsVisible] = useState(true);
  const [isSalePaused, setIsSalePaused] = useState(false);
  const [isBest, setIsBest] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const thumbnailInput = useRef(null);
  const detailImageUrls = useRef([]);
  const [categoryOptions, setCategoryOptions] = useState([]);

  useEffect(
    () => () => {
      if (thumbnail.startsWith("blob:")) URL.revokeObjectURL(thumbnail);
    },
    [thumbnail],
  );
  useEffect(
    () => () =>
      detailImageUrls.current.forEach((url) => URL.revokeObjectURL(url)),
    [],
  );
  useEffect(() => {
    async function loadCategories() {
      const response = await fetch("/api/categories");
      const data = await response.json();
      setCategoryOptions(data);
    }
    loadCategories();
  }, []);

  // 수정 화면: 기존 상품 정보를 불러와서 칸 채우기
  useEffect(() => {
    if (!isEditing) return; // 등록 화면이면 할 일 없음

    async function loadProduct() {
      const response = await fetch(`/api/admin/products/${productId}`);
      if (!response.ok) {
        setLoadError("상품을 찾을 수 없습니다.");
        return;
      }
      const p = await response.json();
      setCategory(String(p.categoryId));
      setName(p.name);
      setBasePrice(String(p.basePrice));
      setDiscountPrice(p.discountPrice == null ? "" : String(p.discountPrice));
      setThumbnail(p.thumbnailUrl);
      setDescription(p.description ?? "");
      setIsVisible(p.isVisible);
      setIsSalePaused(p.isSalePaused);
      setIsBest(p.isBest);
      setMetroFee(String(p.shippingFeeMetro));
      setOtherFee(String(p.shippingFeeOther));
      setVariants([
        { ...newVariant(), stockQuantity: String(p.stockQuantity ?? 0) },
      ]);
    }
    loadProduct();
  }, [isEditing, productId]);

  const setVariantField = (index, field, value) => {
    setVariants((current) =>
      current.map((variant, row) =>
        row === index ? { ...variant, [field]: value } : variant,
      ),
    );
    setMessage("");
  };

  const handleThumbnail = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrors((current) => ({
        ...current,
        thumbnail: "이미지 파일을 선택해 주세요.",
      }));
      event.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setErrors((current) => ({
        ...current,
        thumbnail: "이미지는 5MB 이하만 선택할 수 있습니다.",
      }));
      event.target.value = "";
      return;
    }

    try {
      const url = await uploadImage(file); // 서버에 올리고 주소 받기
      setThumbnail(url); // 입력칸과 미리보기에 주소 넣기
      setErrors((current) => ({ ...current, thumbnail: "" }));
      setMessage("");
    } catch (error) {
      setErrors((current) => ({ ...current, thumbnail: error.message }));
    } finally {
      event.target.value = ""; // 같은 파일을 다시 고를 수 있게 비우기
    }
  };

  const removeThumbnail = () => {
    setThumbnail("");
    if (thumbnailInput.current) thumbnailInput.current.value = "";
    setErrors((current) => ({ ...current, thumbnail: "" }));
  };

  // 상세페이지 버튼
  const handleDetailImages = async (event) => {
    const files = Array.from(event.target.files ?? []); // 고른 파일들을 배열로
    event.target.value = ""; // 같은 파일을 다시 고를 수 있게 비우기

    const rejected = []; // 실패한 파일 메시지
    const tags = []; // 성공한 사진의 HTML

    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        rejected.push(`${file.name}: 이미지 형식이 아님`);
        continue;
      }
      if (file.size > MAX_IMAGE_SIZE) {
        rejected.push(`${file.name}: 5MB 초과`);
        continue;
      }
      try {
        const url = await uploadImage(file); // 한 장 업로드
        tags.push(`<p class="center"><img src="${url}" alt=""></p>`);
      } catch (error) {
        rejected.push(`${file.name}: ${error.message}`);
      }
    }

    // 성공한 사진 HTML을 상세 설명 끝에 붙이기
    if (tags.length > 0) {
      setDescription((current) =>
        current ? `${current}\n${tags.join("\n")}` : tags.join("\n"),
      );
    }
    setErrors((current) => ({
      ...current,
      detailImages: rejected.join(" · "),
    }));
  };

  const removeDetailImage = (file) => {
    URL.revokeObjectURL(file.url);
    detailImageUrls.current = detailImageUrls.current.filter(
      (url) => url !== file.url,
    );
    setDetailFiles((current) => current.filter((item) => item.id !== file.id));
  };

  const validate = () => {
    const next = {};
    const price = Number(basePrice);
    const discount = discountPrice === "" ? null : Number(discountPrice);
    if (!name.trim()) next.name = "상품명을 입력해 주세요.";
    if (!category) next.category = "카테고리를 선택해 주세요.";
    if (basePrice === "" || !Number.isFinite(price) || price < 0)
      next.basePrice = "정상가는 0 이상으로 입력해 주세요.";
    if (
      discount !== null &&
      (!Number.isFinite(discount) || discount < 0 || discount > price)
    )
      next.discountPrice = "판매가는 0 이상, 정상가 이하여야 합니다.";
    if (!thumbnail.trim()) next.thumbnail = "대표 이미지 주소를 입력해 주세요.";
    else if (thumbnail.trim().length > 500)
      next.thumbnail = "이미지 주소는 500자 이하여야 합니다.";
    if (
      metroFee === "" ||
      !Number.isFinite(Number(metroFee)) ||
      Number(metroFee) < 0
    )
      next.metroFee = "수도권 배송비를 0 이상으로 입력해 주세요.";
    if (
      otherFee === "" ||
      !Number.isFinite(Number(otherFee)) ||
      Number(otherFee) < 0
    )
      next.otherFee = "지방 배송비를 0 이상으로 입력해 주세요.";

    const combinations = new Set();
    variants.forEach((variant, index) => {
      const extra = Number(variant.additionalPrice);
      const stock = Number(variant.stockQuantity);
      if (
        variant.additionalPrice === "" ||
        !Number.isFinite(extra) ||
        extra < 0
      )
        next[`extra-${index}`] = "추가금은 0 이상이어야 합니다.";
      if (variant.stockQuantity === "" || !Number.isInteger(stock) || stock < 0)
        next[`stock-${index}`] = "재고는 0 이상의 정수로 입력해 주세요.";
      if (hasOptions) {
        const color = variant.color.trim();
        const size = variant.size.trim();
        if (!color && !size)
          next[`combination-${index}`] = "색상 또는 사이즈를 입력해 주세요.";
        const key = `${color.toLocaleLowerCase()}\u0000${size.toLocaleLowerCase()}`;
        if (combinations.has(key))
          next[`combination-${index}`] = "같은 옵션 조합이 이미 있습니다.";
        combinations.add(key);
      }
    });
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (!validate()) {
      setMessage("입력 항목을 확인해 주세요.");
      setMessageIsError(true);
      return;
    }

    const payload = {
      categoryId: Number(category),
      name: name.trim(),
      basePrice: Number(basePrice),
      discountPrice: discountPrice === "" ? null : Number(discountPrice),
      thumbnailUrl: thumbnail.trim(),
      description: description.trim() || null,
      isVisible,
      isSalePaused,
      isBest,
      shippingFeeMetro: Number(metroFee),
      shippingFeeOther: Number(otherFee),
      stockQuantity: Number(variants[0].stockQuantity),
    };

    setIsSubmitting(true);
    setMessage("");
    setMessageIsError(false);

    // 등록요청
    try {
      const csrfToken = await getCsrfToken(); // 암구호 받기

      const url = isEditing
        ? `/api/admin/products/${productId}` // 수정
        : "/api/admin/products"; // 등록

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-TOKEN": csrfToken, //암구호 내기
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        navigate("/admin/products", {
          state: {
            successMessage: isEditing
              ? "상품이 수정되었습니다."
              : "상품이 등록되었습니다.",
          },
        });
        return;
      }

      // 응답 json을 객체로 바꿈, 본문이 비어 못 읽으면 빈객체 {}로 오류로 멈추지 않게함
      const responseData = await response.json().catch(() => ({}));

      if (response.status === 400) {
        // 백앤드의 고객센터 1. 판매가, 3.없는카테고리.... 백엔드에 정한 글 을 가져온다
        if (typeof responseData.message === "string") {
          setErrors({});
          setMessage(responseData.message);
          setMessageIsError(true);
          return;
        }

        const apiFieldToFormField = {
          categoryId: "category", // 서버이름 -> 화면이름
          thumbnailUrl: "thumbnail",
          shippingFeeMetro: "metroFee",
          shippingFeeOther: "otherFee",
          stockQuantity: "stock-0",
        };
        const fieldErrors = {};
        Object.entries(responseData).forEach(([field, errorMessage]) => {
          const formField = apiFieldToFormField[field] ?? field;
          if (typeof errorMessage === "string") {
            fieldErrors[formField] = errorMessage;
          }
        });
        setErrors(fieldErrors);
        setMessage("입력 항목을 확인해 주세요.");
        setMessageIsError(true);
        return;
      }

      setMessage("잠시 후 다시 시도해 주세요.");
      setMessageIsError(true);
    } catch {
      setMessage("잠시 후 다시 시도해 주세요.");
      setMessageIsError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadError) {
    return (
      <>
        <PageHeading
          eyebrow="PRODUCT MANAGEMENT"
          title="상품을 찾을 수 없습니다."
        />
        <button
          className="admin-button"
          type="button"
          onClick={() => navigate("/admin/products")}
        >
          상품 목록으로
        </button>
      </>
    );
  }

  return (
    <>
      <PageHeading
        eyebrow="PRODUCT MANAGEMENT"
        title={isEditing ? "상품 수정" : "상품 등록"}
        description={
          isEditing
            ? "샘플 상품 수정 화면입니다. 변경 내용은 저장되지 않습니다."
            : "상품 기본 정보를 입력합니다."
        }
        action={
          <Link className="admin-text-link" to="/admin/products">
            ← 상품 목록
          </Link>
        }
      />
      <form className="admin-product-form" onSubmit={handleSubmit} noValidate>
        <section className="admin-form-section">
          <div className="admin-form-section-heading">
            <span>01</span>
            <div>
              <h2>기본정보</h2>
              <p>상품을 구분하는 기본 항목입니다.</p>
            </div>
          </div>
          <div className="admin-form-grid">
            <label className="admin-field">
              <span>
                카테고리 <b>*</b>
              </span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                aria-invalid={Boolean(errors.category)}
              >
                <option value="">카테고리를 선택해 주세요</option>
                {categoryOptions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
              {errors.category && (
                <small className="admin-field-error">{errors.category}</small>
              )}
            </label>
            <label className="admin-field admin-field--wide">
              <span>
                상품명 <b>*</b>
              </span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={200}
                placeholder="상품명을 입력해 주세요"
                aria-invalid={Boolean(errors.name)}
              />
              {errors.name && (
                <small className="admin-field-error">{errors.name}</small>
              )}
            </label>
          </div>
        </section>

        <section className="admin-form-section">
          <div className="admin-form-section-heading">
            <span>02</span>
            <div>
              <h2>가격정보</h2>
              <p>판매가는 선택 입력이며 정상가보다 높을 수 없습니다.</p>
            </div>
          </div>
          <div className="admin-form-grid admin-form-grid--three">
            <label className="admin-field">
              <span>
                정상가격 <b>*</b>
              </span>
              <div className="admin-input-suffix">
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={basePrice}
                  onChange={(event) => setBasePrice(event.target.value)}
                  placeholder="0"
                  aria-invalid={Boolean(errors.basePrice)}
                />
                <span>원</span>
              </div>
              {errors.basePrice && (
                <small className="admin-field-error">{errors.basePrice}</small>
              )}
            </label>
            <label className="admin-field">
              <span>판매가격</span>
              <div className="admin-input-suffix">
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={discountPrice}
                  onChange={(event) => setDiscountPrice(event.target.value)}
                  placeholder="미입력"
                  aria-invalid={Boolean(errors.discountPrice)}
                />
                <span>원</span>
              </div>
              {errors.discountPrice && (
                <small className="admin-field-error">
                  {errors.discountPrice}
                </small>
              )}
            </label>
          </div>
        </section>

        <section className="admin-form-section">
          <div className="admin-form-section-heading">
            <span>03</span>
            <div>
              <h2>대표 이미지</h2>
              <p>이미지 주소를 입력하면 미리보기가 표시됩니다.</p>
            </div>
          </div>
          <div className="admin-image-upload-row">
            <div className="admin-image-preview">
              {thumbnail ? (
                <img src={thumbnail} alt="대표 이미지 미리보기" />
              ) : (
                <span>이미지 없음</span>
              )}
            </div>
            <div className="admin-upload-actions">
              <label
                className="admin-field admin-image-url-field"
                style={{ width: "min(100%, 420px)" }}
              >
                <span>
                  대표 이미지 주소 <b>*</b>
                </span>
                <input
                  type="text"
                  value={thumbnail}
                  onChange={(event) => {
                    setThumbnail(event.target.value);
                    setMessage("");
                  }}
                  maxLength={500}
                  placeholder="https://example.com/product.jpg"
                  aria-invalid={Boolean(errors.thumbnail)}
                />
              </label>
              {errors.thumbnail && (
                <small className="admin-field-error">{errors.thumbnail}</small>
              )}
              {/* 2차 이미지 파일 선택 UI 보존: 현재는 화면에서 숨김 */}
              {SHOW_IMAGE_UPLOAD && (
                <>
                  <input
                    ref={thumbnailInput}
                    className="admin-visually-hidden"
                    type="file"
                    accept="image/*"
                    onChange={handleThumbnail}
                    aria-label="대표 이미지 선택"
                  />
                  <button
                    className="admin-button"
                    type="button"
                    onClick={() => thumbnailInput.current?.click()}
                  >
                    {thumbnail ? "이미지 변경" : "이미지 선택"}
                  </button>
                  {thumbnail && (
                    <button
                      className="admin-text-button"
                      type="button"
                      onClick={removeThumbnail}
                    >
                      이미지 제거
                    </button>
                  )}
                  <small>이미지 파일 · 10MB 이하</small>
                </>
              )}
            </div>
          </div>
        </section>

        <section className="admin-form-section">
          <div className="admin-form-section-heading">
            <span>04</span>
            <div>
              <h2>상세정보</h2>
              <p>HTML 입력란입니다. 편집기는 추후 연결할 수 있습니다.</p>
            </div>
          </div>
          <label className="admin-field">
            <span>상세 설명 HTML</span>
            <textarea
              className="admin-html-input"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={7}
              placeholder={"<p>상품 상세 설명을 입력해 주세요.</p>"}
            />
          </label>
          {/* 2차 상세 이미지 UI 보존: 현재는 화면에서 숨김 */}
          {SHOW_IMAGE_UPLOAD && (
            <>
              <div className="admin-detail-upload">
                <div>
                  <strong>상세 이미지</strong>
                  <p>
                    사진을 고르면 업로드 후 상세 설명에 가운데 정렬로 자동
                    추가됩니다. (jpg, png, webp · 5MB 이하)
                  </p>
                </div>
                <label className="admin-button admin-file-button">
                  이미지 파일 선택
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={handleDetailImages}
                  />
                </label>
              </div>
              {errors.detailImages && (
                <p className="admin-field-error">{errors.detailImages}</p>
              )}
              {detailFiles.length > 0 && (
                <ul className="admin-detail-file-list">
                  {detailFiles.map((file) => (
                    <li key={file.id}>
                      <img src={file.url} alt="" />
                      <span>{file.name}</span>
                      <button
                        type="button"
                        onClick={() => removeDetailImage(file)}
                      >
                        제거
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </section>

        <section className="admin-form-section">
          <div className="admin-form-section-heading">
            <span>05</span>
            <div>
              <h2>기본 옵션 재고</h2>
              <p>현재는 기본 옵션의 재고 수량을 등록합니다.</p>
            </div>
          </div>
          <label className="admin-field" style={{ maxWidth: 360 }}>
            <span>
              재고 수량 <b>*</b>
            </span>
            <input
              type="number"
              min="0"
              step="1"
              value={variants[0].stockQuantity}
              onChange={(event) =>
                setVariantField(0, "stockQuantity", event.target.value)
              }
              aria-invalid={Boolean(errors["stock-0"])}
            />
            {errors["stock-0"] && (
              <small className="admin-field-error">{errors["stock-0"]}</small>
            )}
          </label>
          {/* 2차 다중 옵션 UI 보존: 현재는 화면에서 숨김 */}
          {SHOW_PHASE_TWO_UI && (
            <>
              <label className="admin-option-toggle">
                <input
                  type="checkbox"
                  checked={hasOptions}
                  onChange={(event) => {
                    setHasOptions(event.target.checked);
                    setVariants([newVariant()]);
                    setErrors((current) => ({ ...current, variants: "" }));
                    setMessage("");
                  }}
                />
                <span>고객이 선택하는 색상·사이즈 옵션이 있습니다.</span>
              </label>
              {!hasOptions && (
                <p className="admin-inline-note">
                  옵션이 없는 상품은 DB에 기본 옵션 행 하나를 만들며, 고객에게
                  선택창은 표시하지 않습니다.
                </p>
              )}
              <div className="admin-variant-table-wrap">
                <table className="admin-variant-table">
                  <thead>
                    <tr>
                      <th>옵션</th>
                      <th>색상</th>
                      <th>사이즈</th>
                      <th>추가금</th>
                      <th>재고</th>
                      {hasOptions && (
                        <th>
                          <span className="admin-visually-hidden">행 삭제</span>
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {variants.map((variant, index) => (
                      <tr key={index}>
                        <td className="admin-variant-row-label">
                          {hasOptions ? `조합 ${index + 1}` : "기본 옵션"}
                        </td>
                        <td>
                          {hasOptions ? (
                            <>
                              <input
                                value={variant.color}
                                onChange={(event) =>
                                  setVariantField(
                                    index,
                                    "color",
                                    event.target.value,
                                  )
                                }
                                placeholder="예: 오크"
                                aria-label={`조합 ${index + 1} 색상`}
                              />
                              {errors[`combination-${index}`] && (
                                <small className="admin-field-error">
                                  {errors[`combination-${index}`]}
                                </small>
                              )}
                            </>
                          ) : (
                            <span className="admin-option-empty">
                              선택 없음
                            </span>
                          )}
                        </td>
                        <td>
                          {hasOptions ? (
                            <input
                              value={variant.size}
                              onChange={(event) =>
                                setVariantField(
                                  index,
                                  "size",
                                  event.target.value,
                                )
                              }
                              placeholder="예: 120cm"
                              aria-label={`조합 ${index + 1} 사이즈`}
                            />
                          ) : (
                            <span className="admin-option-empty">
                              선택 없음
                            </span>
                          )}
                        </td>
                        <td>
                          <div className="admin-table-input-suffix">
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={variant.additionalPrice}
                              onChange={(event) =>
                                setVariantField(
                                  index,
                                  "additionalPrice",
                                  event.target.value,
                                )
                              }
                              aria-label={`${hasOptions ? `조합 ${index + 1}` : "기본 옵션"} 추가금`}
                            />
                            <span>원</span>
                          </div>
                          {errors[`extra-${index}`] && (
                            <small className="admin-field-error">
                              {errors[`extra-${index}`]}
                            </small>
                          )}
                        </td>
                        <td>
                          <div className="admin-table-input-suffix">
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={variant.stockQuantity}
                              onChange={(event) =>
                                setVariantField(
                                  index,
                                  "stockQuantity",
                                  event.target.value,
                                )
                              }
                              aria-label={`${hasOptions ? `조합 ${index + 1}` : "기본 옵션"} 재고`}
                            />
                            <span>개</span>
                          </div>
                          {errors[`stock-${index}`] && (
                            <small className="admin-field-error">
                              {errors[`stock-${index}`]}
                            </small>
                          )}
                        </td>
                        {hasOptions && (
                          <td>
                            <button
                              className="admin-remove-row"
                              type="button"
                              disabled={variants.length === 1}
                              onClick={() =>
                                setVariants((current) =>
                                  current.filter((_, row) => row !== index),
                                )
                              }
                            >
                              삭제
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {hasOptions && (
                <button
                  className="admin-add-row"
                  type="button"
                  onClick={() =>
                    setVariants((current) => [...current, newVariant()])
                  }
                >
                  ＋ 옵션 조합 추가
                </button>
              )}
            </>
          )}
        </section>

        <section className="admin-form-section">
          <div className="admin-form-section-heading">
            <span>06</span>
            <div>
              <h2>배송정보</h2>
              <p>지역별 배송비를 입력합니다.</p>
            </div>
          </div>
          <div className="admin-form-grid admin-form-grid--two">
            <label className="admin-field">
              <span>
                수도권 배송비 <b>*</b>
              </span>
              <div className="admin-input-suffix">
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={metroFee}
                  onChange={(event) => setMetroFee(event.target.value)}
                  aria-invalid={Boolean(errors.metroFee)}
                />
                <span>원</span>
              </div>
              {errors.metroFee && (
                <small className="admin-field-error">{errors.metroFee}</small>
              )}
            </label>
            <label className="admin-field">
              <span>
                지방 배송비 <b>*</b>
              </span>
              <div className="admin-input-suffix">
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={otherFee}
                  onChange={(event) => setOtherFee(event.target.value)}
                  aria-invalid={Boolean(errors.otherFee)}
                />
                <span>원</span>
              </div>
              {errors.otherFee && (
                <small className="admin-field-error">{errors.otherFee}</small>
              )}
            </label>
          </div>
        </section>

        <section className="admin-form-section">
          <div className="admin-form-section-heading">
            <span>07</span>
            <div>
              <h2>판매 설정</h2>
              <p>공개 여부와 판매중지 여부를 별도로 관리합니다.</p>
            </div>
          </div>
          <div className="admin-checkbox-row">
            <label>
              <input
                type="checkbox"
                checked={isVisible}
                onChange={(event) => setIsVisible(event.target.checked)}
              />{" "}
              상품 공개
            </label>
            <label>
              <input
                type="checkbox"
                checked={isSalePaused}
                onChange={(event) => setIsSalePaused(event.target.checked)}
              />{" "}
              판매 중지
            </label>
            <label>
              <input
                type="checkbox"
                checked={isBest}
                onChange={(event) => setIsBest(event.target.checked)}
              />{" "}
              베스트
            </label>
          </div>
        </section>

        <div className="admin-form-footer">
          <button
            className="admin-button"
            type="button"
            onClick={() => navigate("/admin/products")}
          >
            취소
          </button>
          <button
            className="admin-button admin-button--primary"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "등록 중..."
              : isEditing
                ? "수정 내용 확인"
                : "상품 등록"}
          </button>
        </div>
        {message && (
          <p
            className={`admin-form-message${messageIsError ? " is-error" : ""}`}
            role="status"
          >
            {message}
          </p>
        )}
        <p className="admin-form-disclaimer">
          {isEditing
            ? "상품 수정 저장은 아직 연결되지 않았습니다."
            : "등록하면 상품 정보와 기본 옵션 재고가 API를 통해 DB에 저장됩니다."}
        </p>
      </form>
    </>
  );
}
