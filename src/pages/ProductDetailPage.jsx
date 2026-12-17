import { useState, useEffect } from "react";
import { Link, useParams } from "react-router";
import { cleanDescription } from "../utils/sanitize";
import Header from "../components/Header";
import Footer from "../components/Footer";
import "./ProductDetailPage.css";

export default function ProductDetailPage() {
  const [product, setProduct] = useState(null);
  const [status, setStatus] = useState("loading"); // 'loading' | 'ready' | 'notfound'
  const [activeTab, setActiveTab] = useState("detail");
  // TODO(사용자 작성): 사이트 설정 API로 문구 받아오기 → setShippingNotice
  // eslint-disable-next-line no-unused-vars
  const [shippingNotice, setShippingNotice] = useState(
    "가구 특성상 주문 후 제작·배송까지 2~4주가 걸릴 수 있습니다.\n수도권/지방 배송비는 상품 정보의 배송비를 따릅니다.\n제품 하자가 아닌 단순 변심 교환·반품은 왕복 배송비가 부과됩니다.",
  );

  const { id } = useParams();

  useEffect(() => {
    async function loadprodcut() {
      const res = await fetch(`/api/products/${id}`);
      if (!res.ok) {
        setStatus("notfound");
        return;
      }
      const data = await res.json();
      setProduct(data);
      setStatus("ready");
    }
    loadprodcut();
  }, [id]);

  // TODO(사용자 작성): useParams()로 URL에서 상품 id 꺼내기
  // TODO(사용자 작성): useEffect 안에서 GET /api/products/{id} 호출 → setProduct, setStatus
  const soldOut =
    product != null &&
    product.stockQuantity != null &&
    product.stockQuantity <= 0;
  const salePaused = product != null && product.isSalePaused === true;
  return (
    <>
      <Header />
      <main className="product-detail-page">
        {status === "loading" && (
          <p className="product-detail-message" role="status">
            불러오는 중...
          </p>
        )}

        {status === "notfound" && (
          <section className="product-detail-message" aria-live="polite">
            <p>상품을 찾을 수 없어요</p>
            <Link to="/">메인으로</Link>
          </section>
        )}

        {status === "ready" && product && (
          <div className="product-detail-layout">
            <div className="product-detail-image">
              <img src={product.thumbnailUrl} alt={product.name} />
            </div>

            <section
              className="product-detail-info"
              aria-labelledby="product-detail-name"
            >
              <p className="product-detail-brand">FORMA HOME</p>
              <h1 id="product-detail-name">{product.name}</h1>
              <div className="product-detail-divider" />

              <dl className="product-detail-facts">
                <div className="product-detail-fact product-detail-sale-price">
                  <dt>판매가</dt>
                  <dd>
                    {(product.discountPrice != null
                      ? product.discountPrice
                      : product.basePrice
                    ).toLocaleString("ko-KR")}
                    원
                  </dd>
                </div>
                {product.discountPrice != null && (
                  <div className="product-detail-fact">
                    <dt>정상가</dt>
                    <dd className="product-detail-base-price">
                      {product.basePrice.toLocaleString("ko-KR")}원
                    </dd>
                  </div>
                )}
                <div className="product-detail-fact">
                  <dt>수도권 배송비</dt>
                  <dd>{product.shippingFeeMetro.toLocaleString("ko-KR")}원</dd>
                </div>
                <div className="product-detail-fact">
                  <dt>지방 배송비</dt>
                  <dd>{product.shippingFeeOther.toLocaleString("ko-KR")}원</dd>
                </div>
                {soldOut && (
                  <div className="product-detail-fact">
                    <dt>재고</dt>
                    <dd>품절</dd>
                  </div>
                )}
              </dl>

              <div className="product-detail-divider product-detail-divider--after-facts" />

              <div className="product-detail-actions">
                <button
                  className="product-detail-buy"
                  type="button"
                  disabled={soldOut || salePaused}
                >
                  {salePaused ? "판매중지" : soldOut ? "품절" : "구매하기"}
                </button>
                <button className="product-detail-inquiry" type="button">
                  맞춤 제작 문의
                </button>
              </div>
            </section>

            <nav className="product-detail-tabs" aria-label="상품 상세 메뉴">
              <a
                href="#detail"
                className={activeTab === "detail" ? "is-active" : ""}
                onClick={() => setActiveTab("detail")}
              >
                상품상세정보
              </a>
              <a
                href="#review"
                className={activeTab === "review" ? "is-active" : ""}
                onClick={() => setActiveTab("review")}
              >
                리뷰
              </a>
              <a
                href="#shipping"
                className={activeTab === "shipping" ? "is-active" : ""}
                onClick={() => setActiveTab("shipping")}
              >
                배송·교환·반품정보
              </a>
            </nav>

            <section
              className="product-detail-copy"
              id="detail"
              aria-labelledby="product-description-title"
            >
              <h2 id="product-description-title">상품 상세</h2>
              {/* TODO(사용자 작성): DOMPurify로 정리 후 HTML 표시 (XSS 방지) */}
              <div
                className="product-detail-description"
                dangerouslySetInnerHTML={{
                  __html: cleanDescription(product.description),
                }}
              ></div>
            </section>

            <section
              className="product-detail-reviews"
              id="review"
              aria-labelledby="product-reviews-title"
            >
              <h2 id="product-reviews-title">리뷰</h2>
              <p>리뷰 기능은 준비 중입니다.</p>
              {/* 2차: 회원·주문 기능 이후 구매자만 리뷰 작성 */}
            </section>

            <section
              className="product-detail-delivery"
              id="shipping"
              aria-labelledby="product-delivery-title"
            >
              <h2 id="product-delivery-title">배송 · 교환 · 반품 안내</h2>
              <p>{shippingNotice}</p>
            </section>
          </div>
        )}

        <button
          type="button"
          className="product-detail-top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="맨 위로"
        >
          TOP
        </button>
      </main>
      <Footer />
    </>
  );
}
