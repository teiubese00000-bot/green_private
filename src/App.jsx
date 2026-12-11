import { Navigate, Route, Routes } from 'react-router'
import { AdminLayout, AdminProductForm, AdminProductList } from './admin/AdminPage'
import AdminLoginPage from './admin/AdminLoginPage'
import { CustomerLoginPage } from './auth/LoginPage'
import HomePage from './pages/HomePage'
import './App.css'
import ProductDetailPage from './pages/ProductDetailPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<CustomerLoginPage />} />
      <Route path= "/products/:id" element={<ProductDetailPage />} />

      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="products" replace />} />
        <Route path="products" element={<AdminProductList />} />
        <Route path="products/new" element={<AdminProductForm />} />
        <Route path="products/:productId/edit" element={<AdminProductForm />} />
      </Route>
      <Route path="*" element={<main className="not-found"><h1>페이지를 찾을 수 없어요.</h1><a href="/">메인으로 돌아가기</a></main>} />
    </Routes>
  )
}
