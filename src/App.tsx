
import { useState, useEffect } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ShoppingBag,
  Menu as MenuIcon,
  X,
  Clock3,
  MapPin,
  Phone,
  Plus,
  Minus,
} from 'lucide-react'
import './App.css'
import { Routes, Route } from "react-router-dom";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import MenuPage from "./pages/MenuPage";
import { Link } from "react-router-dom";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";

const dishes = [
  {
    id: 1,
    name: 'Maxsus mol go‘shti steyki',
    category: 'ASOSIY TAOM',
    description: 'Saralangan mol go‘shti, mavsumiy sabzavotlar va maxsus sous.',
    price: 185000,
    image:
      'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=900&q=85',
  },
  {
    id: 2,
    name: 'Tryufelli pasta',
    category: 'PASTA',
    description: 'Qaymoqli tryufel sousi bilan tayyorlangan yangi pasta.',
    price: 125000,
    image:
      'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=900&q=85',
  },
  {
    id: 3,
    name: 'Losos balig‘i filesi',
    category: 'DENGIZ TAOMLARI',
    description: 'Ko‘katlar va mavsumiy sabzavotlar bilan pishirilgan losos.',
    price: 165000,
    image:
      'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=900&q=85',
  },
]

function HomePage({ restaurantSettings }: { restaurantSettings: {
  name: string;
  description: string;
  phone: string;
  address: string;
  instagram: string;
  openingTime: string;
  closingTime: string;
  currency: string;
} }) {
  const [mobileMenu, setMobileMenu] = useState(false)
  const [cart, setCart] = useState<{ [key: number]: number }>({})
  const [cartOpen, setCartOpen] = useState(false)

  const cartCount = Object.values(cart).reduce(
    (total, quantity) => total + quantity,
    0,
  )

  const cartTotal = dishes.reduce(
    (total, dish) => total + dish.price * (cart[dish.id] || 0),
    0,
  )

  const addToCart = (id: number) => {
    setCart((current) => ({
      ...current,
      [id]: (current[id] || 0) + 1,
    }))
  }

  const changeQuantity = (id: number, amount: number) => {
    setCart((current) => {
      const next = { ...current }
      const quantity = (next[id] || 0) + amount

      if (quantity <= 0) {
        delete next[id]
      } else {
        next[id] = quantity
      }

      return next
    })
  }

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('uz-UZ').format(price) + " so‘m"

  const closeMenu = () => setMobileMenu(false)

  return (
    <main>
      {/* HEADER */}
      <header className="header">
        <a href="#home" className="brand" onClick={closeMenu}>
          <img
            src="/velora-logo.png"
            alt="{restaurantSettings.name} logotipi"
            className="brand-logo"
          />
          <span className="brand-name">{restaurantSettings.name}</span>
        </a>

        <nav className={`navigation ${mobileMenu ? 'navigation-open' : ''}`}>
          <a href="#home" onClick={closeMenu}>Bosh sahifa</a>
          <a href="#about" onClick={closeMenu}>Biz haqimizda</a>
          <a href="#menu" onClick={closeMenu}>Menyu</a>
          <a href="#contact" onClick={closeMenu}>Aloqa</a>
        </nav>

        <div className="header-actions">
          <button
            className="cart-button"
            onClick={() => setCartOpen(true)}
            aria-label="Savatni ochish"
          >
            <ShoppingBag size={19} strokeWidth={1.5} />
            <span>Savat</span>
            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </button>

          <a href="#menu" className="header-cta">
            Buyurtma berish <ArrowUpRight size={16} />
          </a>

          <button
            className="mobile-toggle"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Menyuni ochish yoki yopish"
          >
            {mobileMenu ? <X /> : <MenuIcon />}
          </button>
        </div>
      </header>

      {/* HERO */}
      <section className="hero-section" id="home">
        <div className="hero-content">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            NAZOKAT VA YUKSAK DID UYG‘UNLIGI
          </div>

          <h1>
            Betakror
            <br />
            <span>ta’mlardan</span>
            <br />
            bahramand bo‘ling.
          </h1>

          <p className="hero-description">
            Nafis muhit va pazandachilik san’ati uyg‘unlashgan
            unutilmas ta’m taassurotlarini kashf eting.
          </p>

          <div className="hero-actions">
            <a href="#menu" className="primary-button">
              Menyu bilan tanishish <ArrowUpRight size={17} />
            </a>
            <a href="#about" className="text-button">
              Biz haqimizda <ArrowRight size={17} />
            </a>
          </div>

          <div className="hero-bottom">
            <div className="hero-detail">
              <Clock3 size={17} />
              <span>12:00 — 23:00</span>
            </div>
            <div className="hero-detail">
              <MapPin size={17} />
              <span>{restaurantSettings.address || "Manzil kiritilmagan"}</span>
            </div>
          </div>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1600&q=90"
            alt="{restaurantSettings.name} restoranining nafis interyeri"
          />
          <div className="hero-image-caption">
            <span></span>
            <span>HAR BIR LAHZADA O‘ZGACHA TA’M</span>
          </div>
        </div>

        <div className="hero-index">V — 2026</div>
      </section>

      {/* INTRO */}
      <section className="intro-section" id="about">
        <div className="section-label">
          <span></span>
          <span>BIZNING FALSAFAMIZ</span>
        </div>

        <div className="intro-content">
          <p className="intro-small">ODDIY RESTORANDAN KO‘PROQ</p>
          <h2>
            Har bir lahza
            <br />
            <span>o‘z hikoyasiga ega.</span>
          </h2>
          <p className="intro-description">
            {restaurantSettings.name}’da taomlanish shunchaki ovqatlanish emas,
            balki o‘ziga xos taassurot deb hisoblaymiz.
            Har bir masalliq, har bir ta’m va har bir lahza
            unutilmas bo‘lishi uchun alohida e’tibor bilan tayyorlanadi.
          </p>
          <a href="#contact" className="underlined-link">
            {restaurantSettings.name} bilan tanishing <ArrowUpRight size={17} />
          </a>
        </div>

        <div className="intro-image">
          <img
            src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&q=85"
            alt="Restorandagi nafis dasturxon"
          />
        </div>
      </section>

      {/* MENU */}
      <section className="menu-section" id="menu">
        <div className="menu-heading">
          <div>
            <div className="section-label">
              <span></span>
              <span>MAXSUS TANLOV</span>
            </div>
            <h2>Bizning <span>maxsus</span> menyu</h2>
            <p>
              Saralangan masalliqlar. Unutilmas ta’mlar.
            </p>
          </div>

          <Link to="/menu" className="menu-all-link">
  Barcha taomlar <ArrowUpRight size={17} />
</Link>
        </div>

        <div className="dish-grid">
          {dishes.map((dish) => (
            <article className="dish-card" key={dish.id}>
              <div className="dish-image">
                <img src={dish.image} alt={dish.name} />
                <span className="dish-category">{dish.category}</span>
                <button
                  className="dish-add"
                  onClick={() => addToCart(dish.id)}
                  aria-label={`${dish.name} savatga qo‘shish`}
                >
                  <Plus size={20} />
                </button>
              </div>

              <div className="dish-info">
                <div>
                  <h3>{dish.name}</h3>
                  <p>{dish.description}</p>
                </div>
                <strong>{formatPrice(dish.price)}</strong>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* EXPERIENCE */}
      <section className="experience-section">
        <div className="experience-image">
          <img
            src="https://images.unsplash.com/photo-1559339352-11d035aa65de?w=1400&q=85"
            alt="Restoranda betakror taassurotlar"
          />
        </div>

        <div className="experience-content">
          <div className="section-label">
            <span></span>
            <span>{restaurantSettings.name} MUHITI</span>
          </div>

          <h2>
            Unutilmas
            <br />
            <span>lahzalar maskani.</span>
          </h2>

          <p>
            Samimiy kechki ovqatdan tortib, alohida bayramlargacha,
            {restaurantSettings.name} har bir muhim lahzani go‘zal xotiraga aylantirish
            uchun o‘ziga xos muhitni taklif etadi.
          </p>

          <a href="#contact" className="primary-button">
            Biz bilan bog‘laning <ArrowUpRight size={17} />
          </a>
        </div>
      </section>

      {/* LOCATION */}
      <section className="location-section" id="location">
        <div className="location-info">
          <div className="section-label">
            <span></span>
            <span>BIZNI TOPING</span>
          </div>

          <h2>
           {restaurantSettings.name}’ga <span>tashrif buyuring</span>
          </h2>

          <p>
            Sizni restoranimizda kutib qolamiz.
            Bizni Sirdaryo viloyati, Guliston shahridan topishingiz mumkin.
          </p>

          <div className="location-address">
            <MapPin size={19} />
            <span>Guliston, Sirdaryo, O‘zbekiston</span>
          </div>
        </div>

        <div className="location-map">
  <iframe
    title={`${restaurantSettings.name} restorani joylashuvi`}
    src={`https://www.google.com/maps?q=${encodeURIComponent(
      restaurantSettings.address || "Guliston, Sirdaryo, Uzbekistan"
    )}&output=embed`}
    loading="lazy"
    referrerPolicy="no-referrer-when-downgrade"
    allowFullScreen
  />
</div>
      </section>

      {/* FOOTER */}
      <footer className="footer" id="contact">
        <div className="footer-main">
          <div className="footer-brand">
            <a href="#home" className="brand">
              <img
                src="/velora-logo.png"
                alt="{restaurantSettings.name} logotipi"
                className="brand-logo"
              />
              <span className="brand-name">{restaurantSettings.name}</span>
            </a>
            <p>NAZOKAT VA YUKSAK DID UYG‘UNLIGI</p>
          </div>

          <div className="footer-column">
            <h4>BO‘LIMLAR</h4>
            <a href="#home">Bosh sahifa</a>
            <a href="#about">Biz haqimizda</a>
            <a href="#menu">Menyu</a>
          </div>

          <div className="footer-column">
            <h4>BIZ BILAN ALOQA</h4>
            <span>{restaurantSettings.address || "Manzil kiritilmagan"}</span>
            <span>{restaurantSettings.openingTime} — {restaurantSettings.closingTime}</span>
           {restaurantSettings.phone ? (
  <a href={`tel:${restaurantSettings.phone.replace(/\s/g, "")}`}>
    <Phone size={14} /> {restaurantSettings.phone}
  </a>
) : (
  <span>Telefon raqami kiritilmagan</span>
)}
          </div>

         <div className="footer-column">
  <h4>IJTIMOIY TARMOQLAR</h4>

  {restaurantSettings.instagram ? (
    <a
      href={restaurantSettings.instagram}
      target="_blank"
      rel="noopener noreferrer"
    >
      Instagram
      <ArrowUpRight size={14} />
    </a>
  ) : (
    <span>Instagram havolasi kiritilmagan</span>
  )}
</div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 {restaurantSettings.name}. Barcha huquqlar himoyalangan.</span>
          <span>HAR BIR TAFSILOTGA E’TIBOR BILAN.</span>
        </div>
      </footer>

      {/* CART DRAWER */}
      {cartOpen && (
        <div className="cart-overlay" onClick={() => setCartOpen(false)}>
          <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="cart-header">
              <div>
                <span className="cart-subtitle">SIZNING TANLOVINGIZ</span>
                <h2>Savatingiz ({cartCount})</h2>
              </div>
              <button
                className="close-cart"
                onClick={() => setCartOpen(false)}
                aria-label="Savatni yopish"
              >
                <X />
              </button>
            </div>

            <div className="cart-items">
              {dishes.filter((dish) => cart[dish.id] > 0).map((dish) => (
                <div className="cart-item" key={dish.id}>
                  <img src={dish.image} alt={dish.name} />
                  <div className="cart-item-info">
                    <h3>{dish.name}</h3>
                    <span>{formatPrice(dish.price)}</span>
                    <div className="quantity-control">
                      <button
                        onClick={() => changeQuantity(dish.id, -1)}
                        aria-label="Mahsulot sonini kamaytirish"
                      >
                        <Minus size={14} />
                      </button>
                      <span>{cart[dish.id]}</span>
                      <button
                        onClick={() => changeQuantity(dish.id, 1)}
                        aria-label="Mahsulot sonini oshirish"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {cartCount === 0 && (
                <div className="empty-cart">
                  <ShoppingBag size={34} strokeWidth={1} />
                  <h3>Savatingiz hozircha bo‘sh</h3>
                  <p>Menyumiz bilan tanishing va yoqtirgan taomlaringizni tanlang.</p>
                  <button
                    className="primary-button"
                    onClick={() => {
                      setCartOpen(false)
                      document.getElementById('menu')?.scrollIntoView({
                        behavior: 'smooth',
                      })
                    }}
                  >
                    Menyu bilan tanishish <ArrowRight size={16} />
                  </button>
                </div>
              )}
            </div>

            {cartCount > 0 && (
              <div className="cart-footer">
                <div className="cart-total">
                  <span>Jami</span>
                  <strong>{formatPrice(cartTotal)}</strong>
                </div>
                <p>Buyurtmani rasmiylashtirish va stol tanlash imkoniyati tez orada qo‘shiladi.</p>
              </div>
            )}
          </aside>
        </div>
      )}
    </main>
  )
}

function App() {
  const [restaurantSettings, setRestaurantSettings] = useState({
  name: "VELORA",
  description: "Zamonaviy restoran va mazali taomlar.",
  phone: "",
  address: "",
  instagram: "",
  openingTime: "09:00",
  closingTime: "23:00",
  currency: "UZS",
});

  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, "settings", "restaurant"),
      (snapshot) => {
        if (snapshot.exists()) {
          setRestaurantSettings((prev) => ({
            ...prev,
            ...snapshot.data(),
          }));
        }
      }
    );

    return () => unsubscribe();
  }, []);

  return (
    <Routes>
      <Route
        path="/"
        element={<HomePage restaurantSettings={restaurantSettings} />}
      />
     <Route path="/velora-control" element={<AdminLogin />} />
<Route path="/admin-login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/menu" element={<MenuPage />} />
    </Routes>
  );
}

export default App;
