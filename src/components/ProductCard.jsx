// props(전달값)로 받은 product 하나를 카드 하나로 표시합니다.
export default function ProductCard({ product, variant = 'standard' }) {
  return (
    <article className={`product-card product-card--${variant}`}>
      <div className="product-image">
        <img src={product.image} alt={product.alt} loading="lazy" />
      </div>
      <div className="product-info">
        <p className="product-category">{product.category}</p>
        <h3>{product.name}</h3>
        <p className="product-price">{product.price.toLocaleString('ko-KR')}<span>원</span></p>
      </div>
    </article>
  )
}
