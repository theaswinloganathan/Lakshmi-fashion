import React, { useState, useEffect, lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import ScrollToTop from './components/ScrollToTop'
import { supabase } from './lib/supabase'
import { useStore } from './store/useStore'

// Lazy-load all pages for code splitting
const HomePage = lazy(() => import('./pages/HomePage'))
const ShopPage = lazy(() => import('./pages/ShopPage'))
const ProductDetailsPage = lazy(() => import('./pages/ProductDetailsPage'))
const CartPage = lazy(() => import('./pages/CartPage'))
const WishlistPage = lazy(() => import('./pages/WishlistPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const SignupPage = lazy(() => import('./pages/SignupPage'))
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'))
const OrderConfirmationPage = lazy(() => import('./pages/OrderConfirmationPage'))
const Profile = lazy(() => import('./pages/Profile'))
const Orders = lazy(() => import('./pages/Orders'))
const EditProfile = lazy(() => import('./pages/EditProfile'))
const ChangePassword = lazy(() => import('./pages/ChangePassword'))
const Address = lazy(() => import('./pages/Address'))
const Notifications = lazy(() => import('./pages/Notifications'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const ContactPage = lazy(() => import('./pages/SupportPages').then(m => ({ default: m.ContactPage })))
const FAQPage = lazy(() => import('./pages/SupportPages').then(m => ({ default: m.FAQPage })))
const ShippingPage = lazy(() => import('./pages/SupportPages').then(m => ({ default: m.ShippingPage })))
const SizeGuidePage = lazy(() => import('./pages/SupportPages').then(m => ({ default: m.SizeGuidePage })))
const PrivacyPage = lazy(() => import('./pages/SupportPages').then(m => ({ default: m.PrivacyPage })))
const TermsPage = lazy(() => import('./pages/SupportPages').then(m => ({ default: m.TermsPage })))

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-brand-50">
    <div className="flex flex-col items-center gap-4">
      <div className="w-10 h-10 border-4 border-brand-950 border-t-transparent rounded-full animate-spin" />
      <p className="text-brand-950 font-serif font-medium tracking-widest animate-pulse uppercase text-xs">Loading…</p>
    </div>
  </div>
)

function App() {
  const setUser = useStore(state => state.setUser)
  const [initialized, setInitialized] = useState(false)

  useEffect(() => {
    // Initial session check
    supabase.auth.getSession()
      .then(({ data: { session } }) => {
        setUser(session?.user ?? null)
      })
      .catch((err) => {
        console.error('Failed to restore session:', err)
        setUser(null)
      })
      .finally(() => {
        setInitialized(true)
      })

    // Listen for auth changes (sign in, sign out, token refresh, email verification)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null, event)
      setInitialized(true)
    })

    return () => subscription.unsubscribe()
  }, [setUser])

  if (!initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-brand-950 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-brand-950 font-serif font-medium tracking-widest animate-pulse uppercase text-xs">Lakshmi Fashion</p>
        </div>
      </div>
    )
  }

  return (
    <Suspense fallback={<PageLoader />}>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="shop" element={<ShopPage />} />
          <Route path="category/:categorySlug" element={<ShopPage />} />
          <Route path="product/:id" element={<ProductDetailsPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="wishlist" element={<WishlistPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="order-confirmation" element={<OrderConfirmationPage />} />
          <Route path="profile" element={<Profile />} />
          <Route path="profile/edit" element={<EditProfile />} />
          <Route path="orders" element={<Orders />} />
          <Route path="change-password" element={<ChangePassword />} />
          <Route path="address" element={<Address />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="faq" element={<FAQPage />} />
          <Route path="shipping" element={<ShippingPage />} />
          <Route path="size-guide" element={<SizeGuidePage />} />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="terms" element={<TermsPage />} />
        </Route>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/admin/*" element={<AdminDashboard />} />
      </Routes>
    </Suspense>
  )
}

export default App
