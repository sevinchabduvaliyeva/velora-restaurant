
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  UtensilsCrossed,
  Tags,
  QrCode,
  ChefHat,
  Users,
  Settings,
  LogOut,
  Bell,
  ArrowUpRight,
  Menu,
  X,
} from "lucide-react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../firebase";
import { collection, onSnapshot } from "firebase/firestore";
import { logoutAdmin } from "../lib/auth";
import MenuManagement from "./MenuManagement";
import CategoryManagement from "./CategoryManagement";
import TableManagement from "./TableManagement";
import OrderManagement from "./OrderManagement";
import KitchenDisplay from "./KitchenDisplay";
import CustomerManagement from "./CustomerManagement";
import SettingsManagement from "./SettingsManagement";
import "../App.css";

const ADMIN_UID = "MW5IudsMTsW7ZMkGuRerMuOChhf1";

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Buyurtmalar", icon: ShoppingBag },
  { label: "Menyu", icon: UtensilsCrossed },
  { label: "Kategoriyalar", icon: Tags },
  { label: "Stollar va QR", icon: QrCode },
  { label: "Oshxona", icon: ChefHat },
  { label: "Mijozlar", icon: Users },
  { label: "Sozlamalar", icon: Settings },
];

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [checking, setChecking] = useState(true);
  const [activePage, setActivePage] = useState("Dashboard");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [stats, setStats] = useState({
  orders: 0,
  dishes: 0,
  categories: 0,
  tables: 0,
});

const [latestOrders, setLatestOrders] = useState<any[]>([]);

useEffect(() => {
  const unsubscribeOrders = onSnapshot(collection(db, "orders"), (snapshot) => {
    const orderList = snapshot.docs.map((item) => ({
      id: item.id,
      ...item.data(),
    }));

    setStats((prev) => ({ ...prev, orders: snapshot.size }));

    orderList.sort((a: any, b: any) => {
      const timeA = a.createdAt?.toMillis?.() || 0;
      const timeB = b.createdAt?.toMillis?.() || 0;
      return timeB - timeA;
    });

    setLatestOrders(orderList.slice(0, 5));
  });

  const unsubscribeDishes = onSnapshot(collection(db, "dishes"), (snapshot) => {
    setStats((prev) => ({ ...prev, dishes: snapshot.size }));
  });

  const unsubscribeCategories = onSnapshot(collection(db, "categories"), (snapshot) => {
    setStats((prev) => ({ ...prev, categories: snapshot.size }));
  });

  const unsubscribeTables = onSnapshot(collection(db, "tables"), (snapshot) => {
    setStats((prev) => ({ ...prev, tables: snapshot.size }));
  });

  return () => {
    unsubscribeOrders();
    unsubscribeDishes();
    unsubscribeCategories();
    unsubscribeTables();
  };
}, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user || user.uid !== ADMIN_UID) {
        navigate("/admin-login", { replace: true });
        return;
      }

      setChecking(false);
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    await logoutAdmin();
    navigate("/admin-login", { replace: true });
  };

  if (checking) {
    return (
      <div className="admin-loading">
        <span>VELORA</span>
        <p>Panel yuklanmoqda...</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <aside className={`admin-sidebar ${mobileMenu ? "mobile-open" : ""}`}>
        <div className="admin-sidebar-brand">
          <img src="/velora-logo.png" alt="VELORA" />
          <span>VELORA</span>
          <button
            className="admin-mobile-close"
            onClick={() => setMobileMenu(false)}
            aria-label="Menyuni yopish"
          >
            <X size={21} />
          </button>
        </div>

        <div className="admin-sidebar-caption">ASOSIY MENYU</div>

        <nav className="admin-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`admin-nav-item ${
                  activePage === item.label ? "active" : ""
                }`}
                onClick={() => {
                  setActivePage(item.label);
                  setMobileMenu(false);
                }}
              >
                <Icon size={19} strokeWidth={1.7} />
                <span>{item.label}</span>
                {activePage === item.label && (
                  <span className="admin-nav-indicator" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-status">
            <span className="admin-status-dot" />
            <div>
              <strong>Tizim faol</strong>
              <small>Firebase ulangan</small>
            </div>
          </div>

          <button className="admin-logout" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Chiqish</span>
          </button>
        </div>
      </aside>

      {mobileMenu && (
        <button
          className="admin-sidebar-overlay"
          onClick={() => setMobileMenu(false)}
          aria-label="Menyuni yopish"
        />
      )}

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              className="admin-mobile-menu"
              onClick={() => setMobileMenu(true)}
              aria-label="Menyuni ochish"
            >
              <Menu size={22} />
            </button>

            <div>
              <span className="admin-breadcrumb">VELORA / ADMIN</span>
              <h1>{activePage}</h1>
            </div>
          </div>

          <div className="admin-topbar-right">
            <button
              className="admin-notification"
              aria-label="Bildirishnomalar"
            >
              <Bell size={19} />
              <span />
            </button>

            <div className="admin-profile">
              <div className="admin-avatar">V</div>
              <div>
                <strong>Administrator</strong>
                <small>Super Admin</small>
              </div>
            </div>
          </div>
        </header>

        <section className="admin-content">
          {activePage === "Menyu" ? (
  <MenuManagement />
) : activePage === "Kategoriyalar" ? (
  <CategoryManagement />
) : activePage === "Stollar va QR" ? (
  <TableManagement />
  ) : activePage === "Oshxona" ? (
  <KitchenDisplay />
  ) : activePage === "Mijozlar" ? (
  <CustomerManagement />
) : activePage === "Buyurtmalar" ? (
  <OrderManagement />
  ) : activePage === "Sozlamalar" ? (
  <SettingsManagement />
) : (
            <>
              <div className="admin-welcome">
                <div>
                  <span className="admin-section-eyebrow">
                    RESTAURANT MANAGEMENT
                  </span>
                  <h2>Xush kelibsiz!</h2>
                  <p>
                    VELORA restoran boshqaruv paneliga xush kelibsiz.
                    Barcha jarayonlarni shu yerdan boshqarishingiz mumkin.
                  </p>
                </div>

                <div className="admin-welcome-mark">
                  <img src="/velora-logo.png" alt="" />
                </div>
              </div>

              <div className="admin-section-heading">
                <div>
                  <h3>Umumiy ko‘rsatkichlar</h3>
                  <p>Restoran faoliyatining qisqacha holati</p>
                </div>
                <span className="admin-live-label">
                  <span /> LIVE
                </span>
              </div>

              <div className="admin-stat-grid">
                {[
                  {
                    title: "Jami buyurtmalar",
                    value: stats.orders,
                    icon: ShoppingBag,
                    note: "Ma’lumotlar Firebase’dan olinmoqda",
                  },
                  {
                    title: "Menyu mahsulotlari",
                    value: stats.dishes,
                    icon: UtensilsCrossed,
                   note: "Ma’lumotlar Firebase’dan olinmoqda",
                  },
                  {
                    title: "Kategoriyalar",
                   value: stats.categories,
                    icon: Tags,
                    note: "Ma’lumotlar Firebase’dan olinmoqda",
                  },
                  {
                    title: "Stollar",
                   value: stats.tables,
                    icon: QrCode,
                    note: "Ma’lumotlar Firebase’dan olinmoqda",
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div className="admin-stat-card" key={item.title}>
                      <div className="admin-stat-top">
                        <span>{item.title}</span>
                        <div className="admin-stat-icon">
                          <Icon size={19} />
                        </div>
                      </div>

                      <strong className="admin-stat-value">
                        {item.value}
                      </strong>
                      <small>{item.note}</small>
                    </div>
                  );
                })}
              </div>

              <div className="admin-lower-grid">
                <div className="admin-panel-card admin-activity-card">
                  <div className="admin-card-heading">
                    <div>
                      <h3>So‘nggi buyurtmalar</h3>
                      <p>Yangi kelib tushgan buyurtmalar</p>
                    </div>
                    <ShoppingBag size={20} />
                  </div>

                  {latestOrders.length === 0 ? (
  <div className="admin-empty-state">
    <div className="admin-empty-icon">
      <ShoppingBag size={25} />
    </div>
    <strong>Hozircha buyurtmalar yo‘q</strong>
    <p>Yangi buyurtmalar kelganda shu yerda ko‘rinadi.</p>
  </div>
) : (
  <div className="admin-recent-orders">
    {latestOrders.map((order: any) => (
      <div className="admin-recent-order" key={order.id}>
        <div>
  <strong>{order.tableNumber}-stol</strong>
  <span>
    {order.items?.map((item: any) => item.name).join(", ") || "Taomlar mavjud emas"}
  </span>
</div>

        <div>
          <strong>{Number(order.total || 0).toLocaleString("uz-UZ")} so‘m</strong>
          <span>
            {order.status === "new" && "Yangi"}
            {order.status === "preparing" && "Tayyorlanmoqda"}
            {order.status === "ready" && "Tayyor"}
            {order.status === "completed" && "Yakunlangan"}
            {order.status === "cancelled" && "Bekor qilingan"}
          </span>
        </div>
      </div>
    ))}
  </div>
)}
                </div>

                <div className="admin-panel-card admin-shortcuts-card">
                  <div className="admin-card-heading">
                    <div>
                      <h3>Tezkor boshqaruv</h3>
                      <p>Kerakli bo‘limga tez o‘tish</p>
                    </div>
                    <ArrowUpRight size={20} />
                  </div>

                  {[
                    {
                      label: "Menyuni boshqarish",
                      page: "Menyu",
                      icon: UtensilsCrossed,
                    },
                    {
                      label: "Kategoriyalar",
                      page: "Kategoriyalar",
                      icon: Tags,
                    },
                    {
                      label: "Stollar va QR kodlar",
                      page: "Stollar va QR",
                      icon: QrCode,
                    },
                    {
                      label: "Buyurtmalar",
                      page: "Buyurtmalar",
                      icon: ShoppingBag,
                    },
                  ].map((item) => {
                    const Icon = item.icon;

                    return (
                      <button
                        className="admin-shortcut"
                        key={item.page}
                        onClick={() => setActivePage(item.page)}
                      >
                        <Icon size={18} />
                        <span>{item.label}</span>
                        <ArrowUpRight size={16} />
                      </button>
                    );
                  })}
                </div>
              </div>

              <footer className="admin-footer">
                <span>© 2026 VELORA</span>
                <span>Restaurant Management System</span>
              </footer>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
