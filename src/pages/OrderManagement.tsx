
import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import { Clock, CheckCircle2, ChefHat } from "lucide-react";

type OrderItem = {
  dishId: string;
  name: string;
  price: number;
  quantity: number;
};

type Order = {
  id: string;
  tableNumber: string;
  items: OrderItem[];
  total: number;
  status: string;
  createdAt: any;
};

const statusLabels: Record<string, string> = {
  new: "Yangi",
  preparing: "Tayyorlanmoqda",
  ready: "Tayyor",
  completed: "Yakunlangan",
  cancelled: "Bekor qilingan",
};

export default function OrderManagement() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const ordersQuery = query(
      collection(db, "orders"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        setOrders(
          snapshot.docs.map((item) => ({
            id: item.id,
            ...item.data(),
          })) as Order[]
        );
        setLoading(false);
        setError("");
      },
      (err) => {
        console.error("Buyurtmalar xatosi:", err);
        setError("Buyurtmalarni yuklashda xatolik yuz berdi.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const changeStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, "orders", id), { status });
    } catch (err) {
      console.error("Holatni o‘zgartirish xatosi:", err);
      alert("Buyurtma holatini o‘zgartirib bo‘lmadi.");
    }
  };

  if (loading) {
    return <div className="orders-loading">Buyurtmalar yuklanmoqda...</div>;
  }

  if (error) {
    return <div className="orders-error">{error}</div>;
  }

  return (
    <div className="order-management">
      <div className="order-management-heading">
        <div>
          <span>RESTAURANT MANAGEMENT</span>
          <h2>Buyurtmalar</h2>
          <p>Mijozlardan kelgan buyurtmalarni boshqaring.</p>
        </div>
        <div className="orders-count">
          {orders.length} ta buyurtma
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="orders-empty">
          <Clock size={34} />
          <h3>Hozircha buyurtmalar yo‘q</h3>
          <p>Yangi buyurtmalar shu yerda ko‘rinadi.</p>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <article className="order-card" key={order.id}>
              <div className="order-card-top">
                <div>
                  <span className="order-number">
                    #{order.id.slice(0, 7).toUpperCase()}
                  </span>
                  <h3>{order.tableNumber}-stol</h3>
                  <p>
                    {order.createdAt?.toDate
                      ? order.createdAt.toDate().toLocaleString("uz-UZ")
                      : "Vaqt aniqlanmoqda..."}
                  </p>
                </div>

                <span className={`order-status status-${order.status}`}>
                  {statusLabels[order.status] || order.status}
                </span>
              </div>

              <div className="order-items">
                {order.items.map((item, index) => (
                  <div className="order-item" key={`${item.dishId}-${index}`}>
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <strong>
                      {(item.price * item.quantity).toLocaleString("uz-UZ")} so‘m
                    </strong>
                  </div>
                ))}
              </div>

              <div className="order-card-bottom">
                <div className="order-total">
                  <span>Jami</span>
                  <strong>
                    {order.total.toLocaleString("uz-UZ")} so‘m
                  </strong>
                </div>

                <div className="order-actions">
                  {order.status === "new" && (
                    <button onClick={() => changeStatus(order.id, "preparing")}>
                      <ChefHat size={16} />
                      Tayyorlash
                    </button>
                  )}

                  {order.status === "preparing" && (
                    <button onClick={() => changeStatus(order.id, "ready")}>
                      <CheckCircle2 size={16} />
                      Tayyor
                    </button>
                  )}

                  {order.status === "ready" && (
                    <button onClick={() => changeStatus(order.id, "completed")}>
                      <CheckCircle2 size={16} />
                      Yakunlash
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

