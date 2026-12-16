import bedroomImage from "../assets/01.png";
import sideboardImage from "../assets/02.png";
import diningImage from "../assets/03.png";
import kitchenImage from "../assets/04.png";

// 디자인 확인용 데이터입니다. 이후 상품 조회 API 응답으로 교체합니다.
export const sampleProducts = [
  {
    id: 1,
    name: "작은 즐거움, 포근한 하루",
    category: "PLAY & LIVING",
    price: 28000,
    image: bedroomImage,
    alt: "원목 침대와 협탁이 있는 침실",
  },
  {
    id: 2,
    name: "취향이 머무는 공간",
    category: "BOOKS & INSPIRATION",
    price: 32000,
    image: sideboardImage,
    alt: "서랍과 세로 결 무늬가 있는 원목 수납장",
  },
  {
    id: 3,
    name: "마음을 전하는 작은 선물",
    category: "GIFTS & LITTLE THINGS",
    price: 18000,
    image: diningImage,
    alt: "원형 원목 테이블과 패브릭 의자",
  },
  {
    id: 4,
    name: "새로운 이야기가 시작되는 곳",
    category: "아무의미없어",
    price: 24000,
    image: kitchenImage,
    alt: "원목 아일랜드와 의자가 있는 주방",
  },
];
