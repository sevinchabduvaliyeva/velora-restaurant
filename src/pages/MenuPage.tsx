
import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Search,
  UtensilsCrossed,
  ShoppingBag,
  Plus,
  Minus,
  X,
} from "lucide-react";
import {
  collection,
  onSnapshot,
  addDoc,
  serverTimestamp,
  doc,
} from "firebase/firestore";
import { db } from "../firebase";
import "../App.css";

type Category = {
  id: string;
  name: string;
  image: string;
  order: number;
};

type Dish = {
  id: string;
  name: string;
  categoryId: string;
  price: number;
  description: string;
  image: string;
  available: boolean;
  order: number;
};

type CartItem = {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
};

const fallbackImage =
  "https://images.unsplash.com/photo-1547592180-85f173990554?w=700";

export default function MenuPage() {
  const [searchParams] = useSearchParams();
  const tableNumber = searchParams.get("table");
  useEffect(() => {
  window.scrollTo(0, 0);
}, []);
  const [categories, setCategories] = useState<Category[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [activeCategory, setActiveCategory] = useState("");
  const [search, setSearch] = useState("");
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingDishes, setLoadingDishes] = useState(true);
  const [categoryError, setCategoryError] = useState("");
  const [dishError, setDishError] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
const [cartOpen, setCartOpen] = useState(false);
const [orderId, setOrderId] = useState("");
const [orderStatus, setOrderStatus] = useState("");
const [restaurantSettings, setRestaurantSettings] = useState({
  name: "VELORA",
  description: "Zamonaviy restoran va mazali taomlar.",
  phone: "",
  address: "",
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
    },
    (error) => {
      console.error("Restoran sozlamalarini olish xatosi:", error);
    }
  );

  return () => unsubscribe();
}, []);
useEffect(() => {
  if (!orderId) return;

  const unsubscribe = onSnapshot(
    doc(db, "orders", orderId),
    (snapshot) => {
      if (snapshot.exists()) {
        setOrderStatus(snapshot.data().status);
      }
    }
  );

  return () => unsubscribe();
}, [orderId]);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "categories"),
      (snapshot) => {
        const loaded: Category[] = snapshot.docs
          .map((item) => ({
            id: item.id,
            name: item.data().name as string,
            image: (item.data().image as string) || fallbackImage,
            order:
              typeof item.data().order === "number"
                ? item.data().order
                : 999,
          }))
          .filter((category) => category.name)
          .sort((a, b) => a.order - b.order);

        setCategories(loaded);
        setActiveCategory((current) =>
          loaded.some((category) => category.id === current)
            ? current
            : loaded[0]?.id || ""
        );
        setLoadingCategories(false);
        setCategoryError("");
      },
      (error) => {
        console.error("Kategoriyalar xatosi:", error);
        setCategoryError("Kategoriyalarni yuklab bo‘lmadi.");
        setLoadingCategories(false);
      }
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "dishes"),
      (snapshot) => {
        const loaded: Dish[] = snapshot.docs
          .map((item) => ({
            id: item.id,
            name: item.data().name || "",
            categoryId: item.data().categoryId || "",
            price: Number(item.data().price) || 0,
            description: item.data().description || "",
            image: item.data().image || "",
            available: item.data().available ?? true,
            order: Number(item.data().order) || 0,
          }))
          .filter((dish) => dish.name)
          .sort((a, b) => a.order - b.order);

        setDishes(loaded);
        setLoadingDishes(false);
        setDishError("");
      },
      (error) => {
        console.error("Taomlar xatosi:", error);
        setDishError("Taomlarni yuklab bo‘lmadi.");
        setLoadingDishes(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const selectedCategory = categories.find(
    (item) => item.id === activeCategory
  );

  const filteredDishes = dishes.filter((dish) => {
    const matchesCategory = dish.categoryId === activeCategory;
    const matchesSearch =
      dish.name.toLowerCase().includes(search.toLowerCase()) ||
      dish.description.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch && dish.available;
  });

  const addToCart = (dish: Dish) => {
  setCart((current) => {
    const existing = current.find((item) => item.id === dish.id);

    if (existing) {
      return current.map((item) =>
        item.id === dish.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    }

    return [
      ...current,
      {
        id: dish.id,
        name: dish.name,
        price: dish.price,
        image: dish.image,
        quantity: 1,
      },
    ];
  });
};

const cartCount = cart.reduce(
  (total, item) => total + item.quantity,
  0
);

const cartTotal = cart.reduce(
  (total, item) => total + item.price * item.quantity,
  0
);

const updateCartQuantity = (id: string, change: number) => {
  setCart((current) =>
    current
      .map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity + change }
          : item
      )
      .filter((item) => item.quantity > 0)
  );
};

const [orderLoading, setOrderLoading] = useState(false);
const [orderMessage, setOrderMessage] = useState("");

const submitOrder = async () => {
  if (cart.length === 0) return;

  if (!tableNumber) {
    setOrderMessage("Stol raqami aniqlanmadi. Iltimos, QR-kodni qayta skaner qiling.");
    return;
  }

  try {
    setOrderLoading(true);
    setOrderMessage("");

   const orderRef = await addDoc(collection(db, "orders"), {
      tableNumber: String(tableNumber),
      items: cart.map((item) => ({
        dishId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
      total: cartTotal,
      status: "new",
      createdAt: serverTimestamp(),
    });
    setOrderId(orderRef.id);
setOrderStatus("new");

    setCart([]);
    setOrderMessage("Buyurtmangiz qabul qilindi!");
  } catch (error) {
    console.error("Buyurtma yuborish xatosi:", error);
    setOrderMessage("Buyurtmani yuborishda xatolik yuz berdi. Qayta urinib ko‘ring.");
  } finally {
    setOrderLoading(false);
  }
};

  return (
    <main className="menu-page">
      <header className="menu-page-header">
        <Link to="/" className="menu-back-link">
          <ArrowLeft size={18} />
          Bosh sahifa
        </Link>

       <Link to="/" className="menu-page-logo">
  <img src="/velora-logo.png" alt={restaurantSettings.name} />
  <span>{restaurantSettings.name}</span>
</Link>

<button
  type="button"
  className="menu-cart-button"
  onClick={() => setCartOpen(true)}
>
  <ShoppingBag size={19} />
  <span>Savat</span>
  {cartCount > 0 && <strong>{cartCount}</strong>}
</button>
      </header>

      <section className="menu-page-intro">
  {tableNumber && (
    <div className="menu-table-indicator">
      <UtensilsCrossed size={16} />
      <span>{tableNumber}-stol uchun menyu</span>
    </div>
  )}

  <h1>
    Bizning <span>menyumiz</span>
  </h1>
  <p>
    Siz uchun alohida tayyorlangan taomlarimiz bilan tanishing.
  </p>
</section>

      <section className="menu-categories-section">
        <div className="menu-page-section-heading">
          <div>
            <span>KATEGORIYALAR</span>
            <h2>Taom turini tanlang</h2>
          </div>
          <UtensilsCrossed size={25} />
        </div>

        {loadingCategories ? (
          <div className="menu-no-results">
            <p>Kategoriyalar yuklanmoqda...</p>
          </div>
        ) : categoryError ? (
          <div className="menu-no-results">
            <p>{categoryError}</p>
          </div>
        ) : categories.length === 0 ? (
          <div className="menu-no-results">
            <p>Hozircha kategoriyalar qo‘shilmagan.</p>
          </div>
        ) : (
          <div className="menu-category-grid">
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                className={`menu-category-card ${
                  activeCategory === category.id ? "selected" : ""
                }`}
                onClick={() => {
  setActiveCategory(category.id);
  setSearch("");

  setTimeout(() => {
    document
      .getElementById("menu-dishes-section")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  }, 100);
}}
              >
                <img src={category.image} alt={category.name} />
                <span className="menu-category-overlay" />
                <span className="menu-category-name">
                  {category.name}
                </span>
                <span className="menu-category-arrow">
                  <ArrowUpRight size={19} />
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      <section
  className="menu-dishes-section"
  id="menu-dishes-section"
>
        <div className="menu-dishes-heading">
          <div>
            <span>VELORA TAOMLARI</span>
            <h2>{selectedCategory?.name || "Taomlar"}</h2>
          </div>

          <div className="menu-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Taom qidirish..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loadingDishes ? (
          <div className="menu-no-results">
            <p>Taomlar yuklanmoqda...</p>
          </div>
        ) : dishError ? (
          <div className="menu-no-results">
            <p>{dishError}</p>
          </div>
        ) : filteredDishes.length === 0 ? (
          <div className="menu-no-results">
            <UtensilsCrossed size={28} />
            <p>
              {search
                ? "Qidiruv bo‘yicha taom topilmadi."
                : "Bu kategoriyaga hozircha taomlar qo‘shilmagan."}
            </p>
          </div>
        ) : (
          <div className="menu-dishes-grid">
            {filteredDishes.map((dish) => (
              <article className="menu-dish-card" key={dish.id}>
                <div className="menu-dish-card-image">
                  {dish.image ? (
                    <img src={dish.image} alt={dish.name} />
                  ) : (
                    <UtensilsCrossed size={30} />
                  )}
                </div>

                <div className="menu-dish-card-info">
                  <h3>{dish.name}</h3>

                  {dish.description && (
                    <p>{dish.description}</p>
                  )}

                  <strong>
                    {dish.price.toLocaleString("uz-UZ")} so‘m
                  </strong>
                  <button
  type="button"
  className="add-to-cart-button"
  onClick={() => addToCart(dish)}
>
  <Plus size={17} />
  Savatga qo‘shish
</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
{cartOpen && (
  <div
    className="cart-overlay"
    onClick={() => setCartOpen(false)}
  >
    <div
      className="cart-panel"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="cart-header">
        <div>
          <span>VELORA</span>
          <h2>Savatingiz</h2>
        </div>

        <button
          type="button"
          onClick={() => setCartOpen(false)}
          aria-label="Yopish"
        >
          <X size={22} />
        </button>
      </div>

      {cart.length === 0 ? (
        <div className="cart-empty">
          <ShoppingBag size={35} />
          <p>Savatingiz hozircha bo‘sh.</p>
        </div>
      ) : (
        <>
          <div className="cart-items">
            {cart.map((item) => (
              <div className="cart-item" key={item.id}>
                <div className="cart-item-info">
                  <h3>{item.name}</h3>
                  <p>{item.price.toLocaleString("uz-UZ")} so‘m</p>
                </div>

                <div className="cart-quantity">
                  <button
                    type="button"
                    onClick={() => updateCartQuantity(item.id, -1)}
                    aria-label="Kamaytirish"
                  >
                    <Minus size={15} />
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    type="button"
                    onClick={() => updateCartQuantity(item.id, 1)}
                    aria-label="Ko‘paytirish"
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-total">
            <span>Jami:</span>
            <strong>{cartTotal.toLocaleString("uz-UZ")} so‘m</strong>
          </div>
          <button
  type="button"
  className="cart-confirm-button"
  onClick={submitOrder}
  disabled={orderLoading || cart.length === 0}
>
  {orderLoading ? "Yuborilmoqda..." : "Buyurtmani tasdiqlash"}
</button>
        </>
      )}
      {orderMessage && (
  <p className="cart-order-message">{orderMessage}</p>
)}
{orderId && (
  <div className="customer-order-status">
    <h3>Buyurtma holati</h3>
    <p>
      {orderStatus === "new" && "Buyurtmangiz qabul qilindi"}
      {orderStatus === "preparing" && "Buyurtmangiz tayyorlanmoqda"}
      {orderStatus === "ready" && "Buyurtmangiz tayyor!"}
      {orderStatus === "completed" && "Buyurtma yakunlandi"}
      {orderStatus === "cancelled" && "Buyurtma bekor qilindi"}
    </p>
  </div>
)}
    </div>
  </div>
)}
      <footer className="menu-page-footer">
        <Link to="/">VELORA</Link>
        <span>© 2026. Barcha huquqlar himoyalangan.</span>
      </footer>
    </main>
  );
}
