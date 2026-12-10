import ProductCard from './ProductCard'
import { sampleProducts } from '../data/sampleProducts'
import { useEffect, useRef, useState } from 'react'

export default function BestSellers() {
  const listRef = useRef(null)
  const [isVisible, setIsVisible] = useState(false)
  const [products, setProducts]= useState([]) //서버 상품 담을 곳

  // 화면 처음 열릴때 한번: 서버에서 공개 상품 받아오기
  useEffect(()=> {
    async function loadProducts() {
      const res =await fetch('/api/products') // 주문
      const data= await res.json()    // 봉투뜯기
      console.log('베스셀러', data)     // 확인
      setProducts(data)               // 창구에 바꿔라
      
    }
    loadProducts()
  },[])

  // 목록이 화면에 들어오면 한 번만 등장 효과를 실행합니다.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true)
        observer.disconnect()
      }
    }, { threshold: 0.12 })

    observer.observe(listRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="best-section container" id="best-sellers" aria-labelledby="best-title">
      <div className="section-heading">
        <div><span className="section-prefix">Our,</span><h2 id="best-title">Best Sellers</h2></div>
        <p>지금, 가장 사랑받는 취향들.<br />일상에 오래 함께할 아이템을 만나보세요.</p>
      </div>
      <ul ref={listRef} className={`best-grid${isVisible ? ' is-visible' : ''}`}>
        {products.slice(0, 4).map(product => (
          <li className="best-slot" key={product.id}>
            <ProductCard product={product} variant="best" />
          </li>
        ))}
      </ul>
    </section>
  )
}


