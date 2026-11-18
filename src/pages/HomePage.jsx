import Header from '../components/Header'
import MainBanner from '../components/MainBanner'
import BestSellers from '../components/BestSellers'
import NewArrivals from '../components/NewArrivals'
import Footer from '../components/Footer'

// 메인 페이지는 각 영역을 가져와 순서대로 조립합니다.
export default function HomePage() {
  return (
    <>
      <a className="skip-link" href="#main-content">본문 바로가기</a>
      <Header />
      <main id="main-content">
        <MainBanner />
        <BestSellers />
        <NewArrivals />
      </main>
      <Footer />
    </>
  )
}
