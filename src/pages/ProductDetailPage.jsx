import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router'
import { cleanDescription } from '../utils/sanitize'
import Header from '../components/Header'
import Footer from '../components/Footer'
import './ProductDetailPage.css'

export default function ProductDetailPage() {
  const [product, setProduct] = useState(null)
  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'notfound'

  const {id} =useParams()
  
  useEffect(()=> {
    async function loadprodcut(){
      const res =await fetch(`/api/products/${id}`)
    if(!res.ok){
      setStatus('notfound')
      return
    }
    const data =await res.json()
    setProduct(data)
    setStatus('ready')
   }
   loadprodcut()
  }, [id])

  // TODO(사용자 작성): useParams()로 URL에서 상품 id 꺼내기
  // TODO(사용자 작성): useEffect 안에서 GET /api/products/{id} 호출 → setProduct, setStatus

  return (
    <>
      <Header />
      <main className="product-detail-page">
        {status === 'loading' && (
          <p className="product-detail-message" role="status">불러오는 중...</p>
        )}

        {status === 'notfound' && (
          <section className="product-detail-message" aria-live="polite">
            <p>상품을 찾을 수 없어요</p>
            <Link to="/">메인으로</Link>
          </section>
        )}

        {status === 'ready' && product && (
          <>
            <section className="product-detail-overview" aria-labelledby="product-detail-name">
              <div className="product-detail-image">
                <img src={product.thumbnailUrl} alt={product.name} />
              </div>

              <div className="product-detail-info">
                <p className="product-detail-eyebrow">PRODUCT</p>
                <h1 id="product-detail-name">{product.name}</h1>

                <div className="product-detail-prices" aria-label="상품 가격">
                  {product.discountPrice != null ? (
                    <>
                      <p className="product-detail-base-price">
                        {product.basePrice.toLocaleString('ko-KR')}원
                      </p>
                      <p className="product-detail-current-price">
                        {product.discountPrice.toLocaleString('ko-KR')}원
                      </p>
                    </>
                  ) : (
                    <p className="product-detail-current-price">
                      {product.basePrice.toLocaleString('ko-KR')}원
                    </p>
                  )}
                </div>

                <dl className="product-detail-shipping">
                  <div>
                    <dt>수도권 배송비</dt>
                    <dd>{product.shippingFeeMetro.toLocaleString('ko-KR')}원</dd>
                  </div>
                  <div>
                    <dt>지방 배송비</dt>
                    <dd>{product.shippingFeeOther.toLocaleString('ko-KR')}원</dd>
                  </div>
                </dl>

                <div className="product-detail-actions">
                  <button
                    className="product-detail-buy"
                    type="button"
                    disabled={product.purchasable === false}
                  >
                    {product.soldOut ? '품절' : '구매하기'}
                  </button>
                  <button className="product-detail-inquiry" type="button">
                    맞춤 제작 문의
                  </button>
                </div>
              </div>
            </section>

            <section className="product-detail-copy" aria-labelledby="product-description-title">
              <h2 id="product-description-title">상품 상세</h2>
              {/* TODO(사용자 작성): DOMPurify로 정리 후 HTML 표시 (XSS 방지) */}
              <div className="product-detail-description" 
              dangerouslySetInnerHTML={{ __html: cleanDescription(product.description) }}></div>
            </section>

            <section className="product-detail-reviews" aria-labelledby="product-reviews-title">
              <h2 id="product-reviews-title">리뷰</h2>
              <p>리뷰 기능은 준비 중입니다.</p>
              {/* 2차: 회원·주문 기능 이후 구매자만 리뷰 작성 */}
            </section>
          </>
        )}
      </main>
      <Footer />
    </>
  )
}
