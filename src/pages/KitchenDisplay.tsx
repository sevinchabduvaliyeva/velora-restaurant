
import { useEffect, useRef, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import { ChefHat, Clock, CheckCircle2 } from "lucide-react";

type KitchenItem = {
  dishId: string;
  name: string;
  price: number;
  quantity: number;
};

type KitchenOrder = {
  id: string;
  tableNumber: string;
  items: KitchenItem[];
  total: number;
  status: string;
  createdAt: any;
};

export default function KitchenDisplay() {
  const [orders, setOrders] = useState<KitchenOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
const previousOrderIds = useRef<Set<string>>(new Set());
const firstSnapshot = useRef(true);
const audioContextRef = useRef<AudioContext | null>(null);

  
useEffect(() => {
  const ordersQuery = query(
    collection(db, "orders"),
    orderBy("createdAt", "asc")
  );

  const unsubscribe = onSnapshot(
    ordersQuery,
    (snapshot) => {
        console.log("Oshxona Firestore yangilandi!");
console.log("Buyurtmalar soni:", snapshot.size);
console.log("Buyurtmalar:", snapshot.docs.map((item) => ({
  id: item.id,
  status: item.data().status,
  tableNumber: item.data().tableNumber,
})));
      const newOrderArrived =
        !firstSnapshot.current &&
        snapshot.docs.some(
          (item) =>
            !previousOrderIds.current.has(item.id) &&
            item.data().status === "new"
        );

      if (newOrderArrived) {
        playNotification();
      }

      previousOrderIds.current = new Set(
        snapshot.docs.map((item) => item.id)
      );

      firstSnapshot.current = false;

      setOrders(
        snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        })) as KitchenOrder[]
      );

      setLoading(false);
    },
    (error) => {
      console.error("Oshxona buyurtmalarini kuzatish xatosi:", error);
      setLoading(false);
      alert("Buyurtmalarni yangilashda xatolik: " + error.message);
    }
  );

  return () => unsubscribe();
}, []);


  const changeStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, "orders", id), { status });
    } catch (error) {
      console.error("Holatni o‘zgartirish xatosi:", error);
      alert("Buyurtma holatini o‘zgartirib bo‘lmadi.");
    }
  };

  const activeOrders = orders.filter(
    (order) => order.status === "new" || order.status === "preparing"
  );

  if (loading) {
    return <div>Buyurtmalar yuklanmoqda...</div>;
  }

const enableSound = async () => {
  if (!audioContextRef.current) {
    audioContextRef.current = new AudioContext();
  }

  await audioContextRef.current.resume();
  setSoundEnabled(true);
};

function playNotification() {
  const audio = audioContextRef.current;
  if (!audio || audio.state !== "running") return;

  [0, 0.35].forEach((delay) => {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.connect(gain);
    gain.connect(audio.destination);

    const startTime = audio.currentTime + delay;

    oscillator.type = "sine";
    oscillator.frequency.value = 1000;

    gain.gain.setValueAtTime(0.4, startTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      startTime + 0.25
    );

    oscillator.start(startTime);
    oscillator.stop(startTime + 0.25);
  });
}

  return (
    <div className="kitchen-display">
      <div className="kitchen-heading">
        <div>
          <span>VELORA KITCHEN</span>
          <h2>Oshxona buyurtmalari</h2>
          <p>Yangi va tayyorlanayotgan buyurtmalar</p>
        </div>
        <div className="kitchen-count">
            <button
  type="button"
  className="kitchen-sound-button"
  onClick={enableSound}
>
  {soundEnabled ? "Ovoz yoqilgan" : "Ovozni yoqish"}
</button>
          {activeOrders.length} ta faol buyurtma
        </div>
      </div>

      {activeOrders.length === 0 ? (
        <div className="kitchen-empty">
          <ChefHat size={38} />
          <h3>Hozircha faol buyurtmalar yo‘q</h3>
          <p>Yangi buyurtmalar shu yerda ko‘rinadi.</p>
        </div>
      ) : (
        <div className="kitchen-grid">
          {activeOrders.map((order) => (
            <article className="kitchen-card" key={order.id}>
              <div className="kitchen-card-heading">
                <div>
                  <span>STOL</span>
                  <h3>{order.tableNumber}</h3>
                </div>
                <span className={`order-status status-${order.status}`}>
                  {order.status === "new" ? "Yangi" : "Tayyorlanmoqda"}
                </span>
              </div>

              <div className="kitchen-time">
                <Clock size={15} />
                {order.createdAt?.toDate
                  ? order.createdAt.toDate().toLocaleTimeString("uz-UZ")
                  : "Vaqt aniqlanmoqda"}
              </div>

              <div className="kitchen-items">
                {order.items.map((item, index) => (
                  <div className="kitchen-item" key={`${item.dishId}-${index}`}>
                    <strong>{item.quantity} ×</strong>
                    <span>{item.name}</span>
                  </div>
                ))}
              </div>

              {order.status === "new" ? (
                <button
                  className="kitchen-action"
                  onClick={() => changeStatus(order.id, "preparing")}
                >
                  <ChefHat size={17} />
                  Tayyorlashni boshlash
                </button>
              ) : (
                <button
                  className="kitchen-action"
                  onClick={() => changeStatus(order.id, "ready")}
                >
                  <CheckCircle2 size={17} />
                  Tayyor
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
