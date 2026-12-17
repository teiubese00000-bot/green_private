import ProductCard from "./ProductCard";
import { sampleProducts } from "../data/sampleProducts";
import { useEffect, useState } from "react";

export default function NewArrivals() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    async function newProducts() {
      const res = await fetch("/api/products");
      const data = await res.json();

      setProducts(data);
    }
    newProducts();
  }, []);
  return (
    <section
      className="new-section container"
      id="new-arrivals"
      aria-labelledby="new-title"
    >
      <div className="section-heading compact-heading">
        <div>
          <span className="eyebrow"></span>
          <h2 id="new-title" aria-label="New Arrivals">
            <span className="new-title-initial">N</span>ew{" "}
            <span className="new-title-initial">A</span>rrivals
          </h2>
        </div>
        <p>새롭게 도착한 일상의 즐거움</p>
      </div>
      <div className="new-grid">
        {[...products]
          .slice(0, 4)
          .reverse()
          .map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
      </div>
      <p className="sample-notice">
        현재 상품명·가격·이미지는 화면 구성을 위한 샘플입니다. 실제 판매 상품이
        아닙니다.
      </p>
    </section>
  );
}
