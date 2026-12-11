// props(전달값)로 받은 product 하나를 카드 하나로 표시합니다.
import { Link } from 'react-router'
export default function ProductCard({ product, variant = 'standard' }) {
  const price = product.discountPrice ?? product.basePrice  
  // 할인가 있으면 할인가, 없으면 기본가

  return (
    <Link to={`/products/${product.id}`} className="product-card-link">
    <article className={`product-card product-card--${variant}`}>
      <div className="product-image">
        <img src={product.thumbnailUrl} alt={product.name} loading="lazy" />
      </div>
      <div className="product-info">
        <p className="product-category">{product.category}</p>
        <h3>{product.name}</h3>
        <p className="product-price">{price.toLocaleString('ko-KR')}<span>원</span></p>
      </div>
    </article>
    </Link>
  )
}
