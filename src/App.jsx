import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import About from './pages/About'
import Account from './pages/Account'
import Cart from './pages/Cart'
import Contacts from './pages/Contacts'
import Home from './pages/Home'
import Issue from './pages/Issue'
import Join from './pages/Join'
import Letter from './pages/Letter'
import Login from './pages/Login'
import Merch from './pages/Merch'
import NotFound from './pages/NotFound'
import PaymentResult from './pages/PaymentResult'
import Read from './pages/Read'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/flaner" element={<Letter />} />
        <Route path="/about" element={<About />} />
        <Route path="/read" element={<Read />} />
        <Route path="/read/:number" element={<Issue />} />
        <Route path="/merch" element={<Merch />} />
        <Route path="/join" element={<Join />} />
        <Route path="/contacts" element={<Contacts />} />
        <Route path="/login" element={<Login />} />
        <Route path="/account" element={<Account />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/payment/result" element={<PaymentResult />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
